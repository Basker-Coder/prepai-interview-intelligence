import Redis from "ioredis";
import { env } from "./env";
import { logger } from "./logger";

let redis: Redis | null = null;

export const getRedis = (): Redis | null => {
  if (!env.REDIS_URL) {
    return null; // App runs fully without Redis
  }
  if (!redis) {
    redis = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    redis.on("connect", () => logger.info("Redis connected"));
    redis.on("error", (err) => logger.error("Redis error:", err.message));
  }
  return redis;
};

export const closeRedis = async (): Promise<void> => {
  if (redis) {
    await redis.quit();
    redis = null;
  }
};
