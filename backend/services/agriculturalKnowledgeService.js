const topics = {
  soil: "Test soil pH, improve drainage, add mature compost, and avoid compacting wet soil.",
  watering:
    "Water deeply and less frequently, preferably early in the morning, while allowing excess water to drain.",
  compost:
    "Maintain a balanced mix of green and brown materials, keep it as damp as a wrung-out sponge, and turn regularly.",
  pests:
    "Identify the pest first, remove affected material, encourage beneficial insects, and use targeted low-impact treatments.",
  planting:
    "Choose locally adapted varieties, follow spacing requirements, and plant in weather and soil conditions suited to the crop.",
};

function getAgriculturalAdvice(message = "", context = {}) {
  const text = String(message).toLowerCase();
  const matches = Object.entries(topics).filter(([topic]) =>
    text.includes(topic) ||
    (topic === "pests" && /aphid|fungus|disease|insect/.test(text)) ||
    (topic === "watering" && /water|drought|irrigat/.test(text)) ||
    (topic === "planting" && /crop|seed|sow|grow/.test(text))
  );

  const advice = matches.length
    ? matches.map(([, value]) => value)
    : [
        "Observe the crop, soil, and weather conditions before acting.",
        "Make one targeted change at a time and monitor the result.",
      ];

  return {
    advice,
    context,
    notice: "General guidance only. Verify recommendations with a local agricultural specialist.",
  };
}

module.exports = { topics, getAgriculturalAdvice };