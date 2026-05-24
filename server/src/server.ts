import http from "http";
import app from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/database";
import { logger } from "./config/logger";
import { getRedis } from "./config/redis";
import { initSocket } from "./socket";

process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION! Shutting down...");
  logger.error(`${err.name}: ${err.message}\n${err.stack}`);
  process.exit(1);
});

const server = http.createServer(app);
let io: ReturnType<typeof initSocket>;

const startServer = async () => {
  await connectDB();
  getRedis();
  io = initSocket(server);

  server.listen(env.PORT, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

startServer();

process.on("unhandledRejection", (err: Error) => {
  logger.error("UNHANDLED REJECTION! Shutting down...");
  logger.error(`${err.name}: ${err.message}`);
  server.close(() => process.exit(1));
});

export { io };
