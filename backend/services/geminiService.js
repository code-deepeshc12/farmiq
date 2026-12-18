const axios = require("axios");
const { getAgriculturalAdvice } = require("./agriculturalKnowledgeService");

async function generateAgriculturalAdvice(prompt, context = {}) {
  if (!process.env.GEMINI_API_KEY) {
    return {
      source: "local",
      ...getAgriculturalAdvice(prompt, context),
    };
  }

  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent` +
    `?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;

  const response = await axios.post(
    url,
    {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are an agricultural advisor. Give practical, safe, Nepal-aware farming guidance. Context: ${JSON.stringify(context)}. Question: ${prompt}`,
            },
          ],
        },
      ],
    },
    { timeout: 30000 }
  );

  const answer =
    response.data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join("\n") ||
    "No advice was generated.";

  return { source: "gemini", advice: answer };
}

module.exports = { generateAgriculturalAdvice };