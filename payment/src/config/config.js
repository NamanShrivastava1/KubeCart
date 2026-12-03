import dotenv from "dotenv";
dotenv.config();

export const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 3004),
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  REDIS_URL: process.env.REDIS_URL,
  RABBITMQ_URL: process.env.RABBITMQ_URL,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  PRODUCT_SERVICE_URL: process.env.PRODUCT_SERVICE_URL?.replace(/\/+$/, ""),
  USER_SERVICE_URL: process.env.USER_SERVICE_URL?.replace(/\/+$/, ""),
};

export const validateConfig = () => {
  const required = [
    "MONGO_URI",
    "JWT_SECRET",
    "REDIS_URL",
    "RABBITMQ_URL",
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "PRODUCT_SERVICE_URL",
    "USER_SERVICE_URL",
  ];
  const missing = required.filter((key) => !config[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }

  if (
    !Number.isInteger(config.PORT) ||
    config.PORT < 1 ||
    config.PORT > 65535
  ) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
};
