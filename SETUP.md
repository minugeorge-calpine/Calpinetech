# Easy Setup & Installation Guide

Follow these steps from top to bottom on any new computer (**Windows**, **macOS**, or **Linux**).

*(Note: Just like `requirements.txt` in Python/Django, Node.js uses **`package.json`** and **`package-lock.json`** to install all app packages automatically in one command.)*

---

## Step 0: Check What Is Already Installed

Open a terminal in this project folder and run:

```bash
node -v
npm -v
docker --version
docker compose version
```

- **If `node -v` shows `v20` or higher** → Node.js is ready!
- **If `docker --version` works** → Docker is ready!
- **If anything says "command not found"**, install it below before continuing.

---

## Step 1: Install Missing Software (Only If Needed)

### A. Install Node.js (`>= 20.0.0`, tested on `v20.20.0`)
- **Windows / macOS**: Download and install **Node.js 20 LTS** from https://nodejs.org (then reopen your terminal).
- **Ubuntu / Debian Linux**:
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

### B. Install Docker & Docker Compose *(For Qdrant Vector DB + Redis Cache)*
- **Windows / macOS**: Download and start **Docker Desktop** from https://www.docker.com/products/docker-desktop/ (Docker Compose v2 is built in).
- **Ubuntu / Debian Linux**:
  ```bash
  sudo apt-get update
  sudo apt-get install -y docker.io docker-compose-v2
  sudo systemctl enable --now docker
  sudo usermod -aG docker $USER
  ```
  *(Log out and log back in once after `usermod` so `docker` works without `sudo`.)*

*(Optional: If you skip Docker completely, the app still runs using its built-in in-memory + disk fallback—see Step 4.)*

---

## Step 2: Install Project Packages (`requirements.txt` Equivalent)

Inside the project folder, run:

```bash
npm install
```

*(Or `npm ci` to install the exact locked versions from `package-lock.json`.)*

> **Important:** Never copy `node_modules/` from Windows to Linux/Mac (or vice versa). Always run `npm install` on the machine where you plan to run the app.

### Locked Versions Reference
- **System tested**: Node.js `v20.20.0`, npm `10.8.2`, Docker Compose `v2.35.1`
- **Services**: Qdrant `v1.20.3`, Redis `7.4-alpine` (or host Redis `>= 5.0`)
- **Key npm packages (`package.json`)**: `next@^15.2.0`, `react@^19.0.0`, `react-dom@^19.0.0`, `ioredis@^6.1.1`, `framer-motion@^12.4.7`, `lucide-react@^0.475.0`, `tailwindcss@^4.0.9`, `typescript@^5.7.3`

---

## Step 3: Start Qdrant Vector DB & Redis Cache

Start both databases in the background using the included [docker-compose.yml](docker-compose.yml):

```bash
docker compose up -d
```

Check that both are running:
```bash
curl http://127.0.0.1:6333/readyz
docker exec calpine-redis redis-cli ping
```
You should see `all shards are ready` and `PONG`.

> **No manual DB/table setup needed:** You do **not** need to create any collection or database manually. On the very first request to the chatbot (or `/api/rag`), the app automatically creates the `calpine_knowledge` collection in Qdrant, embeds your `content/` files, and sets up Redis keys automatically.

*(If Redis is already installed directly on your Linux/Mac host on port `6379`, only start Qdrant with `docker compose up -d qdrant`. To check or stop containers anytime: `docker compose ps` / `docker compose stop`.)*

---

## Step 4: Configure `.env.local` (Choose Your AI Mode)

First copy the template file:
```bash
cp .env.example .env.local
```
*(On Windows Command Prompt: `copy .env.example .env.local`)*

Open `.env.local` and pick **one** of these 3 modes:

### Option A: Google Gemini *(Recommended / Default)*
1. Create a free or paid API key at https://aistudio.google.com/apikey.
2. Put this in `.env.local`:
   ```env
   RAG_LLM_PROVIDER=gemini
   RAG_EMBEDDING_PROVIDER=gemini

   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
   GEMINI_EMBEDDING_MODEL=gemini-embedding-001
   GEMINI_EMBEDDING_DIMENSIONS=768
   ```

### Option B: OpenAI (GPT)
1. Create a paid API key at https://platform.openai.com/api-keys.
2. Put this in `.env.local`:
   ```env
   RAG_LLM_PROVIDER=openai
   RAG_EMBEDDING_PROVIDER=openai

   OPENAI_API_KEY=sk-your_openai_api_key_here
   OPENAI_CHAT_MODEL=gpt-4o-mini
   OPENAI_EMBEDDING_MODEL=text-embedding-3-small
   ```

### Option C: Local Mode *(No API Key Required)*
Runs offline with built-in local search + grounded snippet assembly:
```env
RAG_LLM_PROVIDER=local
RAG_EMBEDDING_PROVIDER=local
```

### Database Settings in `.env.local` *(For All 3 Modes)*
- **With Docker Qdrant + Redis running (Recommended)**:
  ```env
  REDIS_URL=redis://127.0.0.1:6379
  RAG_ANSWER_CACHE_TTL=21600
  RAG_QUERY_VEC_CACHE_TTL=86400

  RAG_VECTOR_STORE=qdrant
  QDRANT_URL=http://127.0.0.1:6333
  QDRANT_COLLECTION=calpine_knowledge
  QDRANT_API_KEY=
  ```
- **Without Docker / Redis / Qdrant**:
  ```env
  REDIS_URL=
  RAG_VECTOR_STORE=memory
  ```

---

## Step 5: Run the Project

### Development Mode
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### Production Mode
```bash
npm run typecheck
npm run build
npm run start
```

---

## Step 6: Verify Everything Works

Open **http://localhost:3000/api/rag** in your browser. You should see:
- `"status": "ready"`
- `"indexedChunks": 90`
- `"embeddingProvider"` & `"llmProvider"` matching your chosen mode:
  - **Gemini**: `"gemini:gemini-embedding-001"` / `"gemini:gemini-3.5-flash-lite"`
  - **OpenAI**: `"openai:text-embedding-3-small"` / `"openai:gpt-4o-mini"`
  - **Local**: `"local-semantic-1024d"` / `"local-grounded-synthesizer"`
- `"vectorStore"`: `{ "backend": "qdrant", "connected": true, "pointsCount": 90 }`
- `"cache"`: `{ "backend": "redis", "redisConnected": true }`

Qdrant's web dashboard is at **http://localhost:6333/dashboard**.

---

## Deploying to Vercel (Cloud Qdrant + Upstash Redis)

Vercel hosts the Next.js website and `/api/rag` API routes (Docker does not run inside Vercel). To run the full production RAG stack on Vercel:

1. **Qdrant Cloud** (`https://cloud.qdrant.io`): Create a free `1 GB` cluster and copy its **Cluster URL** and **API Key**.
2. **Upstash Redis** (`https://upstash.com`): Create a free Redis database and copy its `rediss://...` **Redis URL**.
3. **Import your GitHub repository in Vercel** (`https://vercel.com`) and add these **Environment Variables** in **Project Settings → Environment Variables**:
   ```env
   RAG_LLM_PROVIDER=gemini
   RAG_EMBEDDING_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
   GEMINI_EMBEDDING_MODEL=gemini-embedding-001
   GEMINI_EMBEDDING_DIMENSIONS=768
   RAG_TOP_K=4
   RAG_RATE_LIMIT_RPM=20
   RAG_IP_RATE_LIMIT_RPM=200
   RAG_VECTOR_STORE=qdrant
   QDRANT_URL=https://your-cluster.qdrant.io:6333
   QDRANT_COLLECTION=calpine_knowledge
   QDRANT_API_KEY=your_qdrant_api_key
   REDIS_URL=rediss://default:your_token@your-db.upstash.io:6379
   ```
   *(Or for a zero-DB demo on Vercel, set `RAG_VECTOR_STORE=memory` and omit `QDRANT_*` and `REDIS_URL`.)*
4. **Deploy**: [next.config.ts](next.config.ts) already configures `outputFileTracingIncludes` so `content/**/*` is bundled into `/api/rag` automatically.

---

## Common Troubleshooting

| Error | Fix |
| :--- | :--- |
| `sh: 1: next: Permission denied` | `node_modules` came from another OS (e.g., Windows → Linux). Run `rm -rf node_modules && npm install`. |
| `Port 6379 already in use` when running `docker compose up -d` | Your computer already has Redis running locally. Run `docker compose up -d qdrant` instead. |
| `Port 3000 already in use` | Next.js will automatically pick `3001`, or run `npx next dev -p 3005`. |
| Changed `.env.local` but nothing changed | Restart the server (`Ctrl + C`, then run `npm run dev` again). |
| Chatbot shows `"local-grounded-synthesizer"` instead of Gemini/OpenAI | Check `GEMINI_API_KEY` / `OPENAI_API_KEY` in `.env.local` is non-empty and valid, then restart the server. |

---

## Sharing This Project as a ZIP
Before zipping to send to someone else:
- **Delete / exclude**: `node_modules/`, `.next/`, and `.env.local` *(keeps your API key private and avoids OS binary issues)*.
- **Include**: `package.json`, `package-lock.json`, `.env.example`, `docker-compose.yml`, `SETUP.md`, `content/`, `themes/`, `config/`, `public/`, and `src/`.
