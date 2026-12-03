import { apiRequest } from '../api/client';

export const adminService = {
  getOverview: () => apiRequest('/admin/overview'),

  getTeams: ({ search = '', status = 'All', college = 'all' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (college) params.set('college', college);
    return apiRequest(`/admin/teams?${params.toString()}`);
  },

  updateTeamStatus: (id, status, reviewNote = '') =>
    apiRequest(`/admin/teams/${id}/status`, {
      method: 'PATCH',
      body: { status, reviewNote },
    }),

  updateTeam: (id, payload) =>
    apiRequest(`/admin/teams/${id}`, {
      method: 'PUT',
      body: payload,
    }),

  deleteTeam: (id) =>
    apiRequest(`/admin/teams/${id}`, {
      method: 'DELETE',
    }),

  getMembers: (search = '') => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    return apiRequest(`/admin/members?${params.toString()}`);
  },

  exportRegistrations: async (format = 'csv') => {
    const response = await apiRequest(`/admin/export?format=${format}`, { raw: true });
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexushack-2027-registrations.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },

  getAnnouncements: () => apiRequest('/admin/announcements'),

  createAnnouncement: (payload) =>
    apiRequest('/admin/announcements', {
      method: 'POST',
      body: payload,
    }),

  deleteAnnouncement: (id) =>
    apiRequest(`/admin/announcements/${id}`, {
      method: 'DELETE',
    }),

  getSettings: () => apiRequest('/admin/settings'),

  updateSettings: (payload) =>
    apiRequest('/admin/settings', {
      method: 'PUT',
      body: payload,
    }),

  testGoogleSheets: () =>
    apiRequest('/admin/settings/test-sheets', {
      method: 'POST',
    }),
};
