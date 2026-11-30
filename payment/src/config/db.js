import mongoose from "mongoose";
import { config } from "../config/config.js";
import logger from "../utils/logger.js";

const connectToDb = async () => {
  await mongoose.connect(config.MONGO_URI);
  logger.info("Connected to database");
};

export default connectToDb;
