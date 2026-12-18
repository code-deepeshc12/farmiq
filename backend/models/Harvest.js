const mongoose = require("mongoose");

const harvestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  crop: { type: mongoose.Schema.Types.ObjectId, ref: "Crop", default: null },
  cropName: { type: String, required: true, trim: true },
  harvestDate: { type: Date, required: true, default: Date.now },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, enum: ["kg", "ton", "quintal", "piece", "crate", "bag"], default: "kg" },
  quality: { type: String, enum: ["excellent", "good", "average", "poor"], default: "good" },
  notes: { type: String, trim: true, maxlength: 2000, default: "" },
}, { timestamps: true });

harvestSchema.index({ user: 1, harvestDate: -1 });
harvestSchema.index({ user: 1, cropName: 1 });

module.exports = mongoose.models.Harvest || mongoose.model("Harvest", harvestSchema);
