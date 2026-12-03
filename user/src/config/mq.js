import amqp from "amqplib";
import { config } from "./config.js";
import logger from "../utils/logger.js";

let connection;
let channel;

export const connectRabbitMQ = async () => {
  connection = await amqp.connect(config.RABBITMQ_URL);

  channel = await connection.createConfirmChannel();

  await channel.assertExchange("kubecart.events", "topic", {
    durable: true,
  });

  logger.info("Connected to RabbitMQ");
};

export const publishEvent = (routingKey, data) =>
  new Promise((resolve, reject) => {
    if (!channel) {
      reject(new Error("RabbitMQ channel is not initialized"));
      return;
    }

    channel.publish(
      "kubecart.events",
      routingKey,
      Buffer.from(JSON.stringify(data)),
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
