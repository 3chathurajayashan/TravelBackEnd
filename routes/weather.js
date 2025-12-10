import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/:city", async (req, res) => {
  const city = req.params.city;
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.OPENWEATHER_KEY}&units=metric`
    );
    res.json(response.data);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

export default router;
