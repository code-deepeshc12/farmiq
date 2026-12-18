const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true },
  variety: { type: String, trim: true, default: "" },
  area: { type: Number, min: 0, default: 0 },
  areaUnit: { type: String, enum: ["acre", "hectare", "ropani", "bigha", "sqft"], default: "acre" },
  plantingDate: Date,
  expectedHarvestDate: Date,
  status: { type: String, enum: ["planned", "planted", "growing", "harvested", "failed"], default: "planned" },
  notes: { type: String, trim: true, maxlength: 2000, default: "" },
}, { timestamps: true });

cropSchema.index({ user: 1, createdAt: -1 });
cropSchema.index({ user: 1, status: 1 });

module.exports = mongoose.models.Crop || mongoose.model("Crop", cropSchema);
