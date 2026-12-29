const axios = require("axios");
const { getAgriculturalAdvice } = require("./agriculturalKnowledgeService");

function buildImagePart(image) {
  if (!image || typeof image !== "object") return null;
  const mimeType = String(image.mimeType || "").trim();
  const data = String(image.base64 || "").trim();
  if (!mimeType.startsWith("image/") || !data) return null;
  return { inlineData: { mimeType, data } };
}

async function generateAgriculturalAdvice(prompt, context = {}) {
  if (!process.env.GEMINI_API_KEY) {
    return {
      source: "local",
      ...getAgriculturalAdvice(prompt, context),
    };
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent` +
    `?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;

  const { image, ...textContext } = context || {};
  const parts = [
    {
      text: `You are an agricultural advisor. Give practical, safe, Nepal-aware farming guidance. Context: ${JSON.stringify(textContext)}. Question: ${prompt}`,
    },
  ];
  const imagePart = buildImagePart(image);
  if (imagePart) parts.push(imagePart);

  try {
    const response = await axios.post(
      url,
      { contents: [{ role: "user", parts }] },
      { timeout: 30000 }
    );

    const answer =
      response.data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join("\n") ||
      "No advice was generated.";

    return { source: "gemini", advice: answer };
  } catch (_error) {
    return {
      source: "local",
      ...getAgriculturalAdvice(prompt, textContext),
    };
  }
}

module.exports = { generateAgriculturalAdvice };
