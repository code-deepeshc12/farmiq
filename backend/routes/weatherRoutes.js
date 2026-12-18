const express = require("express");
const { asyncHandler } = require("../utils/errorHandler");
const weatherService = require("../services/weatherService");

const router = express.Router();

router.get(
  "/current",
  asyncHandler(async (req, res) => {
    if (!req.query.location && !req.query.city) {
      return res.status(400).json({ success: false, message: "Location is required" });
    }
    const data = await weatherService.getCurrentWeather(
      req.query.location || req.query.city,
      req.query.units
    );
    res.status(200).json({ success: true, data });
  })
);

router.get(
  "/forecast",
  asyncHandler(async (req, res) => {
    if (!req.query.location && !req.query.city) {
      return res.status(400).json({ success: false, message: "Location is required" });
    }
    const data = await weatherService.getForecast(
      req.query.location || req.query.city,
      req.query.units
    );
    res.status(200).json({ success: true, data });
  })
);

module.exports = router;