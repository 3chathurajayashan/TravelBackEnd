// backend/models/travelLogModel.js
import mongoose from "mongoose";

const travelLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    country: { type: String, required: true },
    countryCode: { type: String, required: true },
    advisory: {
      level: { type: Number, default: 0 },
      message: { type: String, default: "No advisory info" },
    },
    weather: {
      temperature: { type: Number },
      conditions: { type: String },
    },
    details: {
      population: { type: Number },
      currency: { type: String },
      flag: { type: String },
    },
    searchedAt: { type: Date, default: Date.now } // ✅ add this
  },
  { timestamps: true }
);

const TravelLog = mongoose.model("TravelLog", travelLogSchema);
export default TravelLog;
