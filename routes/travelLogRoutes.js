// backend/routes/travelLogRoutes.js
import express from "express";
import { createTravelLog, getTravelLogs } from "../controllers/travelLogController.js";
import { protect } from "../middleware/authMiddleware.js"; // JWT middleware

const router = express.Router();

// All routes protected
router.post("/", protect, createTravelLog);
router.get("/", protect, getTravelLogs);

export default router;
