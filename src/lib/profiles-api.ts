import { apiRequest } from './api';
import type { CandidateProfile, CreateCandidateProfileDto } from '@/src/types/candidate';
import type { EmployerProfile, CreateEmployerProfileDto } from '@/src/types/employer';

export type { CandidateProfile, CreateCandidateProfileDto } from '@/src/types/candidate';
export type { EmployerProfile, CreateEmployerProfileDto } from '@/src/types/employer';

export interface UserSettingsPayload {
  currency?: string | null;
  language?: string | null;
  phone?: string | null;
}

export interface UserSettingsResponse {
  id: string;
  email: string;
  phone?: string | null;
  role: string;
  currency?: string | null;
  language?: string | null;
}

export const profilesApi = {
  getCandidateProfile: async (locale?: string): Promise<CandidateProfile> => {
    const qs = locale ? `?locale=${encodeURIComponent(locale)}` : '';
    return apiRequest<CandidateProfile>(`/profiles/candidate${qs}`, {
      method: 'GET',
    });
  },

  getEmployerProfile: async (locale?: string): Promise<EmployerProfile> => {
    const qs = locale ? `?locale=${encodeURIComponent(locale)}` : '';
    return apiRequest<EmployerProfile>(`/profiles/employer${qs}`, {
      method: 'GET',
    });
  },

  createCandidateProfile: async (data: CreateCandidateProfileDto): Promise<CandidateProfile> => {
    return apiRequest<CandidateProfile>('/profiles/candidate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  createEmployerProfile: async (data: CreateEmployerProfileDto): Promise<EmployerProfile> => {
    return apiRequest<EmployerProfile>('/profiles/employer', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateCandidateProfile: async (data: CreateCandidateProfileDto): Promise<CandidateProfile> => {
    return apiRequest<CandidateProfile>('/profiles/candidate', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  updateEmployerProfile: async (data: CreateEmployerProfileDto): Promise<EmployerProfile> => {
    return apiRequest<EmployerProfile>('/profiles/employer', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  updateSettings: async (data: UserSettingsPayload): Promise<UserSettingsResponse> => {
    return apiRequest<UserSettingsResponse>('/profiles/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  uploadPhoto: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    return apiRequest<{ url: string }>('/profiles/upload/photo', {
      method: 'POST',
      body: formData,
    });
  },

  uploadCoverPhoto: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    return apiRequest<{ url: string }>('/profiles/upload/cover-photo', {
      method: 'POST',
      body: formData,
    });
  },
};
