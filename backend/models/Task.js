const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 2000, default: "" },
  category: { type: String, enum: ["planting", "watering", "fertilizing", "pest-control", "harvest", "maintenance", "other"], default: "other" },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  status: { type: String, enum: ["pending", "in-progress", "completed", "cancelled"], default: "pending" },
  dueDate: Date,
  completedAt: Date,
}, { timestamps: true });

taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ user: 1, priority: 1 });

module.exports = mongoose.models.Task || mongoose.model("Task", taskSchema);
