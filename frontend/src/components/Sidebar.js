"use client";

import { useMemo, useState } from "react";
import { Sparkle, Plus, Search, Trash, Pin, Edit, Settings, Logout, Chart, Close, Check } from "./Icons";

function groupLabel(c) {
  if (c.pinned) return "Pinned";
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(c.updatedAt).setHours(0, 0, 0, 0)) / 864e5);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "Previous 7 days";
  if (days < 30) return "Previous 30 days";
  return "Older";
}
const ORDER = ["Pinned", "Today", "Yesterday", "Previous 7 days", "Previous 30 days", "Older"];

function Row({ c, active, onSelect, onDelete, onRename, onPin }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(c.title);
  const iconBtn = "grid h-7 w-7 place-items-center rounded-md text-slate-400 transition hover:bg-white/10 hover:text-white";

  function commit() {
    setEditing(false);
    if (title.trim() && title.trim() !== c.title) onRename(c._id, title.trim());
    else setTitle(c.title);
  }
  return (
    <div className={`group relative flex items-center rounded-xl transition ${active ? "bg-white/10" : "hover:bg-white/5"}`}>
      {active && <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" />}
      {editing ? (
        <div className="flex flex-1 items-center gap-1 p-1.5">
          <input autoFocus value={title} maxLength={80} onChange={e => setTitle(e.target.value)} onBlur={commit}
            onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setTitle(c.title); setEditing(false); } }}
            className="min-w-0 flex-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-sm text-white outline-none ring-1 ring-accent" />
          <button onMouseDown={e => e.preventDefault()} onClick={commit} className={iconBtn}><Check size={15} /></button>
        </div>
      ) : (
        <>
          <button onClick={() => onSelect(c._id)} className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left text-sm text-slate-200">
            {c.pinned && <Pin size={13} className="shrink-0 text-accent-text" />}
            <span className="truncate">{c.title}</span>
          </button>
          <div className="flex pr-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
            <button title={c.pinned ? "Unpin" : "Pin"} onClick={() => onPin(c)} className={iconBtn}><Pin size={14} /></button>
            <button title="Rename" onClick={() => setEditing(true)} className={iconBtn}><Edit size={14} /></button>
            <button title="Delete" onClick={() => onDelete(c._id)} className={`${iconBtn} hover:!text-red-400`}><Trash size={14} /></button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Sidebar({ open, onClose, conversations, activeId, search, setSearch, onNew, onSelect, onDelete, onRename, onPin, user, onSettings, onLogout, onAdmin, adminActive }) {
  const groups = useMemo(() => {
    const map = {};
    conversations.forEach(c => (map[groupLabel(c)] ||= []).push(c));
    return ORDER.filter(k => map[k]).map(k => [k, map[k]]);
  }, [conversations]);

  return (
    <>
      {open && <div onClick={onClose} className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm md:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[19rem] shrink-0 flex-col bg-slate-950 p-3 text-white transition-transform duration-300 md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-4 flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent shadow-lg shadow-accent/30"><Sparkle size={20} /></div>
            <div><div className="font-bold leading-tight">Nova AI</div><div className="text-xs text-slate-400">Your AI workspace</div></div>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 md:hidden" aria-label="Close menu"><Close /></button>
        </div>

        <button onClick={onNew} className="mb-3 flex items-center justify-center gap-2 rounded-xl bg-accent py-3 font-semibold shadow-lg shadow-accent/25 transition hover:bg-accent-hover active:scale-[.99]">
          <Plus size={18} /> New chat
        </button>

        <div className="relative mb-3">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input id="chat-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search chats…  (Ctrl K)"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-8 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-accent" />
          {search && <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white" aria-label="Clear search"><Close size={15} /></button>}
        </div>

        <div className="scroll-thin -mr-1 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {groups.map(([label, items]) => (
            <div key={label}>
              <div className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
              <div className="space-y-0.5">{items.map(c => <Row key={c._id} c={c} active={activeId === c._id && !adminActive} onSelect={onSelect} onDelete={onDelete} onRename={onRename} onPin={onPin} />)}</div>
            </div>
          ))}
          {!conversations.length && <p className="px-3 py-6 text-center text-sm text-slate-500">{search ? "No chats match your search." : "Your chats will appear here."}</p>}
        </div>

        {user.role === "admin" && (
          <button onClick={onAdmin} className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${adminActive ? "border-accent bg-accent/15" : "border-white/10 hover:bg-white/5"}`}><Chart size={16} /> Admin analytics</button>
        )}
        <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-fuchsia-500 text-sm font-bold">{user.name?.[0]?.toUpperCase() || "U"}</div>
          <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{user.name}</div><div className="truncate text-xs text-slate-500">{user.email}</div></div>
          <button onClick={onSettings} title="Settings" className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"><Settings size={18} /></button>
          <button onClick={onLogout} title="Log out" className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-red-400"><Logout size={18} /></button>
        </div>
      </aside>
    </>
  );
}
