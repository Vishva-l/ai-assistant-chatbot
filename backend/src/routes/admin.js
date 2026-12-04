const router = require("express").Router();
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const { auth, adminOnly } = require("../middleware/auth");

router.get("/analytics", auth, adminOnly, async (req, res) => {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 6);

  const [users, conversations, messageStats, recentUsers, perDay, ratingStats, ratingBuckets] = await Promise.all([
    User.countDocuments(),
    Conversation.countDocuments(),
    Conversation.aggregate([
      { $project: { messageCount: { $size: "$messages" } } },
      { $group: { _id: null, totalMessages: { $sum: "$messageCount" } } }
    ]),
    User.find().select("name email role createdAt").sort({ createdAt: -1 }).limit(10).lean(),
    Conversation.aggregate([
      { $unwind: "$messages" },
      { $match: { "messages.createdAt": { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$messages.createdAt" } }, count: { $sum: 1 } } }
    ]),
    Conversation.aggregate([
      { $unwind: "$messages" },
      { $match: { "messages.rating": { $ne: null } } },
      { $group: { _id: null, avg: { $avg: "$messages.rating" }, count: { $sum: 1 } } }
    ]),
    Conversation.aggregate([
      { $unwind: "$messages" },
      { $match: { "messages.rating": { $ne: null } } },
      { $group: { _id: "$messages.rating", count: { $sum: 1 } } }
    ])
  ]);

  const map = Object.fromEntries(perDay.map(d => [d._id, d.count]));
  const messagesPerDay = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    messagesPerDay.push({ date: key, count: map[key] || 0 });
  }
  const distribution = [1, 2, 3, 4, 5].map(r => ({ rating: r, count: ratingBuckets.find(b => b._id === r)?.count || 0 }));

  res.json({
    totalUsers: users,
    totalConversations: conversations,
    totalMessages: messageStats[0]?.totalMessages || 0,
    averageRating: ratingStats[0]?.avg ? Number(ratingStats[0].avg.toFixed(2)) : null,
    ratingCount: ratingStats[0]?.count || 0,
    ratingDistribution: distribution,
    messagesPerDay,
    recentUsers
  });
});

module.exports = router;
