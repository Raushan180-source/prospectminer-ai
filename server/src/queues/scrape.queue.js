import { Queue } from "bullmq";
import createRedisConnection from "../config/redis.js";

// Single shared queue for all scraping jobs
const scrapeQueue = new Queue("scrape-jobs", {
  connection: createRedisConnection(),
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export default scrapeQueue;
