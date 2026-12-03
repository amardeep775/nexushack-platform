import { apiRequest } from '../api/client';

export const registrationService = {
  getPublicConfig: () => apiRequest('/public/config'),

  submitRegistration: (payload) =>
    apiRequest('/registrations', {
      method: 'POST',
      body: payload,
    }),

  getMyTeam: () => apiRequest('/team/me'),

  updateMyTeam: (payload) =>
    apiRequest('/team/me', {
      method: 'PUT',
      body: payload,
    }),

  changePassword: (payload) =>
    apiRequest('/team/password', {
      method: 'PUT',
      body: payload,
    }),

  getTeamAnnouncements: () => apiRequest('/team/announcements'),
};
