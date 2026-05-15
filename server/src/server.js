import "dotenv/config";
import { createServer } from "http";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";
import { initSocket } from "./services/socket.service.js";
import startScrapeWorker from "./queues/workers/scrape.worker.js";
import logger from "./utils/logger.js";

const PORT = process.env.PORT || 5000;

const bootstrap = async () => {
  // Connect to MongoDB
  await connectDB();

  // Create HTTP server and attach Socket.IO
  const httpServer = createServer(app);

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Initialize socket event handlers
  initSocket(io);

  // Start BullMQ worker
  startScrapeWorker();

  httpServer.listen(PORT, () => {
    logger.info(
      `Server running on port ${PORT} in ${process.env.NODE_ENV} mode`
    );
  });
};

bootstrap().catch((err) => {
  logger.error(`Bootstrap failed: ${err.message}`);
  process.exit(1);
});