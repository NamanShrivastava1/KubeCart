import amqp from "amqplib";
import { config } from "./config.js";
import logger from "../utils/logger.js";

let connection;
let channel;

export const connectRabbitMQ = async () => {
  connection = await amqp.connect(config.RABBITMQ_URL);
  channel = await connection.createConfirmChannel();
  await channel.assertExchange("kubecart.events", "topic", { durable: true });

  connection.on("error", (error) => {
    logger.error({ err: error }, "RabbitMQ connection error");
  });

  logger.info("Connected to RabbitMQ");
};

export const publishEvent = (routingKey, event) =>
  new Promise((resolve, reject) => {
    if (!channel) {
      reject(new Error("RabbitMQ channel is not initialized"));
      return;
    }

    channel.publish(
      "kubecart.events",
      routingKey,
      Buffer.from(JSON.stringify(event)),
      {
        persistent: true,
        contentType: "application/json",
      },
      (error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      },
    );
  });
