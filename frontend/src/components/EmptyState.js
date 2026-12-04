"use client";

import { Sparkle, Code, Bulb, Pen, Compass } from "./Icons";

const prompts = [
  [Bulb, "Explain a difficult topic", "Explain how neural networks learn, in simple words"],
  [Pen, "Write a professional email", "Help me write a polite email asking my manager for a day off"],
  [Code, "Learn JavaScript", "Give me a 4-week JavaScript learning roadmap with projects"],
  [Compass, "Plan something", "Plan a 3-day budget trip to Goa with a daily itinerary"]
];

export default function EmptyState({ name, assistantName, onPick }) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <div className="flex min-h-[60vh] animate-fade-up flex-col items-center justify-center text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-3xl bg-accent/40 blur-2xl" />
        <div className="relative grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-accent to-fuchsia-500 text-white shadow-xl shadow-accent/30"><Sparkle size={38} /></div>
      </div>
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{greet}, <span className="bg-gradient-to-r from-accent to-fuchsia-500 bg-clip-text text-transparent">{name.split(" ")[0]}</span></h1>
      <p className="mt-3 max-w-md text-slate-500">I’m {assistantName}. Ask me anything — or start with one of these.</p>
      <div className="mt-9 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        {prompts.map(([Icon, title, text]) => (
          <button key={title} onClick={() => onPick(text)} className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg hover:shadow-accent/10 dark:border-slate-800 dark:bg-slate-900">
            <span className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent-text transition group-hover:bg-accent group-hover:text-white"><Icon size={18} /></span>
            <span className="block text-sm font-semibold">{title}</span>
            <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
