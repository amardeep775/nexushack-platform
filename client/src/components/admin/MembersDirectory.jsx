import { Search } from 'lucide-react';
import GlassCard from '../common/GlassCard';

export default function MembersDirectory({ participants, search, onSearchChange }) {
  return (
    <GlassCard hover={false} className="p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Participants Directory</h2>
          <p className="text-xs text-slate-400">
            All registered team leaders and members ({participants.length} total)
          </p>
        </div>
        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search participant, email, or college..."
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
              <th className="pb-3 pr-4">Participant</th>
              <th className="pb-3 pr-4">Role</th>
              <th className="pb-3 pr-4">Team</th>
              <th className="pb-3 pr-4">Contact</th>
              <th className="pb-3 pr-4">College</th>
              <th className="pb-3">Team Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {participants.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                  No participants found.
                </td>
              </tr>
            ) : (
              participants.map((p) => (
                <tr key={p.key} className="hover:bg-white/[0.03]">
                  <td className="py-3 pr-4 font-semibold text-white">{p.fullName}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        p.role === 'Team Leader'
                          ? 'bg-violet-500/20 text-violet-300'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {p.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="text-slate-200">{p.teamName}</div>
                    <div className="font-mono text-[11px] text-cyan-400">{p.registrationId}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-300">
                    <div>{p.email}</div>
                    <div className="text-slate-400">{p.phone}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-300">{p.collegeName}</td>
                  <td className="py-3 text-xs text-slate-300">{p.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
