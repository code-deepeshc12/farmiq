const mongoose = require("mongoose");

const soilSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, trim: true, default: "Main field" },
  soilType: { type: String, enum: ["clay", "sandy", "silt", "loam", "peaty", "chalky", "unknown"], default: "unknown" },
  ph: { type: Number, min: 0, max: 14 },
  moisture: { type: Number, min: 0, max: 100 },
  nitrogen: Number,
  phosphorus: Number,
  potassium: Number,
  organicMatter: Number,
  location: { type: String, trim: true, default: "" },
  recommendations: [{ type: String, trim: true }],
}, { timestamps: true });

soilSchema.index({ user: 1, createdAt: -1 });
soilSchema.index({ user: 1, soilType: 1 });

module.exports = mongoose.models.Soil || mongoose.model("Soil", soilSchema);
