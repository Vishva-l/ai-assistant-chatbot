"use client";

import { useEffect } from "react";
import { Close } from "./Icons";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, toast.type === "error" ? 6000 : 2800);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  if (!toast) return null;
  const tone = toast.type === "error" ? "bg-red-600 text-white" : "bg-slate-900 text-white dark:bg-white dark:text-slate-900";
  return (
    <div role="status" className={`fixed bottom-24 left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 animate-pop items-center gap-3 rounded-full px-5 py-3 text-sm font-medium shadow-2xl ${tone}`}>
      <span>{toast.text}</span>
      <button onClick={onClose} aria-label="Dismiss" className="opacity-70 hover:opacity-100"><Close size={15} /></button>
    </div>
  );
}
