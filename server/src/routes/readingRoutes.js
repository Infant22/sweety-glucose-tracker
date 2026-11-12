import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  createReadingHandler,
  deleteReadingHandler,
  getReadingsHandler,
  updateReadingHandler,
} from "../controllers/readingController.js";

const router = Router();

router.use(authenticateToken);
router.get("/", getReadingsHandler);
router.post("/", createReadingHandler);
router.put("/:id", updateReadingHandler);
router.delete("/:id", deleteReadingHandler);

export default router;

