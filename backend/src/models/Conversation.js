const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true, maxlength: 20000 },
  rating: { type: Number, min: 1, max: 5, default: null },
  feedback: { type: String, maxlength: 1000, default: "" }
}, { timestamps: true });

const conversationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, default: "New chat", maxlength: 80 },
  pinned: { type: Boolean, default: false },
  messages: { type: [messageSchema], default: [] }
}, { timestamps: true });

conversationSchema.index({ user: 1, updatedAt: -1 });
module.exports = mongoose.model("Conversation", conversationSchema);
