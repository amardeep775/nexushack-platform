import { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  Plus,
  Save,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import GlassCard from '../components/common/GlassCard';
import GlowButton from '../components/common/GlowButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { registrationService } from '../services/registrationService';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'roster', label: 'Team & Roster', icon: Users },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'security', label: 'Security', icon: KeyRound },
];

const STATUS_BADGE = {
  Approved: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Pending: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  Rejected: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

const PRIORITY_BADGE = {
  urgent: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  important: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  info: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
};

export default function TeamDashboardPage() {
  const { setTeam } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [teamData, setTeamData] = useState(null);
  const [config, setConfig] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  // Edit form state
  const [editForm, setEditForm] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    Promise.all([
      registrationService.getMyTeam(),
      registrationService.getTeamAnnouncements(),
      registrationService.getPublicConfig(),
    ])
      .then(([teamRes, annRes, cfgRes]) => {
        setTeamData(teamRes.team);
        setTeam(teamRes.team);
        setAnnouncements(annRes.announcements || []);
        setConfig(cfgRes);
        setEditForm({
          leaderName: teamRes.team.leaderName,
          leaderPhone: teamRes.team.leaderPhone,
          collegeName: teamRes.team.collegeName,
          track: teamRes.team.track,
          projectIdea: teamRes.team.projectIdea || '',
          members: teamRes.team.members.map((m) => ({
            fullName: m.fullName,
            email: m.email,
            phone: m.phone,
            collegeName: m.collegeName,
          })),
        });
      })
      .catch((err) => {
        addToast(err.message || 'Failed to load team dashboard.', 'error');
      })
      .finally(() => setLoading(false));
  }, [addToast, setTeam]);

  const canEditTeam =
    teamData &&
    (teamData.status !== 'Approved' || config?.allowTeamEditsWhenApproved === true);

  const minAdditional = Math.max(0, (config?.minTeamSize || 2) - 1);
  const maxAdditional = Math.max(minAdditional, (config?.maxTeamSize || 4) - 1);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await registrationService.updateMyTeam(editForm);
      setTeamData(res.team);
      setTeam(res.team);
      addToast('Team details updated and synced!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to update team profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword.length < 8) {
      addToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await registrationService.changePassword({
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      addToast('Password changed successfully.', 'success');
    } catch (err) {
      addToast(err.message || 'Could not change password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your team portal..." />;
  }

  return (
    <DashboardLayout
      title={teamData?.teamName || 'Team Portal'}
      subtitle={`Registration ID: ${teamData?.registrationId || ''}`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      badgeText="TEAM PORTAL"
    >
      {activeTab === 'overview' && teamData && (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            <GlassCard className="p-5">
              <span className="text-xs uppercase tracking-wider text-slate-400">
                Registration Status
              </span>
              <div className="mt-3 flex items-center gap-2.5">
                {teamData.status === 'Approved' ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                ) : teamData.status === 'Rejected' ? (
                  <XCircle className="h-6 w-6 text-rose-400" />
                ) : (
                  <Clock className="h-6 w-6 text-amber-400" />
                )}
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${STATUS_BADGE[teamData.status]}`}
                >
                  {teamData.status}
                </span>
              </div>
              {teamData.reviewNote && (
                <p className="mt-3 text-xs text-slate-300">Note: {teamData.reviewNote}</p>
              )}
            </GlassCard>

            <GlassCard className="p-5">
              <span className="text-xs uppercase tracking-wider text-slate-400">
                Registration ID
              </span>
              <div className="mt-2 font-mono text-2xl font-bold text-cyan-300">
                {teamData.registrationId}
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {teamData.sheetSynced ? 'Synced with Google Sheets' : 'Pending Sync'}
              </p>
            </GlassCard>

            <GlassCard className="p-5">
              <span className="text-xs uppercase tracking-wider text-slate-400">
                Selected Track
              </span>
              <div className="mt-2 font-display text-lg font-bold text-white">
                {teamData.track}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Total Roster: {teamData.totalMembers} participant{teamData.totalMembers > 1 ? 's' : ''}
              </p>
            </GlassCard>
          </div>

          <GlassCard hover={false} className="p-6">
            <h2 className="font-display text-lg font-bold text-white">Team Summary</h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <span className="text-xs text-slate-400">Team Leader</span>
                <p className="font-semibold text-white">{teamData.leaderName}</p>
                <p className="text-xs text-slate-400">{teamData.leaderEmail}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400">Phone</span>
                <p className="font-semibold text-white">{teamData.leaderPhone}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400">College / University</span>
                <p className="font-semibold text-white">{teamData.collegeName}</p>
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Registered Members ({teamData.members.length})
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {teamData.members.map((m, idx) => (
                  <div
                    key={m.id || idx}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="font-semibold text-white">{m.fullName}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{m.email}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {m.phone} • {m.collegeName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {activeTab === 'roster' && editForm && (
        <GlassCard hover={false} className="p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Manage Team Information
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {canEditTeam
                  ? 'Updates automatically sync to the registration registry.'
                  : 'Your team is Approved and locked from edits.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Team Leader Name
                </label>
                <input
                  type="text"
                  disabled={!canEditTeam}
                  value={editForm.leaderName}
                  onChange={(e) => setEditForm({ ...editForm, leaderName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white disabled:opacity-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Leader Phone
                </label>
                <input
                  type="text"
                  disabled={!canEditTeam}
                  value={editForm.leaderPhone}
                  onChange={(e) => setEditForm({ ...editForm, leaderPhone: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white disabled:opacity-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  College / University
                </label>
                <input
                  type="text"
                  disabled={!canEditTeam}
                  value={editForm.collegeName}
                  onChange={(e) => setEditForm({ ...editForm, collegeName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white disabled:opacity-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Track</label>
                <select
                  disabled={!canEditTeam}
                  value={editForm.track}
                  onChange={(e) => setEditForm({ ...editForm, track: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0b1024] px-4 py-2.5 text-sm text-white disabled:opacity-50"
                >
                  {(config?.tracks || [editForm.track]).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Project Idea
                </label>
                <textarea
                  rows={2}
                  disabled={!canEditTeam}
                  value={editForm.projectIdea}
                  onChange={(e) => setEditForm({ ...editForm, projectIdea: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white disabled:opacity-50"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-white">
                  Team Members ({editForm.members.length}/{maxAdditional})
                </h3>
                {canEditTeam && editForm.members.length < maxAdditional && (
                  <GlowButton
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setEditForm({
                        ...editForm,
                        members: [
                          ...editForm.members,
                          {
                            fullName: '',
                            email: '',
                            phone: '',
                            collegeName: editForm.collegeName,
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="h-4 w-4" /> Add Member
                  </GlowButton>
                )}
              </div>

              <div className="space-y-3">
                {editForm.members.map((m, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    <input
                      type="text"
                      placeholder="Full Name"
                      disabled={!canEditTeam}
                      value={m.fullName}
                      onChange={(e) => {
                        const copy = [...editForm.members];
                        copy[idx] = { ...copy[idx], fullName: e.target.value };
                        setEditForm({ ...editForm, members: copy });
                      }}
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      disabled={!canEditTeam}
                      value={m.email}
                      onChange={(e) => {
                        const copy = [...editForm.members];
                        copy[idx] = { ...copy[idx], email: e.target.value };
                        setEditForm({ ...editForm, members: copy });
                      }}
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="tel"
                      placeholder="Phone"
                      disabled={!canEditTeam}
                      value={m.phone}
                      onChange={(e) => {
                        const copy = [...editForm.members];
                        copy[idx] = { ...copy[idx], phone: e.target.value };
                        setEditForm({ ...editForm, members: copy });
                      }}
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="College"
                        disabled={!canEditTeam}
                        value={m.collegeName}
                        onChange={(e) => {
                          const copy = [...editForm.members];
                          copy[idx] = { ...copy[idx], collegeName: e.target.value };
                          setEditForm({ ...editForm, members: copy });
                        }}
                        className="w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white"
                      />
                      {canEditTeam && editForm.members.length > minAdditional && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditForm({
                              ...editForm,
                              members: editForm.members.filter((_, i) => i !== idx),
                            })
                          }
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                          aria-label="Remove member"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {canEditTeam && (
              <GlowButton type="submit" loading={savingProfile}>
                <Save className="h-4 w-4" />
                Save Changes
              </GlowButton>
            )}
          </form>
        </GlassCard>
      )}

      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Organizer Announcements</h2>
          {announcements.length === 0 ? (
            <GlassCard className="p-8 text-center text-sm text-slate-400">
              No announcements posted yet.
            </GlassCard>
          ) : (
            announcements.map((ann) => (
              <GlassCard key={ann.id} hover={false} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-white">{ann.title}</h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase ${
                      PRIORITY_BADGE[ann.priority] || PRIORITY_BADGE.info
                    }`}
                  >
                    {ann.priority}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{ann.message}</p>
                <p className="mt-3 font-mono text-[11px] text-slate-500">
                  Posted by {ann.createdBy} • {new Date(ann.createdAt).toLocaleString()}
                </p>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {activeTab === 'security' && (
        <GlassCard hover={false} className="max-w-lg p-6">
          <h2 className="font-display text-xl font-bold text-white">Change Team Password</h2>
          <p className="mt-1 text-xs text-slate-400">
            Keep your Team Portal credentials secure.
          </p>
          <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passForm.currentPassword}
                onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                value={passForm.newPassword}
                onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={passForm.confirmPassword}
                onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white"
              />
            </div>
            <GlowButton type="submit" loading={savingPassword}>
              <KeyRound className="h-4 w-4" />
              Update Password
            </GlowButton>
          </form>
        </GlassCard>
      )}
    </DashboardLayout>
  );
}
