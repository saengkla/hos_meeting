import api from './axios';
import type { Meeting, Agenda, ActionItem, MeetingMinutes, User } from '../types';

export const authApi = {
  login:          (data: { login: string; password: string }) => api.post('/auth/login', data),
  register:       (data: object) => api.post('/auth/register', data),
  getProfile:     () => api.get('/auth/profile'),
  updateProfile:  (data: object) => api.put('/auth/profile', data),
  changePassword: (data: object) => api.put('/auth/change-password', data),
  uploadAvatar:   (formData: FormData) =>
    api.post('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const usersApi = {
  getAll:  () => api.get<{ success: boolean; data: User[] }>('/users'),
  getList: () => api.get<{ success: boolean; data: User[] }>('/users/list'),
  getById: (id: number) => api.get(`/users/${id}`),
  create:  (data: object) => api.post('/users', data),
  update:  (id: number, data: object) => api.put(`/users/${id}`, data),
  remove:        (id: number) => api.delete(`/users/${id}`),
  resetPassword: (id: number, new_password: string) =>
    api.put(`/users/${id}/reset-password`, { new_password }),
};

export const meetingsApi = {
  getAll:  (params?: object) => api.get<{ success: boolean; data: Meeting[] }>('/meetings', { params }),
  getById: (id: number) => api.get<{ success: boolean; data: Meeting }>(`/meetings/${id}`),
  create:  (data: object) => api.post('/meetings', data),
  update:  (id: number, data: object) => api.put(`/meetings/${id}`, data),
  remove:  (id: number) => api.delete(`/meetings/${id}`),
};

export const agendasApi = {
  getByMeeting: (meetingId: number) =>
    api.get<{ success: boolean; data: Agenda[] }>(`/meetings/${meetingId}/agendas`),
  getById:  (id: number) => api.get(`/agendas/${id}`),
  create:   (meetingId: number, data: object) => api.post(`/meetings/${meetingId}/agendas`, data),
  update:   (id: number, data: object) => api.put(`/agendas/${id}`, data),
  remove:   (id: number) => api.delete(`/agendas/${id}`),
  saveSummary: (id: number, data: { summary: string; resolution: string; status?: string }) =>
    api.patch(`/agendas/${id}/summary`, data),
};

export const documentsApi = {
  getByAgenda: (agendaId: number) => api.get(`/agendas/${agendaId}/documents`),
  uploadFile:  (agendaId: number, formData: FormData) =>
    api.post(`/agendas/${agendaId}/documents/file`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  addLink: (agendaId: number, data: { link_url: string; link_name?: string }) =>
    api.post(`/agendas/${agendaId}/documents/link`, data),
  remove:  (agendaId: number, docId: number) =>
    api.delete(`/agendas/${agendaId}/documents/${docId}`),
};

export const participantsApi = {
  getByMeeting: (meetingId: number) => api.get(`/meetings/${meetingId}/participants`),
  invite:   (meetingId: number, data: { user_ids: number[]; role?: string }) =>
    api.post(`/meetings/${meetingId}/participants`, data),
  respond:  (meetingId: number, status: 'accepted' | 'declined') =>
    api.patch(`/meetings/${meetingId}/participants/respond`, { status }),
  remove:   (meetingId: number, userId: number) =>
    api.delete(`/meetings/${meetingId}/participants/${userId}`),
};

export const minutesApi = {
  getByMeeting: (meetingId: number) =>
    api.get<{ success: boolean; data: MeetingMinutes | null }>(`/meetings/${meetingId}/minutes`),
  create:  (meetingId: number, data: { content: string }) =>
    api.post(`/meetings/${meetingId}/minutes`, data),
  update:  (meetingId: number, data: object) =>
    api.put(`/meetings/${meetingId}/minutes`, data),
  approve: (meetingId: number) =>
    api.patch(`/meetings/${meetingId}/minutes/approve`),
};

export const actionItemsApi = {
  getAll:       (params?: object) =>
    api.get<{ success: boolean; data: ActionItem[] }>('/action-items', { params }),
  getByMeeting: (meetingId: number) =>
    api.get<{ success: boolean; data: ActionItem[] }>(`/meetings/${meetingId}/action-items`),
  create:       (meetingId: number, data: object) =>
    api.post(`/meetings/${meetingId}/action-items`, data),
  update:       (id: number, data: object) => api.put(`/action-items/${id}`, data),
  updateStatus: (id: number, status: string) =>
    api.patch(`/action-items/${id}/status`, { status }),
  remove:       (id: number) => api.delete(`/action-items/${id}`),
};

// ── PDF Data ──────────────────────────────────────────────────
export const pdfApi = {
  getMeetingData: (meetingId: number) =>
    api.get(`/meetings/${meetingId}/pdf-data`),
};
