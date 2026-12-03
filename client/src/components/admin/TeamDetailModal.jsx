import { useState } from 'react';
import { CheckCircle2, FileSpreadsheet, XCircle } from 'lucide-react';
import Modal from '../common/Modal';
import GlowButton from '../common/GlowButton';

export default function TeamDetailModal({ team, open, onClose, onStatusChange }) {
  const [reviewNote, setReviewNote] = useState(team?.reviewNote || '');
  const [updating, setUpdating] = useState(false);

  if (!team) return null;

  const handleStatus = async (status) => {
    setUpdating(true);
    try {
      await onStatusChange(team.id, status, reviewNote);
      onClose();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={team.teamName}
      subtitle={`${team.registrationId} • ${team.track}`}
    >
      <div className="space-y-5">
        <div className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-slate-400">Team Leader</span>
            <p className="font-semibold text-white">{team.leaderName}</p>
            <p className="text-xs text-slate-400">{team.leaderEmail}</p>
            <p className="text-xs text-slate-400">{team.leaderPhone}</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">College &amp; Sync</span>
            <p className="font-semibold text-white">{team.collegeName}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-emerald-300">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {team.sheetSynced ? `Synced (${team.sheetSyncTarget})` : 'Not synced'}
            </p>
          </div>
          {team.projectIdea && (
            <div className="sm:col-span-2">
              <span className="text-xs text-slate-400">Project Concept</span>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{team.projectIdea}</p>
            </div>
          )}
        </div>

        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Members ({team.members.length})
          </h4>
          <div className="space-y-2">
            {team.members.map((m, i) => (
              <div
                key={m.id || i}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">{m.fullName}</span>
                  <span className="ml-2 text-slate-400">({m.collegeName})</span>
                </div>
                <div className="text-slate-400">
                  {m.email} • {m.phone}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Review Note (Visible to Team)
          </label>
          <input
            type="text"
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Optional feedback or approval remarks..."
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white"
          />
          <div className="mt-4 flex flex-wrap justify-end gap-3">
            <GlowButton
              size="sm"
              variant="danger"
              loading={updating}
              onClick={() => handleStatus('Rejected')}
            >
              <XCircle className="h-4 w-4" />
              Reject
            </GlowButton>
            <GlowButton
              size="sm"
              variant="secondary"
              loading={updating}
              onClick={() => handleStatus('Pending')}
            >
              Set Pending
            </GlowButton>
            <GlowButton
              size="sm"
              variant="primary"
              loading={updating}
              onClick={() => handleStatus('Approved')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve Team
            </GlowButton>
          </div>
        </div>
      </div>
    </Modal>
  );
}
