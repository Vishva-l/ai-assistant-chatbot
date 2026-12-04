const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  preferences: {
    assistantName: { type: String, default: "AI Assistant", maxlength: 40 },
    theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
    accent: { type: String, enum: ["indigo", "violet", "emerald", "rose", "amber", "sky"], default: "indigo" },
    customInstructions: { type: String, default: "", maxlength: 1000 },
    style: { type: String, enum: ["friendly", "professional", "creative"], default: "friendly" }
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
