import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { getReportHandler } from "../controllers/reportController.js";

const router = Router();

router.use(authenticateToken);
router.get("/", getReportHandler);

export default router;

