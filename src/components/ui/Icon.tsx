"use client";

import React from "react";
import {
  BarChart3,
  Cloud,
  Compass,
  Cpu,
  Flame,
  Flower2,
  Globe,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  cloud: Cloud,
  cpu: Cpu,
  layers: Layers,
  refresh: RefreshCw,
  shield: ShieldCheck,
  "bar-chart": BarChart3,
  lock: Lock,
  users: Users,
  zap: Zap,
  globe: Globe,
  target: Target,
  compass: Compass,
  snowflake: Snowflake,
  flame: Flame,
  flower: Flower2,
  sparkles: Sparkles,
};

export function DynamicIcon({
  name,
  className = "h-5 w-5",
}: {
  name?: string;
  className?: string;
}) {
  const IconComponent = (name && ICON_MAP[name.toLowerCase()]) || Layers;
  return <IconComponent className={className} aria-hidden="true" />;
}
