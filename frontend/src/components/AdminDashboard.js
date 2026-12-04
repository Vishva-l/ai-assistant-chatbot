"use client";

const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900";

function Stat({ label, value, hint }) {
  return <div className={card}><div className="text-sm text-slate-500">{label}</div><div className="mt-2 text-3xl font-bold tracking-tight">{value}</div>{hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}</div>;
}

export default function AdminDashboard({ data }) {
  const max = Math.max(1, ...data.messagesPerDay.map(d => d.count));
  const ratingMax = Math.max(1, ...data.ratingDistribution.map(d => d.count));
  const day = s => new Date(s + "T00:00:00").toLocaleDateString([], { weekday: "short" });

  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-bold tracking-tight">Admin analytics</h1>
      <p className="mb-7 mt-1 text-sm text-slate-500">Overview of platform activity.</p>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Users" value={data.totalUsers} />
        <Stat label="Conversations" value={data.totalConversations} />
        <Stat label="Messages" value={data.totalMessages} />
        <Stat label="Avg. rating" value={data.averageRating ? `${data.averageRating} / 5` : "—"} hint={`${data.ratingCount} rating${data.ratingCount === 1 ? "" : "s"}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <div className={`${card} lg:col-span-3`}>
          <h2 className="font-semibold">Messages · last 7 days</h2>
          <div className="mt-6 flex h-44 items-end gap-3">
            {data.messagesPerDay.map(d => (
              <div key={d.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-medium text-slate-400 opacity-0 transition group-hover:opacity-100">{d.count}</span>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-accent to-accent/50 transition-all group-hover:brightness-110" style={{ height: `${Math.max(4, (d.count / max) * 100)}%` }} />
                <span className="text-xs text-slate-500">{day(d.date)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={`${card} lg:col-span-2`}>
          <h2 className="font-semibold">Rating distribution</h2>
          <div className="mt-5 space-y-3">
            {[...data.ratingDistribution].reverse().map(r => (
              <div key={r.rating} className="flex items-center gap-3 text-sm">
                <span className="w-8 text-slate-500">{r.rating} ★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-500/15"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(r.count / ratingMax) * 100}%` }} /></div>
                <span className="w-7 text-right text-xs text-slate-500">{r.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">Recently registered users</h2>
      <div className="scroll-thin overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead><tr className="bg-slate-500/5 text-slate-500"><th className="p-3 font-medium">Name</th><th className="p-3 font-medium">Email</th><th className="p-3 font-medium">Role</th><th className="p-3 font-medium">Joined</th></tr></thead>
          <tbody>{data.recentUsers.map(u => (
            <tr key={u._id} className="border-t border-slate-500/15">
              <td className="p-3 font-medium">{u.name}</td><td className="p-3 text-slate-500">{u.email}</td>
              <td className="p-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${u.role === "admin" ? "bg-accent-soft text-accent-text" : "bg-slate-500/10 text-slate-500"}`}>{u.role}</span></td>
              <td className="p-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
