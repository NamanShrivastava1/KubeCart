import express from "express";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { randomUUID } from "node:crypto";

import logger from "./utils/logger.js";
import paymentRoutes from "./routes/payment.routes.js";
import { HttpStatusCode } from "./constants/HttpStatusCode.js";

const app = express();

app.use(
  pinoHttp({
    logger,
    genReqId: (req) => {
      const requestId = req.headers["x-request-id"];

      const id =
        typeof requestId === "string" && /^[\w-]{1,128}$/.test(requestId)
          ? requestId
          : randomUUID();

      req.headers["x-request-id"] = id;
      return id;
    },
    customLogLevel: (req, res, error) => {
      if (error || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
    redact: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers.x-api-key",
    ],
  }),
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Payment Service is running");
});

app.get("/api/status/healthz", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/status/readyz", (req, res) => {
  try {
    res.status(200).json({ status: "ready" });
  } catch (err) {
    res.status(503).json({ status: "not ready" });
  }
});

app.use("/", paymentRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    Number.isInteger(error.statusCode) && error.statusCode >= 400
      ? error.statusCode
      : error.type === "entity.parse.failed"
        ? HttpStatusCode.BAD_REQUEST
        : HttpStatusCode.INTERNAL_SERVER_ERROR;
  const message =
    error.publicMessage ||
    (statusCode === HttpStatusCode.BAD_REQUEST
      ? "Invalid request body"
      : "Payment service request failed");

  logger.error({ err: error, requestId: req.id }, "Payment request failed");
  return res.status(statusCode).json({ message, success: false });
});

export default app;
