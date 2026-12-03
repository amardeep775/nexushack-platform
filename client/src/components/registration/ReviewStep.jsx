import { FileSpreadsheet, ShieldCheck, Users } from 'lucide-react';

export default function ReviewStep({ data, members }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-white">Review &amp; Confirm</h2>
        <p className="mt-1 text-sm text-slate-400">
          Verify your roster before submitting. Your registration will be saved in our database and
          automatically synced to Google Sheets.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-2">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-400">Team Name</span>
          <p className="mt-1 font-display text-base font-bold text-white">{data.teamName}</p>
        </div>
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-400">Primary College</span>
          <p className="mt-1 text-sm font-semibold text-slate-200">{data.collegeName}</p>
        </div>
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-400">Team Leader</span>
          <p className="mt-1 text-sm font-semibold text-white">{data.leaderName}</p>
          <p className="text-xs text-slate-400">
            {data.leaderEmail} • {data.leaderPhone}
          </p>
        </div>
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-400">Track</span>
          <p className="mt-1 text-sm font-semibold text-cyan-300">{data.track}</p>
        </div>
        {data.projectIdea && (
          <div className="sm:col-span-2">
            <span className="text-xs uppercase tracking-wider text-slate-400">Project Idea</span>
            <p className="mt-1 text-sm text-slate-300">{data.projectIdea}</p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-violet-400" />
          <h3 className="font-display text-sm font-bold text-white">
            Team Members ({members.length} additional + 1 leader = {members.length + 1} total)
          </h3>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-slate-400">Solo leader registration.</p>
        ) : (
          <div className="divide-y divide-white/10">
            {members.map((m, idx) => (
              <div key={m.uid} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <span className="mr-2 font-mono text-xs text-cyan-400">#{idx + 1}</span>
                  <span className="font-semibold text-white">{m.fullName}</span>
                  <span className="ml-2 text-xs text-slate-400">({m.collegeName})</span>
                </div>
                <div className="text-xs text-slate-400">
                  {m.email} • {m.phone}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
          <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Automatic Google Sheets sync enabled. Confirmation appears only after the backend
            confirms storage.
          </span>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3.5 text-xs text-violet-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
          <span>
            Your password is encrypted with bcrypt and is never written to Google Sheets.
          </span>
        </div>
      </div>
    </div>
  );
}
