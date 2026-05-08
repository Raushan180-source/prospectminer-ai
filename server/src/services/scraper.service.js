import { getIO } from "./socket.service.js";
import logger from "../utils/logger.js";

/**
 * Emits real-time scraping progress to the specific user's socket room.
 */
export const emitProgress = (userId, jobId, processed, total, message = "") => {
  try {
    const io = getIO();
    io.to(`user:${userId}`).emit("scrape:progress", {
      jobId,
      processed,
      total,
      message: message || `Scraping ${processed}/${total}...`,
      percentage: total > 0 ? Math.round((processed / total) * 100) : 0,
    });
  } catch (err) {
    logger.warn(`Socket emit failed: ${err.message}`);
  }
};

export const emitJobComplete = (userId, jobId, totalLeads) => {
  try {
    const io = getIO();
    io.to(`user:${userId}`).emit("scrape:complete", {
      jobId,
      totalLeads,
      message: `Job complete! Found ${totalLeads} leads.`,
    });
  } catch (err) {
    logger.warn(`Socket emit failed: ${err.message}`);
  }
};

export const emitJobFailed = (userId, jobId, error) => {
  try {
    const io = getIO();
    io.to(`user:${userId}`).emit("scrape:failed", { jobId, error });
  } catch (err) {
    logger.warn(`Socket emit failed: ${err.message}`);
  }
};

export const emitNewLead = (userId, lead) => {
  try {
    const io = getIO();
    io.to(`user:${userId}`).emit("lead:new", lead);
  } catch (err) {
    logger.warn(`Socket emit failed: ${err.message}`);
  }
};
