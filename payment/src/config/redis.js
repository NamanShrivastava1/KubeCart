import { createClient } from "redis";
import { config } from "./config.js";
import logger from "../utils/logger.js";

const redisClient = createClient({
  url: config.REDIS_URL,
});

redisClient.on("error", (error) => {
  logger.error({ err: error }, "Redis connection error");
});

export const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};

export default redisClient;
