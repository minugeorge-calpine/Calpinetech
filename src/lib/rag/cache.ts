import crypto from "crypto";
import Redis from "ioredis";

interface L1Entry<T> {
  value: T;
  expiresAt: number;
}

const MAX_L1_ENTRIES = 500;
const KEY_PREFIX = process.env.REDIS_KEY_PREFIX || "calpine:rag:";

const globalForCache = globalThis as typeof globalThis & {
  __calpineRagL1?: Map<string, L1Entry<unknown>>;
  __calpineRagRedis?: Redis | null;
  __calpineRagRedisUrl?: string;
  __calpineRagRedisConnecting?: Promise<Redis | null> | null;
  __calpineRagRateLimits?: Map<string, number[]>;
};

const l1Store: Map<string, L1Entry<unknown>> =
  globalForCache.__calpineRagL1 ?? new Map<string, L1Entry<unknown>>();
globalForCache.__calpineRagL1 = l1Store;

const localRateStore: Map<string, number[]> =
  globalForCache.__calpineRagRateLimits ?? new Map<string, number[]>();
globalForCache.__calpineRagRateLimits = localRateStore;

function getRedisClient(): Redis | null {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) return null;

  if (
    globalForCache.__calpineRagRedis &&
    globalForCache.__calpineRagRedisUrl === redisUrl
  ) {
    return globalForCache.__calpineRagRedis;
  }

  if (globalForCache.__calpineRagRedis) {
    try {
      globalForCache.__calpineRagRedis.disconnect();
    } catch {
      // Ignore disconnect errors during config reload
    }
  }

  const client = new Redis(redisUrl, {
    lazyConnect: true,
    connectTimeout: 1500,
    commandTimeout: 1500,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy(times) {
      return Math.min(times * 1000, 10000);
    },
  });

  client.on("error", (err) => {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[rag-cache] Redis error (falling back to L1):", err.message);
    }
  });

  globalForCache.__calpineRagRedis = client;
  globalForCache.__calpineRagRedisUrl = redisUrl;
  return client;
}

async function getReadyRedis(): Promise<Redis | null> {
  const client = getRedisClient();
  if (!client) return null;

  if (client.status === "ready") {
    return client;
  }

  if (globalForCache.__calpineRagRedisConnecting) {
    return globalForCache.__calpineRagRedisConnecting;
  }

  if (
    client.status === "wait" ||
    client.status === "connecting" ||
    client.status === "connect"
  ) {
    const connectPromise = (async () => {
      try {
        if ((client.status as string) === "wait") {
          await client.connect();
        } else {
          await new Promise<void>((resolve, reject) => {
            const timer = setTimeout(
              () => reject(new Error("Redis ready timeout")),
              1500
            );
            const cleanup = () => {
              clearTimeout(timer);
              client.off("ready", onReady);
              client.off("error", onErr);
            };
            const onReady = () => {
              cleanup();
              resolve();
            };
            const onErr = (err: Error) => {
              cleanup();
              reject(err);
            };
            if ((client.status as string) === "ready") {
              cleanup();
              resolve();
              return;
            }
            client.once("ready", onReady);
            client.once("error", onErr);
          });
        }
        return (client.status as string) === "ready" ? client : null;
      } catch {
        return null;
      } finally {
        globalForCache.__calpineRagRedisConnecting = null;
      }
    })();

    globalForCache.__calpineRagRedisConnecting = connectPromise;
    return connectPromise;
  }

  return null;
}

export function hashCacheKey(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 24);
}

export function normalizeQueryText(query: string): string {
  return query
    .toLowerCase()
    .trim()
    .replace(/[?!.]+$/g, "")
    .replace(/\s+/g, " ");
}

function getL1<T>(key: string): T | null {
  const entry = l1Store.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    l1Store.delete(key);
    return null;
  }

  // Promote for LRU eviction order
  l1Store.delete(key);
  l1Store.set(key, entry);
  return entry.value as T;
}

function setL1<T>(key: string, value: T, ttlSeconds: number): void {
  if (ttlSeconds <= 0) return;
  if (l1Store.has(key)) {
    l1Store.delete(key);
  } else if (l1Store.size >= MAX_L1_ENTRIES) {
    const oldestKey = l1Store.keys().next().value;
    if (oldestKey) l1Store.delete(oldestKey);
  }
  l1Store.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export async function cacheGet<T>(
  subKey: string,
  options?: { l1TtlSeconds?: number }
): Promise<{ value: T; layer: "memory" | "redis" } | null> {
  const fullKey = `${KEY_PREFIX}${subKey}`;
  const l1Hit = getL1<T>(fullKey);
  if (l1Hit !== null) {
    return { value: l1Hit, layer: "memory" };
  }

  const redis = await getReadyRedis();
  if (!redis) return null;

  try {
    const raw = await redis.get(fullKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;

    const pttl = await redis.pttl(fullKey).catch(() => -1);
    const l1Ttl =
      pttl > 0
        ? Math.max(1, Math.floor(pttl / 1000))
        : (options?.l1TtlSeconds ?? 300);
    setL1(fullKey, parsed, l1Ttl);
    return { value: parsed, layer: "redis" };
  } catch {
    return null;
  }
}

export async function cacheSet<T>(
  subKey: string,
  value: T,
  ttlSeconds: number
): Promise<void> {
  const fullKey = `${KEY_PREFIX}${subKey}`;
  setL1(fullKey, value, ttlSeconds);

  const redis = await getReadyRedis();
  if (!redis) return;

  try {
    const serialized = JSON.stringify(value);
    if (ttlSeconds > 0) {
      await redis.set(fullKey, serialized, "EX", ttlSeconds);
    } else {
      await redis.set(fullKey, serialized);
    }
  } catch {
    // Ignore Redis write errors; L1 + Disk fallback remain active
  }
}

export async function checkRateLimit(
  ip: string,
  maxRequests: number,
  windowSeconds = 60
): Promise<boolean> {
  const redis = await getReadyRedis();
  if (redis) {
    try {
      const rlKey = `${KEY_PREFIX}rl:${hashCacheKey(ip)}`;
      const count = await redis.incr(rlKey);
      if (count === 1) {
        await redis.expire(rlKey, windowSeconds);
      }
      return count > maxRequests;
    } catch {
      // Fall through to in-memory limiter if Redis errors
    }
  }

  const now = Date.now();
  const windowStart = now - windowSeconds * 1000;

  if (localRateStore.size > 500) {
    for (const [key, timestamps] of localRateStore.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        localRateStore.delete(key);
      } else {
        localRateStore.set(key, fresh);
      }
    }
  }

  const recent = (localRateStore.get(ip) ?? []).filter((t) => t > windowStart);
  if (recent.length >= maxRequests) {
    localRateStore.set(ip, recent);
    return true;
  }

  recent.push(now);
  localRateStore.set(ip, recent);
  return false;
}

export async function getCacheStatus(): Promise<{
  backend: "redis" | "memory-disk";
  redisConfigured: boolean;
  redisConnected: boolean;
  l1Entries: number;
}> {
  const redisConfigured = Boolean(process.env.REDIS_URL?.trim());
  const redis = await getReadyRedis();
  let redisConnected = false;

  if (redis) {
    try {
      const pong = await redis.ping();
      redisConnected = pong === "PONG";
    } catch {
      redisConnected = false;
    }
  }

  return {
    backend: redisConnected ? "redis" : "memory-disk",
    redisConfigured,
    redisConnected,
    l1Entries: l1Store.size,
  };
}
