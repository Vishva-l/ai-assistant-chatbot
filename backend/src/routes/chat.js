const router = require("express").Router();
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.OPENAI_MODEL || "openai/gpt-oss-20b";

const styleInstructions = {
  friendly: "Be friendly, encouraging, and clear.",
  professional: "Use a professional, concise tone.",
  creative: "Be imaginative while remaining accurate."
};

function systemPrompt(user) {
  const p = user.preferences || {};
  const parts = [
    `You are ${p.assistantName || "AI Assistant"}, a helpful AI assistant talking with ${user.name}.`,
    styleInstructions[p.style] || styleInstructions.friendly,
    "Format answers in Markdown: use headings, lists and tables when they help, and fenced code blocks with a language tag for code.",
    "Explain technical topics step by step when useful. If unsure, say so.",
    `Today's date is ${new Date().toDateString()}.`
  ];
  if (p.customInstructions) parts.push(`The user's custom instructions (follow them when reasonable): ${p.customInstructions}`);
  return parts.join(" ");
}

function makeTitle(text) {
  return text.replace(/\s+/g, " ").trim().slice(0, 55) || "New chat";
}

async function loadContext(req) {
  if (!process.env.GROQ_API_KEY) return { error: [503, "Groq API key is not configured on the server."] };
  if (!mongoose.isValidObjectId(req.params.id)) return { error: [400, "Invalid conversation ID."] };
  const [conversation, user] = await Promise.all([
    Conversation.findOne({ _id: req.params.id, user: req.user.id }),
    User.findById(req.user.id)
  ]);
  if (!conversation) return { error: [404, "Conversation not found."] };
  if (!user) return { error: [404, "User not found."] };
  return { conversation, user };
}

function emitToUser(req, conversation, userMessage, aiMessage) {
  req.app.get("io").to(`user:${req.user.id}`).emit("chat:message", {
    conversationId: conversation._id.toString(),
    userMessage,
    aiMessage
  });
}

/* ---------- Classic (non-streaming) endpoint, kept for compatibility ---------- */
router.post("/:id/message", auth, async (req, res) => {
  try {
    const ctx = await loadContext(req);
    if (ctx.error) return res.status(ctx.error[0]).json({ message: ctx.error[1] });
    const { conversation, user } = ctx;

    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ message: "Type a message first." });
    if (message.length > 8000) return res.status(400).json({ message: "Message is too long (maximum 8,000 characters)." });

    const history = conversation.messages.slice(-16).map(m => ({ role: m.role, content: m.content }));
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: systemPrompt(user) }, ...history, { role: "user", content: message }]
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || "Groq API request failed.");
    const answer = (result.choices?.[0]?.message?.content || "").trim();
    if (!answer) throw new Error("The AI returned an empty answer.");

    conversation.messages.push({ role: "user", content: message }, { role: "assistant", content: answer });
    if (conversation.title === "New chat") conversation.title = makeTitle(message);
    await conversation.save();

    const savedUser = conversation.messages[conversation.messages.length - 2];
    const savedAi = conversation.messages[conversation.messages.length - 1];
    emitToUser(req, conversation, savedUser, savedAi);
    res.json({ userMessage: savedUser, aiMessage: savedAi });
  } catch (error) {
    console.error("AI chat error:", error);
    res.status(502).json({ message: "AI response failed. Check the API key, model access and billing, then try again." });
  }
});

/* ---------- Streaming endpoint (Server-Sent Events) ----------
   body: { message?: string, regenerate?: boolean }
   events: start | delta | done | error                                  */
router.post("/:id/stream", auth, async (req, res) => {
  const ctx = await loadContext(req).catch(() => ({ error: [500, "Unexpected server error."] }));
  if (ctx.error) return res.status(ctx.error[0]).json({ message: ctx.error[1] });
  const { conversation, user } = ctx;

  const regenerate = Boolean(req.body.regenerate);
  const message = String(req.body.message || "").trim();
  if (!regenerate) {
    if (!message) return res.status(400).json({ message: "Type a message first." });
    if (message.length > 8000) return res.status(400).json({ message: "Message is too long (maximum 8,000 characters)." });
  }

  try {
    if (regenerate) {
      const last = conversation.messages[conversation.messages.length - 1];
      if (last?.role === "assistant") conversation.messages.pop();
    } else {
      conversation.messages.push({ role: "user", content: message });
      if (conversation.title === "New chat") conversation.title = makeTitle(message);
    }
    const lastMsg = conversation.messages[conversation.messages.length - 1];
    if (!lastMsg || lastMsg.role !== "user") return res.status(400).json({ message: "Nothing to answer." });
    await conversation.save();
  } catch (error) {
    console.error("Stream prepare error:", error);
    return res.status(500).json({ message: "Could not save your message." });
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no"
  });
  const send = payload => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(payload)}\n\n`); };

  const userMessage = conversation.messages[conversation.messages.length - 1];
  send({ type: "start", userMessage, title: conversation.title });

  const controller = new AbortController();
  let clientClosed = false;
  res.on("close", () => { if (!res.writableEnded) { clientClosed = true; controller.abort(); } });

  let answer = "";
  try {
    const history = conversation.messages.slice(-16).map(m => ({ role: m.role, content: m.content }));
    const upstream = await fetch(GROQ_URL, {
      method: "POST",
      signal: controller.signal,
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        messages: [{ role: "system", content: systemPrompt(user) }, ...history]
      })
    });
    if (!upstream.ok) {
      const errBody = await upstream.json().catch(() => ({}));
      throw new Error(errBody.error?.message || `AI provider error (${upstream.status}).`);
    }

    const decoder = new TextDecoder();
    let buffer = "";
    for await (const chunk of upstream.body) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const delta = JSON.parse(data).choices?.[0]?.delta?.content;
          if (delta) { answer += delta; send({ type: "delta", text: delta }); }
        } catch { /* ignore partial JSON */ }
      }
    }
    if (!answer.trim()) throw new Error("The AI returned an empty answer.");
  } catch (error) {
    if (!clientClosed) {
      console.error("AI stream error:", error);
      send({ type: "error", message: answer ? "The response was interrupted." : "AI response failed. Check the API key, model access and billing, then try again." });
    }
  }

  // Save whatever we have (a stopped response keeps its partial text)
  let aiMessage = null;
  if (answer.trim()) {
    try {
      conversation.messages.push({ role: "assistant", content: answer.trim() });
      await conversation.save();
      aiMessage = conversation.messages[conversation.messages.length - 1];
      emitToUser(req, conversation, userMessage, aiMessage);
    } catch (error) {
      console.error("Stream save error:", error);
    }
  }
  if (!clientClosed) {
    if (aiMessage) send({ type: "done", userMessage, aiMessage, title: conversation.title });
    res.end();
  }
});

module.exports = router;
