import { useCallback, useEffect, useState } from 'react';
import { Bell, LayoutDashboard, Settings, Users, UsersRound } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatsCards from '../components/admin/StatsCards';
import AnalyticsCharts from '../components/admin/AnalyticsCharts';
import TeamsTable from '../components/admin/TeamsTable';
import TeamDetailModal from '../components/admin/TeamDetailModal';
import TeamEditModal from '../components/admin/TeamEditModal';
import MembersDirectory from '../components/admin/MembersDirectory';
import AnnouncementsPanel from '../components/admin/AnnouncementsPanel';
import SettingsPanel from '../components/admin/SettingsPanel';
import { adminService } from '../services/adminService';
import { registrationService } from '../services/registrationService';
import { useToast } from '../hooks/useToast';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'teams', label: 'Teams Management', icon: UsersRound },
  { id: 'members', label: 'Participants', icon: Users },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState(null);
  const [teams, setTeams] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [settingsData, setSettingsData] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [collegeFilter, setCollegeFilter] = useState('all');
  const [memberSearch, setMemberSearch] = useState('');

  const [inspectTeam, setInspectTeam] = useState(null);
  const [editTeam, setEditTeam] = useState(null);

  const loadOverviewAndConfig = useCallback(async () => {
    const [ov, cfg, anns, setts] = await Promise.all([
      adminService.getOverview(),
      registrationService.getPublicConfig(),
      adminService.getAnnouncements(),
      adminService.getSettings(),
    ]);
    setOverview(ov);
    setTracks(cfg.tracks || []);
    setAnnouncements(anns.announcements || []);
    setSettingsData(setts);
  }, []);

  const loadTeams = useCallback(async () => {
    const res = await adminService.getTeams({
      search,
      status: statusFilter,
      college: collegeFilter,
    });
    setTeams(res.teams || []);
    setColleges(res.colleges || []);
  }, [search, statusFilter, collegeFilter]);

  const loadParticipants = useCallback(async () => {
    const res = await adminService.getMembers(memberSearch);
    setParticipants(res.participants || []);
  }, [memberSearch]);

  useEffect(() => {
    Promise.all([loadOverviewAndConfig(), loadTeams(), loadParticipants()])
      .catch((err) => addToast(err.message || 'Failed to load admin console.', 'error'))
      .finally(() => setLoading(false));
  }, [loadOverviewAndConfig, loadTeams, loadParticipants, addToast]);

  const refreshAll = async () => {
    await Promise.all([loadOverviewAndConfig(), loadTeams(), loadParticipants()]);
  };

  const handleStatusChange = async (id, status, reviewNote = '') => {
    try {
      const res = await adminService.updateTeamStatus(id, status, reviewNote);
      addToast(res.message, 'success');
      await refreshAll();
    } catch (err) {
      addToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleEditSave = async (id, payload) => {
    try {
      const res = await adminService.updateTeam(id, payload);
      addToast(res.message, 'success');
      await refreshAll();
    } catch (err) {
      addToast(err.message || 'Failed to update team.', 'error');
      throw err;
    }
  };

  const handleDeleteTeam = async (id) => {
    try {
      const res = await adminService.deleteTeam(id);
      addToast(res.message, 'info');
      await refreshAll();
    } catch (err) {
      addToast(err.message || 'Failed to delete registration.', 'error');
    }
  };

  const handleExport = async (format) => {
    try {
      await adminService.exportRegistrations(format);
      addToast(`Exported registrations (${format.toUpperCase()}).`, 'success');
    } catch (err) {
      addToast(err.message || 'Export failed.', 'error');
    }
  };

  const handleCreateAnnouncement = async (payload) => {
    try {
      const res = await adminService.createAnnouncement(payload);
      addToast(res.message, 'success');
      await loadOverviewAndConfig();
    } catch (err) {
      addToast(err.message || 'Could not post announcement.', 'error');
      throw err;
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await adminService.deleteAnnouncement(id);
      addToast('Announcement deleted.', 'info');
      await loadOverviewAndConfig();
    } catch (err) {
      addToast(err.message || 'Delete failed.', 'error');
    }
  };

  const handleSaveSettings = async (payload) => {
    try {
      const res = await adminService.updateSettings(payload);
      addToast(res.message, 'success');
      await loadOverviewAndConfig();
    } catch (err) {
      addToast(err.message || 'Failed to save settings.', 'error');
      throw err;
    }
  };

  if (loading) {
    return <LoadingSpinner label="Booting Admin Command Console..." />;
  }

  return (
    <DashboardLayout
      title="Organizer Command Console"
      subtitle="Real-time registration analytics, moderation, and Google Sheets sync"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      badgeText="ADMIN CONSOLE"
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <StatsCards stats={overview?.stats} />
          <AnalyticsCharts analytics={overview?.analytics} />
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Recent Registrations</h2>
              <button
                type="button"
                onClick={() => setActiveTab('teams')}
                className="text-xs font-semibold text-cyan-400 hover:underline"
              >
                Manage All Teams →
              </button>
            </div>
            <TeamsTable teams={overview?.recentTeams || []} compact />
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <TeamsTable
          teams={teams}
          colleges={colleges}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          collegeFilter={collegeFilter}
          onCollegeFilterChange={setCollegeFilter}
          onInspect={(t) => setInspectTeam(t)}
          onEdit={(t) => setEditTeam(t)}
          onQuickStatus={handleStatusChange}
          onDelete={handleDeleteTeam}
          onExport={handleExport}
        />
      )}

      {activeTab === 'members' && (
        <MembersDirectory
          participants={participants}
          search={memberSearch}
          onSearchChange={setMemberSearch}
        />
      )}

      {activeTab === 'announcements' && (
        <AnnouncementsPanel
          announcements={announcements}
          onCreate={handleCreateAnnouncement}
          onDelete={handleDeleteAnnouncement}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsPanel
          settings={settingsData?.settings}
          sheetsStatus={settingsData?.sheetsStatus}
          onSaveSettings={handleSaveSettings}
          onTestSheets={adminService.testGoogleSheets}
        />
      )}

      <TeamDetailModal
        team={inspectTeam}
        open={Boolean(inspectTeam)}
        onClose={() => setInspectTeam(null)}
        onStatusChange={handleStatusChange}
      />

      <TeamEditModal
        team={editTeam}
        open={Boolean(editTeam)}
        onClose={() => setEditTeam(null)}
        onSave={handleEditSave}
        tracks={tracks}
      />
    </DashboardLayout>
  );
}
