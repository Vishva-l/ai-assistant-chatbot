"use client";

import { useEffect } from "react";
import { Close, Sun, Moon, Settings } from "./Icons";

export const ACCENTS = { indigo: "#4f46e5", violet: "#7c3aed", emerald: "#059669", rose: "#e11d48", amber: "#d97706", sky: "#0284c7" };
const styles = [["friendly", "Friendly", "Warm & encouraging"], ["professional", "Professional", "Concise & formal"], ["creative", "Creative", "Imaginative & playful"]];

export default function SettingsModal({ preferences, setPreferences, onSave, onCancel, saving }) {
  useEffect(() => {
    const onKey = e => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  const set = patch => setPreferences({ ...preferences, ...patch });
  const input = "mt-2 w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15 dark:border-slate-700";
  const label = "block text-sm font-semibold";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={e => e.target === e.currentTarget && onCancel()}>
      <form onSubmit={e => { e.preventDefault(); onSave(); }} className="scroll-thin max-h-[92vh] w-full max-w-lg animate-pop overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:rounded-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-text"><Settings size={20} /></span><div><h2 className="text-xl font-bold">Personalization</h2><p className="text-xs text-slate-500">Changes preview live</p></div></div>
          <button type="button" onClick={onCancel} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-500/10"><Close /></button>
        </div>

        <div className="space-y-6">
          <label className={label}>Assistant name
            <input maxLength={40} required value={preferences.assistantName} onChange={e => set({ assistantName: e.target.value })} className={input} />
          </label>

          <div>
            <div className={label}>Appearance</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Settings]].map(([key, text, Icon]) => (
                <button key={key} type="button" onClick={() => set({ theme: key })} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium transition ${preferences.theme === key ? "border-accent bg-accent-soft text-accent-text" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"}`}><Icon size={16} />{text}</button>
              ))}
            </div>
          </div>

          <div>
            <div className={label}>Accent color</div>
            <div className="mt-3 flex flex-wrap gap-3">
              {Object.entries(ACCENTS).map(([key, color]) => (
                <button key={key} type="button" title={key} aria-label={key} onClick={() => set({ accent: key })}
                  className={`h-9 w-9 rounded-full transition hover:scale-110 ${preferences.accent === key ? "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900" : ""}`}
                  style={{ background: color, "--tw-ring-color": color }} />
              ))}
            </div>
          </div>

          <div>
            <div className={label}>Response style</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {styles.map(([key, name, hint]) => (
                <button key={key} type="button" onClick={() => set({ style: key })} className={`rounded-xl border p-3 text-left transition ${preferences.style === key ? "border-accent bg-accent-soft" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"}`}>
                  <div className="text-sm font-semibold">{name}</div><div className="text-xs text-slate-500">{hint}</div>
                </button>
              ))}
            </div>
          </div>

          <label className={label}>Custom instructions <span className="font-normal text-slate-400">(optional)</span>
            <textarea rows={3} maxLength={1000} value={preferences.customInstructions || ""} onChange={e => set({ customInstructions: e.target.value })}
              placeholder="e.g. I'm a beginner in React. Keep examples short and explain terms."
              className={`${input} resize-none`} />
            <span className="mt-1 block text-right text-xs font-normal text-slate-400">{(preferences.customInstructions || "").length}/1000</span>
          </label>
        </div>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold hover:bg-slate-500/5 dark:border-slate-700">Cancel</button>
          <button disabled={saving} className="flex-1 rounded-xl bg-accent py-3 text-sm font-semibold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-hover disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}
