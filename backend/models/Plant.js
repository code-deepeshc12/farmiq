const mongoose = require("mongoose");

const plantSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  crop: { type: mongoose.Schema.Types.ObjectId, ref: "Crop", default: null },
  name: { type: String, required: true, trim: true },
  symptoms: [{ type: String, trim: true }],
  diagnosis: { type: String, trim: true, default: "" },
  recommendations: [{ type: String, trim: true }],
  imageUrl: { type: String, trim: true, default: "" },
  severity: { type: String, enum: ["low", "medium", "high", "unknown"], default: "unknown" },
}, { timestamps: true });

plantSchema.index({ user: 1, createdAt: -1 });
plantSchema.index({ user: 1, severity: 1 });

module.exports = mongoose.models.Plant || mongoose.model("Plant", plantSchema);
