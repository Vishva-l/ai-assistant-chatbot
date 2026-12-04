"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { apiRequest, streamRequest } from "../lib/api";
import AuthScreen from "../components/AuthScreen";
import Sidebar from "../components/Sidebar";
import Message from "../components/Message";
import Composer from "../components/Composer";
import EmptyState from "../components/EmptyState";
import SettingsModal from "../components/SettingsModal";
import AdminDashboard from "../components/AdminDashboard";
import Toast from "../components/Toast";
import { Menu, Plus, Download, Sparkle, ArrowDown } from "../components/Icons";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";
const DEFAULT_PREFS = { assistantName: "AI Assistant", theme: "system", accent: "indigo", style: "friendly", customInstructions: "" };
const tmpId = () => `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function Home() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [preferences, setPreferences] = useState(DEFAULT_PREFS);
  const [showJump, setShowJump] = useState(false);

  const socketRef = useRef(null);
  const activeIdRef = useRef("");
  const abortRef = useRef(null);
  const streamingRef = useRef(false);
  const prefsSnapshot = useRef(DEFAULT_PREFS);
  const scrollRef = useRef(null);
  const stickRef = useRef(true);

  const notify = useCallback((text, type = "info") => setToast({ text, type, id: Date.now() }), []);

  /* ---------- theme ---------- */
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = preferences.theme === "dark" || (preferences.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    root.dataset.accent = preferences.accent || "indigo";
    if (preferences.theme !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [preferences.theme, preferences.accent]);

  /* ---------- data ---------- */
  const loadConversations = useCallback(async (authToken, q = "") => {
    const data = await apiRequest(`/conversations${q ? `?q=${encodeURIComponent(q)}` : ""}`, authToken);
    setConversations(data);
  }, []);

  const logout = useCallback(() => {
    abortRef.current?.abort();
    socketRef.current?.disconnect();
    localStorage.removeItem("nova_session");
    setToken(""); setUser(null); setConversations([]); setMessages([]);
    setActiveId(""); setAdminData(null); setBusy(false);
    setPreferences(DEFAULT_PREFS);
  }, []);

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("nova_session") || "null");
      if (parsed?.token && parsed.user) {
        setToken(parsed.token);
        setUser(parsed.user);
        setPreferences({ ...DEFAULT_PREFS, ...(parsed.user.preferences || {}) });
      }
    } catch { localStorage.removeItem("nova_session"); }
    setReady(true);
  }, []);

  useEffect(() => { activeIdRef.current = activeId; }, [activeId]);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    apiRequest("/auth/me", token).then(data => {
      if (!alive) return;
      setUser(data.user);
      setPreferences({ ...DEFAULT_PREFS, ...(data.user.preferences || {}) });
    }).catch(() => logout());

    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;
    socket.on("chat:message", payload => {
      if (streamingRef.current || payload.conversationId !== activeIdRef.current || !alive) return;
      setMessages(current => {
        const ids = new Set(current.map(m => String(m._id)));
        return [...current, ...[payload.userMessage, payload.aiMessage].filter(m => !ids.has(String(m._id)))];
      });
      loadConversations(token).catch(() => {});
    });
    socket.on("connect_error", () => notify("Live sync unavailable — chat still works.", "error"));
    return () => { alive = false; socket.disconnect(); };
  }, [token, logout, loadConversations, notify]);

  useEffect(() => {
    if (!token) return;
    const t = setTimeout(() => loadConversations(token, search.trim()).catch(err => notify(err.message, "error")), search ? 250 : 0);
    return () => clearTimeout(t);
  }, [token, search, loadConversations, notify]);

  /* ---------- scrolling ---------- */
  useEffect(() => {
    if (stickRef.current && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);
  function onScroll() {
    const el = scrollRef.current;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    stickRef.current = nearBottom;
    setShowJump(!nearBottom);
  }
  function jumpToBottom() {
    stickRef.current = true;
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }

  /* ---------- keyboard shortcuts ---------- */
  useEffect(() => {
    const onKey = e => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); setSidebarOpen(true); setTimeout(() => document.getElementById("chat-search")?.focus(), 50); }
      if (mod && e.shiftKey && e.key.toLowerCase() === "o") { e.preventDefault(); newChat(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ---------- auth ---------- */
  async function submitAuth(mode, form) {
    setAuthBusy(true); setAuthError("");
    try {
      const data = await apiRequest(mode === "register" ? "/auth/register" : "/auth/login", null, { method: "POST", body: JSON.stringify(form) });
      localStorage.setItem("nova_session", JSON.stringify({ token: data.token, user: data.user }));
      setToken(data.token); setUser(data.user);
      setPreferences({ ...DEFAULT_PREFS, ...(data.user.preferences || {}) });
    } catch (err) { setAuthError(err.message); }
    finally { setAuthBusy(false); }
  }

  /* ---------- conversations ---------- */
  function newChat() {
    if (streamingRef.current) abortRef.current?.abort();
    setActiveId(""); setMessages([]); setAdminData(null); setSidebarOpen(false); setDraft("");
    stickRef.current = true;
    setTimeout(() => document.getElementById("composer")?.focus(), 50);
  }

  async function openChat(id) {
    if (streamingRef.current) abortRef.current?.abort();
    setSidebarOpen(false);
    try {
      const data = await apiRequest(`/conversations/${id}`, token);
      setActiveId(id); setMessages(data.messages || []); setAdminData(null);
      stickRef.current = true;
    } catch (err) { notify(err.message, "error"); }
  }

  async function deleteChat(id) {
    if (!window.confirm("Delete this conversation permanently?")) return;
    try {
      await apiRequest(`/conversations/${id}`, token, { method: "DELETE" });
      setConversations(c => c.filter(x => x._id !== id));
      if (activeId === id) { setActiveId(""); setMessages([]); }
      notify("Conversation deleted.");
    } catch (err) { notify(err.message, "error"); }
  }

  async function renameChat(id, title) {
    try {
      const data = await apiRequest(`/conversations/${id}`, token, { method: "PATCH", body: JSON.stringify({ title }) });
      setConversations(c => c.map(x => x._id === id ? { ...x, title: data.title } : x));
    } catch (err) { notify(err.message, "error"); }
  }

  async function pinChat(c) {
    try {
      await apiRequest(`/conversations/${c._id}`, token, { method: "PATCH", body: JSON.stringify({ pinned: !c.pinned }) });
      await loadConversations(token, search.trim());
      notify(c.pinned ? "Unpinned." : "Pinned to top.");
    } catch (err) { notify(err.message, "error"); }
  }

  function exportChat() {
    const title = conversations.find(c => c._id === activeId)?.title || "conversation";
    const body = messages.map(m => `### ${m.role === "user" ? user.name : preferences.assistantName}\n\n${m.content}\n`).join("\n---\n\n");
    const url = URL.createObjectURL(new Blob([`# ${title}\n\n${body}`], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${title.replace(/[^\w-]+/g, "_").slice(0, 40) || "chat"}.md` });
    a.click();
    URL.revokeObjectURL(url);
  }

  /* ---------- chat (streaming) ---------- */
  async function runStream({ text, regenerate = false }) {
    if (streamingRef.current) return;
    stickRef.current = true;
    streamingRef.current = true;
    setBusy(true);
    let conversationId = activeId;
    const aiTmp = tmpId();
    const userTmp = tmpId();
    const now = new Date().toISOString();

    try {
      if (!conversationId) {
        const created = await apiRequest("/conversations", token, { method: "POST" });
        conversationId = created._id;
        setActiveId(conversationId);
        activeIdRef.current = conversationId;
        setConversations(c => [created, ...c]);
      }
      setMessages(current => {
        let base = current;
        if (regenerate && base[base.length - 1]?.role === "assistant") base = base.slice(0, -1);
        const additions = [];
        if (!regenerate) additions.push({ _id: userTmp, role: "user", content: text, createdAt: now });
        additions.push({ _id: aiTmp, role: "assistant", content: "", _streaming: true, createdAt: now });
        return [...base, ...additions];
      });

      const controller = new AbortController();
      abortRef.current = controller;
      let failed = false;

      await streamRequest(`/chat/${conversationId}/stream`, token, regenerate ? { regenerate: true } : { message: text }, {
        signal: controller.signal,
        onEvent: ev => {
          if (ev.type === "start" && !regenerate) {
            setMessages(cur => cur.map(m => m._id === userTmp ? ev.userMessage : m));
          } else if (ev.type === "delta") {
            setMessages(cur => cur.map(m => m._id === aiTmp ? { ...m, content: m.content + ev.text } : m));
          } else if (ev.type === "done") {
            setMessages(cur => cur.map(m => m._id === aiTmp ? ev.aiMessage : m));
          } else if (ev.type === "error") {
            failed = true;
            setMessages(cur => cur.map(m => m._id === aiTmp ? { ...m, _streaming: false, _error: !m.content, content: m.content || ev.message } : { ...m, _streaming: false }));
            notify(ev.message, "error");
          }
        }
      });
      if (!failed) await loadConversations(token, search.trim());
    } catch (err) {
      if (err.name === "AbortError") {
        // Stopped by the user: keep partial text, then re-sync with what the server saved.
        setMessages(cur => cur.map(m => m._id === aiTmp ? { ...m, _streaming: false } : m));
        const id = conversationId;
        setTimeout(async () => {
          try {
            if (id && activeIdRef.current === id && !streamingRef.current) {
              const data = await apiRequest(`/conversations/${id}`, token);
              setMessages(data.messages || []);
              loadConversations(token, search.trim()).catch(() => {});
            }
          } catch {}
        }, 700);
      } else {
        setMessages(cur => cur.filter(m => m._id !== aiTmp && m._id !== userTmp));
        if (!regenerate) setDraft(text);
        notify(err.message || "Something went wrong.", "error");
      }
    } finally {
      streamingRef.current = false;
      abortRef.current = null;
      setBusy(false);
    }
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    runStream({ text });
  }
  const stop = () => abortRef.current?.abort();

  /* ---------- preferences, ratings, admin ---------- */
  function openSettings() { prefsSnapshot.current = preferences; setSettingsOpen(true); setSidebarOpen(false); }
  function cancelSettings() { setPreferences(prefsSnapshot.current); setSettingsOpen(false); }

  async function savePreferences() {
    setSaving(true);
    try {
      const data = await apiRequest("/user/preferences", token, { method: "PATCH", body: JSON.stringify(preferences) });
      const updated = { ...user, preferences: data.preferences };
      setUser(updated);
      localStorage.setItem("nova_session", JSON.stringify({ token, user: updated }));
      setPreferences({ ...DEFAULT_PREFS, ...data.preferences });
      setSettingsOpen(false);
      notify("Settings saved.");
    } catch (err) { notify(err.message, "error"); }
    finally { setSaving(false); }
  }

  async function rateMessage(messageId, rating) {
    try {
      await apiRequest(`/user/conversations/${activeId}/messages/${messageId}/rating`, token, { method: "PATCH", body: JSON.stringify({ rating }) });
      setMessages(cur => cur.map(m => m._id === messageId ? { ...m, rating } : m));
      notify("Thanks for your feedback.");
    } catch (err) { notify(err.message, "error"); }
  }

  async function openAdmin() {
    setSidebarOpen(false);
    try {
      const data = await apiRequest("/admin/analytics", token);
      setAdminData(data); setActiveId(""); setMessages([]);
    } catch (err) { notify(err.message, "error"); }
  }

  /* ---------- render ---------- */
  if (!ready) return null;
  if (!token || !user) return <AuthScreen onSubmit={submitAuth} busy={authBusy} error={authError} />;

  const activeTitle = conversations.find(c => c._id === activeId)?.title;
  const lastIndex = messages.length - 1;

  return (
    <main className="flex h-dvh overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} conversations={conversations} activeId={activeId}
        search={search} setSearch={setSearch} onNew={newChat} onSelect={openChat} onDelete={deleteChat} onRename={renameChat} onPin={pinChat}
        user={user} onSettings={openSettings} onLogout={logout} onAdmin={openAdmin} adminActive={Boolean(adminData)} />

      <section className="relative flex min-w-0 flex-1 flex-col bg-gradient-to-b from-white to-slate-50 dark:from-slate-950 dark:to-[#070b16]">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/70 px-4 py-3 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/70 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-500/10 md:hidden"><Menu /></button>
            <div className="min-w-0">
              <div className="truncate font-semibold">{adminData ? "Admin analytics" : activeTitle || "New chat"}</div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{preferences.assistantName} · online</div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {!adminData && messages.length > 0 && <button onClick={exportChat} title="Export as Markdown" className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-500/10"><Download /></button>}
            <button onClick={newChat} title="New chat (Ctrl+Shift+O)" className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-500/10 md:hidden"><Plus /></button>
          </div>
        </header>

        <div ref={scrollRef} onScroll={onScroll} className="scroll-thin flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <div className="mx-auto max-w-3xl">
            {adminData ? <AdminDashboard data={adminData} />
              : messages.length === 0 ? <EmptyState name={user.name} assistantName={preferences.assistantName} onPick={text => runStream({ text })} />
              : <div className="space-y-8 pb-4">
                  {messages.map((m, i) => (
                    <Message key={m._id} message={m} assistantName={preferences.assistantName} userName={user.name}
                      isLast={i === lastIndex} busy={busy} onRate={rateMessage} onRegenerate={() => runStream({ regenerate: true })} />
                  ))}
                </div>}
          </div>
        </div>

        {showJump && !adminData && messages.length > 0 && (
          <button onClick={jumpToBottom} aria-label="Scroll to latest" className="absolute bottom-32 left-1/2 z-10 grid h-10 w-10 -translate-x-1/2 animate-pop place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"><ArrowDown size={18} /></button>
        )}

        {!adminData && <Composer value={draft} onChange={setDraft} onSend={sendMessage} onStop={stop} busy={busy} assistantName={preferences.assistantName} />}
      </section>

      {settingsOpen && <SettingsModal preferences={preferences} setPreferences={setPreferences} onSave={savePreferences} onCancel={cancelSettings} saving={saving} />}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
}
