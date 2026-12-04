"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Stop, Mic } from "./Icons";

const MAX = 8000;

export default function Composer({ value, onChange, onSend, onStop, busy, assistantName }) {
  const ref = useRef(null);
  const recRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [canVoice, setCanVoice] = useState(false);

  useEffect(() => { setCanVoice(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)); }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  function toggleVoice() {
    if (listening) { recRef.current?.stop(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = false;
    rec.onresult = e => onChange((value ? value + " " : "") + Array.from(e.results).map(r => r[0].transcript).join(" "));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  const canSend = value.trim() && !busy;
  return (
    <div className="px-4 pb-4 pt-2 md:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-1 rounded-3xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/5 transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/10 dark:border-slate-700 dark:bg-slate-900">
          <textarea ref={ref} id="composer" rows={1} value={value} maxLength={MAX} autoFocus
            onChange={e => onChange(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (canSend) onSend(); } }}
            placeholder={`Message ${assistantName}…`}
            className="scroll-thin max-h-[200px] min-h-11 flex-1 resize-none bg-transparent px-4 py-3 text-[0.925rem] outline-none placeholder:text-slate-400" />
          {canVoice && (
            <button type="button" onClick={toggleVoice} title={listening ? "Stop listening" : "Voice input"}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${listening ? "animate-pulse bg-red-500/15 text-red-500" : "text-slate-400 hover:bg-slate-500/10 hover:text-slate-700 dark:hover:text-slate-200"}`}><Mic size={19} /></button>
          )}
          {busy ? (
            <button type="button" onClick={onStop} title="Stop generating" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-900 text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"><Stop size={16} /></button>
          ) : (
            <button type="button" onClick={onSend} disabled={!canSend} title="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white shadow-md shadow-accent/30 transition hover:bg-accent-hover active:scale-95 disabled:opacity-40 disabled:shadow-none"><Send size={19} /></button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between px-3 text-xs text-slate-400">
          <span><kbd className="font-sans">Enter</kbd> to send · <kbd className="font-sans">Shift + Enter</kbd> for a new line</span>
          <span className={value.length > MAX * 0.9 ? "text-amber-500" : ""}>{value.length > 0 ? `${value.length.toLocaleString()} / ${MAX.toLocaleString()}` : "AI can make mistakes."}</span>
        </div>
      </div>
    </div>
  );
}
