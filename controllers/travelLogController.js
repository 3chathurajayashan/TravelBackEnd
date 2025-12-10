import TravelLog from "../models/TravelLog.js";

// POST: Save travel log
export const createTravelLog = async (req, res) => {
  const userId = req.user._id;
  const { country, countryCode, advisory, weather, details } = req.body;

  if (!country || !countryCode) {
    return res.status(400).json({ error: "Country and countryCode are required" });
  }

  try {
    // ✅ Check if a log already exists today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const existingLog = await TravelLog.findOne({
      userId,
      country,
      searchedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    if (existingLog) {
      return res.status(200).json({ message: "Travel log already saved for today", travelLog: existingLog });
    }

    // Create new log
    const newLog = await TravelLog.create({
      userId,
      country,
      countryCode,
      advisory: {
        level: advisory?.level ?? 0,
        message: advisory?.message ?? "No advisory info",
      },
      weather: {
        temperature: weather?.temperature ?? null,
        conditions: weather?.conditions ?? "No data",
      },
      details: {
        population: details?.population ?? null,
        currency: details?.currency ?? "--",
        flag: details?.flag ?? "",
      },
      searchedAt: new Date(),
    });

    res.status(201).json({ message: "Travel log saved", travelLog: newLog });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save travel log" });
  }
};



// GET: Fetch travel logs for current user
export const getTravelLogs = async (req, res) => {
  const userId = req.user._id; // set from JWT middleware

  try {
    const logs = await TravelLog.find({ userId }).sort({ createdAt: -1 });
    res.json({ travelLogs: logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch travel logs" });
  }
};
