"use client";

import { useState } from "react";
import { Sparkle, Code, Bulb, Pen } from "./Icons";

const perks = [
  [Bulb, "Instant answers", "Streaming responses that appear as they are written."],
  [Code, "Built for developers", "Syntax-highlighted code with one-click copy."],
  [Pen, "Made yours", "Pick your accent color, tone and custom instructions."]
];

export default function AuthScreen({ onSubmit, busy, error }) {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const field = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-4 focus:ring-accent/15 dark:border-slate-700 dark:bg-slate-900/60";

  return (
    <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-blob rounded-full bg-accent/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-[28rem] w-[28rem] animate-blob rounded-full bg-fuchsia-400/20 blur-3xl [animation-delay:-6s]" />

      <section className="relative hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,.45),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(217,70,239,.3),transparent_45%)]" />
        <div className="relative flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur"><Sparkle size={22} /></div>
          <span className="text-xl font-bold tracking-tight">Nova AI</span>
        </div>
        <div className="relative max-w-md animate-fade-up">
          <h1 className="text-5xl font-extrabold leading-[1.1] tracking-tight">Think faster.<br /><span className="bg-gradient-to-r from-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">Build smarter.</span></h1>
          <p className="mt-5 text-lg text-slate-300">Your personal AI workspace for writing, learning and coding — with every conversation saved.</p>
          <ul className="mt-10 space-y-5">
            {perks.map(([Icon, title, text]) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15"><Icon size={19} /></span>
                <span><span className="block font-semibold">{title}</span><span className="text-sm text-slate-400">{text}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} Nova AI</p>
      </section>

      <section className="relative flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-up rounded-3xl border border-white/60 bg-white/75 p-8 shadow-2xl shadow-slate-900/10 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-7">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/30 lg:hidden"><Sparkle size={24} /></div>
            <h2 className="text-2xl font-bold tracking-tight">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-1 text-sm text-slate-500">{mode === "login" ? "Log in to continue your conversations." : "Start chatting in less than a minute."}</p>
          </div>
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {[["login", "Log in"], ["register", "Sign up"]].map(([key, label]) => (
              <button key={key} type="button" onClick={() => setMode(key)} className={`rounded-lg py-2 text-sm font-semibold transition ${mode === key ? "bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white" : "text-slate-500"}`}>{label}</button>
            ))}
          </div>
          <form onSubmit={e => { e.preventDefault(); onSubmit(mode, form); }} className="space-y-4">
            {mode === "register" && <label className="block text-sm font-medium">Name<input required maxLength={80} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={field} placeholder="Your name" autoComplete="name" /></label>}
            <label className="block text-sm font-medium">Email<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={field} placeholder="you@example.com" autoComplete="email" /></label>
            <label className="block text-sm font-medium">
  Password

  <div className="relative mt-1">
    <input
      required
      minLength={8}
      type={showPassword ? "text" : "password"}
      value={form.password}
      onChange={e => setForm({ ...form, password: e.target.value })}
      className={`${field} pr-12`}
      placeholder="At least 8 characters"
      autoComplete={mode === "login" ? "current-password" : "new-password"}
    />

    <button
      type="button"
      onClick={() => setShowPassword(current => !current)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-600"
      aria-label={showPassword ? "Hide password" : "Show password"}
      title={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? (
        // Crossed eye when password is visible
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3l18 18" />
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
        </svg>
      ) : (
        // Normal eye when password is hidden
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  </div>
</label>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{error}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-accent py-3 font-semibold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-hover active:scale-[.99] disabled:opacity-60">{busy ? "Please wait…" : mode === "register" ? "Create account" : "Log in"}</button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">Your account and chat history are stored securely.</p>
        </div>
      </section>
    </main>
  );
}
