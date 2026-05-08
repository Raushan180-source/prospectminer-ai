import { Redis } from "ioredis";
import logger from "../utils/logger.js";

// Upstash Redis connection used by BullMQ
const createRedisConnection = () => {
  const redis = new Redis(process.env.UPSTASH_REDIS_URL, {
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
  });

  redis.on("connect", () => logger.info("Redis connected"));
  redis.on("error", (err) => logger.error(`Redis error: ${err.message}`));

  return redis;
};

export default createRedisConnection;
