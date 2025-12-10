// 1️⃣ Load environment variables at the very top
import 'dotenv/config'; // automatically loads .env

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

// Routes
import travelRouter from "./routes/travel.js";
import weatherRouter from "./routes/weather.js";
import userRoutes from "./routes/userRoutes.js";
import travelLogRoutes from "./routes/travelLogRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB connection error:", err));

// Routes
app.use("/api/travel", travelRouter);   // Example: GET /api/travel/AG
app.use("/api/weather", weatherRouter); // Example: GET /api/weather/London
app.use("/api/users", userRoutes);           // Sign up / Sign in
app.use("/api/travel-logs", travelLogRoutes);// Store / Get travel logs

// Health check
app.get("/", (req, res) => {
  res.send("Travel Dashboard Backend is running ✅");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
