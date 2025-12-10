import express from "express";
import axios from "axios";

const router = express.Router();
const advisoryCache = {};

// Map advisory text to level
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

  if (!apiKey) return res.status(500).json({ error: "TuGo API key not set" });

  // Return cached advisory
  if (advisoryCache[countryCode]) {
    console.log("Returning cached advisory for:", countryCode);
    return res.json({ data: { [countryCode]: advisoryCache[countryCode] } });
  }

  try {
    // TuGo API
    const response = await axios.get(
      `https://api.tugo.com/v1/travelsafe/countries/${countryCode}`,
      { headers: { "X-Auth-API-Key": apiKey }, timeout: 10000 }
    );

    console.log("Full TuGo response:", response.data);

    const advisoryData = {
      level: getAdvisoryLevel(response.data?.advisoryText),
      message: response.data?.advisoryText ?? "No advisory info",
    };

    advisoryCache[countryCode] = advisoryData;
    return res.json({ data: { [countryCode]: advisoryData } });
  } catch (err) {
    console.warn("TuGo API failed:", err.message);

    // Fallback: TravelBriefing
    try {
      const tbResponse = await axios.get(
        `https://travelbriefing.org/${countryCode}?format=json`,
        { timeout: 10000 }
      );

      const advisoryData = {
        level: getAdvisoryLevel(tbResponse.data?.safety?.advisoryText),
        message: tbResponse.data?.safety?.advisoryText ?? "No advisory info",
      };

      advisoryCache[countryCode] = advisoryData;
      return res.json({ data: { [countryCode]: advisoryData } });
    } catch (tbErr) {
      console.error("TravelBriefing API failed:", tbErr.message);
      // Always return something
      const advisoryData = { level: 0, message: "No advisory info available" };
      advisoryCache[countryCode] = advisoryData;
      return res.json({ data: { [countryCode]: advisoryData } });
    }
  }
});

export default router;
