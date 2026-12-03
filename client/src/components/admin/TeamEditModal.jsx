import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import GlowButton from '../common/GlowButton';

export default function TeamEditModal({ team, open, onClose, onSave, tracks }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (team) {
      setForm({
        teamName: team.teamName,
        leaderName: team.leaderName,
        leaderEmail: team.leaderEmail,
        leaderPhone: team.leaderPhone,
        collegeName: team.collegeName,
        track: team.track,
        projectIdea: team.projectIdea || '',
        status: team.status,
        reviewNote: team.reviewNote || '',
        members: team.members.map((m) => ({
          fullName: m.fullName,
          email: m.email,
          phone: m.phone,
          collegeName: m.collegeName,
        })),
      });
    }
  }, [team]);

  if (!team || !form) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(team.id, form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit Team: ${team.teamName}`}
      subtitle={`Registration ID: ${team.registrationId}`}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Team Name</label>
            <input
              type="text"
              required
              value={form.teamName}
              onChange={(e) => setForm({ ...form, teamName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#0b1024] px-3.5 py-2 text-sm text-white"
            >
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Leader Name</label>
            <input
              type="text"
              required
              value={form.leaderName}
              onChange={(e) => setForm({ ...form, leaderName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Leader Email</label>
            <input
              type="email"
              required
              value={form.leaderEmail}
              onChange={(e) => setForm({ ...form, leaderEmail: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Leader Phone</label>
            <input
              type="text"
              required
              value={form.leaderPhone}
              onChange={(e) => setForm({ ...form, leaderPhone: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">College</label>
            <input
              type="text"
              required
              value={form.collegeName}
              onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Track</label>
            <select
              value={form.track}
              onChange={(e) => setForm({ ...form, track: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#0b1024] px-3.5 py-2 text-sm text-white"
            >
              {(tracks || [form.track]).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Review Note</label>
            <input
              type="text"
              value={form.reviewNote}
              onChange={(e) => setForm({ ...form, reviewNote: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Members ({form.members.length})
            </h4>
            <GlowButton
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setForm({
                  ...form,
                  members: [
                    ...form.members,
                    { fullName: '', email: '', phone: '', collegeName: form.collegeName },
                  ],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Member
            </GlowButton>
          </div>

          <div className="space-y-2.5">
            {form.members.map((m, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  placeholder="Name"
                  required
                  value={m.fullName}
                  onChange={(e) => {
                    const copy = [...form.members];
                    copy[idx] = { ...copy[idx], fullName: e.target.value };
                    setForm({ ...form, members: copy });
                  }}
                  className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="email"
                  placeholder="Email"
                  required
                  value={m.email}
                  onChange={(e) => {
                    const copy = [...form.members];
                    copy[idx] = { ...copy[idx], email: e.target.value };
                    setForm({ ...form, members: copy });
                  }}
                  className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  required
                  value={m.phone}
                  onChange={(e) => {
                    const copy = [...form.members];
                    copy[idx] = { ...copy[idx], phone: e.target.value };
                    setForm({ ...form, members: copy });
                  }}
                  className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-white"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="College"
                    required
                    value={m.collegeName}
                    onChange={(e) => {
                      const copy = [...form.members];
                      copy[idx] = { ...copy[idx], collegeName: e.target.value };
                      setForm({ ...form, members: copy });
                    }}
                    className="w-full rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        members: form.members.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
          <GlowButton type="button" variant="secondary" onClick={onClose}>
            Cancel
          </GlowButton>
          <GlowButton type="submit" loading={saving}>
            <Save className="h-4 w-4" /> Save &amp; Sync
          </GlowButton>
        </div>
      </form>
    </Modal>
  );
}
