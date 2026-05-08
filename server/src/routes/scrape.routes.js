import { Router } from "express";
import { startScrape, getJobStatus, getJobHistory } from "../controllers/scrape.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect); // All scrape routes require auth

router.post("/start", startScrape);
router.get("/history", getJobHistory);
router.get("/:jobId/status", getJobStatus);

export default router;
