import express from "express";
import axios from "axios";

const router = express.Router();

// In-memory cache
const advisoryCache = {};

// Helper: map advisory text to level
const getAdvisoryLevel = (message) => {
  if (!message) return 0;
  const msg = message.toLowerCase();
  if (msg.includes("exercise normal precautions") || msg.includes("exercise normal security precautions")) return 1;
  if (msg.includes("exercise increased caution")) return 2;
  if (msg.includes("reconsider travel")) return 3;
  if (msg.includes("do not travel") || msg.includes("high degree of caution")) return 4;
  return 0;
};


router.get("/:code", async (req, res) => {
  const countryCode = req.params.code.toUpperCase();
  const apiKey = process.env.TUGO_API_KEY;

  console.log("===== Travel Advisory Request =====");
  console.log("Country Code:", countryCode);
  console.log("Using TuGo API Key:", apiKey);

  if (!apiKey) {
    return res.status(500).json({ error: "TuGo API key not set" });
  }

  // Return cached advisory if exists
  if (advisoryCache[countryCode]) {
    console.log("Returning cached advisory for:", countryCode);
    return res.json({ data: { [countryCode]: advisoryCache[countryCode] } });
  }

  try {
    // First try TuGo API
    console.log("Fetching advisory from TuGo API...");
    const response = await axios.get(
      `https://api.tugo.com/v1/travelsafe/countries/${countryCode}`,
      { headers: { "X-Auth-API-Key": apiKey }, timeout: 10000 }
    );

    const advisoryData = {
      level: getAdvisoryLevel(response.data?.safety?.advisoryText),
      message: response.data?.advisoryText ?? "No advisory info",
    };

    advisoryCache[countryCode] = advisoryData;
    console.log("TuGo Advisory data:", advisoryData);

    return res.json({ data: { [countryCode]: advisoryData } });
  } catch (err) {
    console.error("TuGo API error:", err.response?.status, err.response?.data || err.message);

    // Fallback: TravelBriefing API
    try {
      console.log("Fetching advisory from TravelBriefing...");
      const tbResponse = await axios.get(
        `https://travelbriefing.org/${countryCode}?format=json`,
        { timeout: 10000 }
      );

      const advisoryMessage = tbResponse.data?.advisory?.text ?? "No advisory info";
      const advisoryData = {
        level: getAdvisoryLevel(advisoryMessage),
        message: advisoryMessage,
      };

      advisoryCache[countryCode] = advisoryData;
      console.log("TravelBriefing Advisory data:", advisoryData);

      return res.json({ data: { [countryCode]: advisoryData } });
    } catch (tbErr) {
      console.error("TravelBriefing API error:", tbErr.message);
      return res.json({
        data: { [countryCode]: { level: 0, message: "No advisory info" } },
      });
    }
  }
});

export default router;
