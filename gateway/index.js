import app from "./src/app.js";
import expressProxy from "express-http-proxy";

import { config } from "./src/config/config.js";
import logger from "./src/utils/logger.js";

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

app.use("/user", expressProxy(config.USER_SERVICE_URL));
app.use("/product", expressProxy(config.PRODUCT_SERVICE_URL));
app.use("/notification", expressProxy(config.NOTIFICATION_SERVICE_URL));
app.use("/payment", expressProxy(config.PAYMENT_SERVICE_URL));

const server = app.listen(config.PORT, () => {
  logger.info(
    {
      port: config.PORT,
      environment: config.NODE_ENV,
    },
    "Gateway started",
  );
});

server.on("error", (error) => {
  logger.fatal({ err: error }, "Gateway failed to start");
  process.exitCode = 1;
});
