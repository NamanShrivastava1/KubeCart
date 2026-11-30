import app from "./src/app.js";
import connectToDb from "./src/config/db.js";
import { config, validateConfig } from "./src/config/config.js";
import { connectRedis } from "./src/config/redis.js";
import { connectRabbitMQ } from "./src/config/mq.js";
import logger from "./src/utils/logger.js";

const startServer = async () => {
  try {
    validateConfig();
    await connectToDb();
    await connectRedis();
    await connectRabbitMQ();

    const server = app.listen(config.PORT, () => {
      logger.info(
        {
          port: config.PORT,
          environment: config.NODE_ENV,
        },
        "Payment Service started",
      );
    });

    server.on("error", (error) => {
      logger.fatal({ err: error }, "Payment Service failed to start");
      process.exitCode = 1;
    });
  } catch (error) {
    logger.fatal({ err: error }, "Failed to start Payment Service");
    process.exit(1);
  }
};

startServer();
