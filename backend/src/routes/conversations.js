const router = require("express").Router();
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const { auth } = require("../middleware/auth");

router.use(auth);

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  const filter = { user: req.user.id };
  const q = String(req.query.q || "").trim().slice(0, 80);
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: rx }, { "messages.content": rx }];
  }
  const items = await Conversation.find(filter)
    .select("title pinned createdAt updatedAt")
    .sort({ pinned: -1, updatedAt: -1 }).limit(200).lean();
  res.json(items);
});

router.post("/", async (req, res) => {
  const item = await Conversation.create({ user: req.user.id });
  res.status(201).json(item);
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid conversation ID." });
  const item = await Conversation.findOne({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ message: "Conversation not found." });
  res.json(item);
});

// Rename and/or pin a conversation
router.patch("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid conversation ID." });
  const update = {};
  if (req.body.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title || title.length > 80) return res.status(400).json({ message: "Title must be 1–80 characters." });
    update.title = title;
  }
  if (req.body.pinned !== undefined) update.pinned = Boolean(req.body.pinned);
  const item = await Conversation.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: update },
    { new: true, timestamps: false }
  ).select("title pinned createdAt updatedAt");
  if (!item) return res.status(404).json({ message: "Conversation not found." });
  res.json(item);
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid conversation ID." });
  const deleted = await Conversation.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!deleted) return res.status(404).json({ message: "Conversation not found." });
  res.json({ message: "Conversation deleted." });
});

module.exports = router;
