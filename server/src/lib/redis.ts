import Redis from "ioredis";
import { MemoryStore, type IncrementResponse, type Options, type Store } from "express-rate-limit";

let redisClient: Redis | null = null;
let redisErrorLogged = false;

/**
 * Lazily initializes a shared ioredis client for local Redis (redis://)
 * or Upstash Redis (rediss://). Returns null when REDIS_URL is not set.
 */
export function getRedisClient(): Redis | null {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    return null;
  }

  if (redisClient) {
    return redisClient;
  }

  const client = new Redis(redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 3000,
    retryStrategy: (times) => Math.min(times * 500, 10000),
    ...(redisUrl.startsWith("rediss://") ? { tls: {} } : {}),
  });

  client.on("ready", () => {
    redisErrorLogged = false;
  });

  client.on("error", (err) => {
    if (!redisErrorLogged) {
      console.warn("Redis unavailable, falling back to in-memory/DB:", err.message);
      redisErrorLogged = true;
    }
  });

  redisClient = client;
  return redisClient;
}

export async function initRedis(): Promise<void> {
  const client = getRedisClient();
  if (!client) return;
  if (client.status === "wait") {
    try {
      await client.connect();
    } catch {
      // Safe fallback: error handler already logs a concise warning
    }
  }
}

export async function disconnectRedis(): Promise<void> {
  if (!redisClient) return;
  const client = redisClient;
  redisClient = null;
  try {
    if (client.status !== "end") {
      await client.quit();
    }
  } catch {
    client.disconnect();
  }
}

export function getRedisStatus(): "connected" | "disabled" | "disconnected" {
  if (!process.env.REDIS_URL?.trim()) {
    return "disabled";
  }
  const client = getRedisClient();
  if (!client) return "disabled";
  return client.status === "ready" ? "connected" : "disconnected";
}

export async function cacheGetJson<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return null;

  try {
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSetJson(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return;

  try {
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // Ignore cache write errors
  }
}

export async function cacheInvalidateCompany(companyId: string | null | undefined): Promise<void> {
  if (!companyId) return;
  const client = getRedisClient();
  if (!client || client.status !== "ready") return;

  try {
    const keys = await client.keys(`cache:*:${companyId}*`);
    if (keys.length > 0) {
      await client.del(...keys);
    }
  } catch {
    // Ignore cache invalidation errors
  }
}

/**
 * Rate-limit store backed by Redis when connected, with automatic fallback to MemoryStore.
 */
export class SafeRedisRateLimitStore implements Store {
  private memoryStore = new MemoryStore();
  private windowMs = 15 * 60 * 1000;
  public readonly prefix: string;
  public readonly localKeys = false;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  init(options: Options): void {
    this.windowMs = options.windowMs;
    this.memoryStore.init(options);
  }

  async increment(key: string): Promise<IncrementResponse> {
    const client = getRedisClient();
    if (!client || client.status !== "ready") {
      return this.memoryStore.increment(key);
    }

    const redisKey = `${this.prefix}${key}`;
    try {
      const totalHits = await client.incr(redisKey);
      let ttl = await client.pttl(redisKey);
      if (ttl < 0) {
        await client.pexpire(redisKey, this.windowMs);
        ttl = this.windowMs;
      }
      return {
        totalHits,
        resetTime: new Date(Date.now() + ttl),
      };
    } catch {
      return this.memoryStore.increment(key);
    }
  }

  async decrement(key: string): Promise<void> {
    const client = getRedisClient();
    if (!client || client.status !== "ready") {
      await this.memoryStore.decrement(key);
      return;
    }

    try {
      await client.decr(`${this.prefix}${key}`);
    } catch {
      await this.memoryStore.decrement(key);
    }
  }

  async resetKey(key: string): Promise<void> {
    const client = getRedisClient();
    if (!client || client.status !== "ready") {
      await this.memoryStore.resetKey(key);
      return;
    }

    try {
      await client.del(`${this.prefix}${key}`);
    } catch {
      await this.memoryStore.resetKey(key);
    }
  }

  async shutdown(): Promise<void> {
    this.memoryStore.shutdown();
  }
}
