import { Router } from "express";
import { getLeads, getAnalytics, downloadCSV, downloadExcel } from "../controllers/lead.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/", getLeads);
router.get("/analytics", getAnalytics);
router.get("/export/csv", downloadCSV);
router.get("/export/excel", downloadExcel);

export default router;
