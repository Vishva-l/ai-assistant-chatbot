"use client";

import { memo, useState } from "react";
import Markdown from "./Markdown";
import { Sparkle, Copy, Check, Refresh, ThumbUp, ThumbDown, Speaker } from "./Icons";

function plain(md) {
  return md.replace(/```[\s\S]*?```/g, " code block ").replace(/[`*_#>|~-]+/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}
const time = d => d ? new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";

function Action({ label, onClick, active, children }) {
  return (
    <button title={label} aria-label={label} onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg transition hover:bg-slate-500/15 ${active ? "text-accent" : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"}`}>
      {children}
    </button>
  );
}

function Message({ message, assistantName, userName, isLast, busy, onRate, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const isUser = message.role === "user";

  async function copy() {
    try { await navigator.clipboard.writeText(message.content); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {}
  }
  function speak() {
    if (!("speechSynthesis" in window)) return;
    if (speaking) { speechSynthesis.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(plain(message.content));
    u.onend = u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    speechSynthesis.speak(u);
  }

  if (isUser) {
    return (
      <article className="group flex animate-fade-up flex-col items-end gap-1">
        <div className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-accent px-4 py-3 text-[0.925rem] leading-7 text-white shadow-md shadow-accent/20 md:max-w-[75%]">{message.content}</div>
        <div className="flex items-center gap-1 pr-1 text-xs text-slate-400 opacity-0 transition group-hover:opacity-100">
          <span>{userName} · {time(message.createdAt)}</span>
          <Action label="Copy" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}</Action>
        </div>
      </article>
    );
  }

  const streaming = message._streaming;
  return (
    <article className="group flex animate-fade-up gap-3">
      <div className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-fuchsia-500 text-white shadow-md shadow-accent/25"><Sparkle size={18} /></div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2 text-xs"><span className="font-semibold">{assistantName}</span><span className="text-slate-400">{time(message.createdAt)}</span></div>
        {streaming && !message.content ? (
          <div className="flex h-8 items-center gap-1.5"><span className="dot" /><span className="dot" /><span className="dot" /></div>
        ) : (
          <div className={message._error ? "text-red-600 dark:text-red-400" : ""}><Markdown streaming={streaming}>{message.content}</Markdown></div>
        )}
        {!streaming && !message._error && message.content && (
          <div className={`-ml-2 mt-2 flex items-center gap-0.5 transition ${isLast ? "" : "md:opacity-0 md:group-hover:opacity-100"}`}>
            <Action label={copied ? "Copied" : "Copy"} onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}</Action>
            <Action label={speaking ? "Stop reading" : "Read aloud"} onClick={speak} active={speaking}><Speaker size={16} /></Action>
            {isLast && <Action label="Regenerate" onClick={onRegenerate}><Refresh size={16} className={busy ? "animate-spin" : ""} /></Action>}
            <span className="mx-1 h-4 w-px bg-slate-500/25" />
            <Action label="Good response" onClick={() => onRate(message._id, 5)} active={message.rating >= 4}><ThumbUp size={16} /></Action>
            <Action label="Bad response" onClick={() => onRate(message._id, 1)} active={message.rating && message.rating <= 2}><ThumbDown size={16} /></Action>
          </div>
        )}
      </div>
    </article>
  );
}
export default memo(Message);
