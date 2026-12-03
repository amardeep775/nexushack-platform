import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import GlassCard from '../common/GlassCard';
import GlowButton from '../common/GlowButton';
import Modal from '../common/Modal';

const STATUS_PILL = {
  Approved: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Pending: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  Rejected: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

export default function TeamsTable({
  teams,
  colleges = [],
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  collegeFilter,
  onCollegeFilterChange,
  onInspect,
  onEdit,
  onQuickStatus,
  onDelete,
  onExport,
  compact = false,
}) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <GlassCard hover={false} className="overflow-hidden p-6">
      {!compact && (
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by team name, registration ID, or leader..."
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#0b1024] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={collegeFilter}
              onChange={(e) => onCollegeFilterChange(e.target.value)}
              className="max-w-[200px] rounded-xl border border-white/15 bg-[#0b1024] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="all">All Colleges</option>
              {colleges.map((c) => (
                <option key={c} value={c.toLowerCase()}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <GlowButton size="sm" variant="secondary" onClick={() => onExport('csv')}>
              <Download className="h-4 w-4" /> CSV
            </GlowButton>
            <GlowButton size="sm" variant="primary" onClick={() => onExport('xlsx')}>
              <Download className="h-4 w-4" /> Excel (.xlsx)
            </GlowButton>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
              <th className="pb-3 pr-4">Reg ID</th>
              <th className="pb-3 pr-4">Team</th>
              <th className="pb-3 pr-4">Leader</th>
              <th className="pb-3 pr-4">College</th>
              <th className="pb-3 pr-4">Size</th>
              <th className="pb-3 pr-4">Status</th>
              {!compact && <th className="pb-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {teams.length === 0 ? (
              <tr>
                <td colSpan={compact ? 6 : 7} className="py-10 text-center text-sm text-slate-500">
                  No matching team registrations found.
                </td>
              </tr>
            ) : (
              teams.map((team) => (
                <tr key={team.id} className="transition hover:bg-white/[0.03]">
                  <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-cyan-300">
                    {team.registrationId}
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-white">{team.teamName}</div>
                    <div className="text-xs text-slate-400">{team.track}</div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="text-slate-200">{team.leaderName}</div>
                    <div className="text-xs text-slate-400">{team.leaderEmail}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-300">{team.collegeName}</td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-slate-300">
                    {team.totalMembers}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_PILL[team.status] || STATUS_PILL.Pending
                      }`}
                    >
                      {team.status}
                    </span>
                  </td>
                  {!compact && (
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onInspect(team)}
                          className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {team.status !== 'Approved' && (
                          <button
                            type="button"
                            onClick={() => onQuickStatus(team.id, 'Approved')}
                            className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-1.5 text-emerald-300 hover:bg-emerald-500/20"
                            title="Approve"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {team.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => onQuickStatus(team.id, 'Rejected')}
                            className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-1.5 text-amber-300 hover:bg-amber-500/20"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEdit(team)}
                          className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-violet-400/40 hover:text-violet-300"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(team)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deletion"
        subtitle="This action removes the team permanently from the database and registration sheet."
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to delete{' '}
          <span className="font-bold text-white">{deleteTarget?.teamName}</span> (
          <span className="font-mono text-cyan-300">{deleteTarget?.registrationId}</span>)?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <GlowButton variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </GlowButton>
          <GlowButton variant="danger" size="sm" loading={deleting} onClick={confirmDelete}>
            Delete Registration
          </GlowButton>
        </div>
      </Modal>
    </GlassCard>
  );
}
