const router = require("express").Router();
const mongoose = require("mongoose");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const { auth } = require("../middleware/auth");

router.patch("/preferences", auth, async (req, res) => {
  try {
    const { assistantName, theme, style, accent, customInstructions } = req.body;
    const update = {};
    if (assistantName !== undefined) {
      const value = String(assistantName).trim();
      if (!value || value.length > 40) return res.status(400).json({ message: "Assistant name must be 1–40 characters." });
      update["preferences.assistantName"] = value;
    }
    if (theme !== undefined) {
      if (!["light", "dark", "system"].includes(theme)) return res.status(400).json({ message: "Theme must be light, dark or system." });
      update["preferences.theme"] = theme;
    }
    if (style !== undefined) {
      if (!["friendly", "professional", "creative"].includes(style)) return res.status(400).json({ message: "Invalid response style." });
      update["preferences.style"] = style;
    }
    if (accent !== undefined) {
      if (!["indigo", "violet", "emerald", "rose", "amber", "sky"].includes(accent)) return res.status(400).json({ message: "Invalid accent color." });
      update["preferences.accent"] = accent;
    }
    if (customInstructions !== undefined) {
      const value = String(customInstructions).trim();
      if (value.length > 1000) return res.status(400).json({ message: "Custom instructions must be under 1000 characters." });
      update["preferences.customInstructions"] = value;
    }
    const user = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true, runValidators: true });
    res.json({ preferences: user.preferences });
  } catch (error) {
    res.status(500).json({ message: "Could not update preferences." });
  }
});

router.patch("/conversations/:conversationId/messages/:messageId/rating", auth, async (req, res) => {
  try {
    const { conversationId, messageId } = req.params;
    const rating = Number(req.body.rating);
    const feedback = String(req.body.feedback || "").slice(0, 1000);
    if (!mongoose.isValidObjectId(conversationId) || !mongoose.isValidObjectId(messageId)) return res.status(400).json({ message: "Invalid ID." });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: "Rating must be from 1 to 5." });
    const conversation = await Conversation.findOne({ _id: conversationId, user: req.user.id });
    if (!conversation) return res.status(404).json({ message: "Conversation not found." });
    const message = conversation.messages.id(messageId);
    if (!message || message.role !== "assistant") return res.status(404).json({ message: "Assistant message not found." });
    message.rating = rating;
    message.feedback = feedback;
    await conversation.save();
    res.json({ message: "Thank you for your feedback." });
  } catch {
    res.status(500).json({ message: "Could not save rating." });
  }
});

module.exports = router;
