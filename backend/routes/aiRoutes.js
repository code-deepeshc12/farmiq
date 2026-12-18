const express = require("express");
const { asyncHandler } = require("../utils/errorHandler");
const { generateAgriculturalAdvice } = require("../services/geminiService");
const { getAgriculturalAdvice } = require("../services/agriculturalKnowledgeService");

const router = express.Router();

router.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const prompt = req.body.message || req.body.prompt;
    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }
    const data = await generateAgriculturalAdvice(prompt, req.body.context || {});
    res.status(200).json({ success: true, data });
  })
);

router.post(
  "/advice",
  asyncHandler(async (req, res) => {
    const prompt = req.body.message || req.body.prompt || "";
    const data = getAgriculturalAdvice(prompt, req.body.context || {});
    res.status(200).json({ success: true, data });
  })
);

module.exports = router;