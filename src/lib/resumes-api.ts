import { apiRequest } from './api';
import type {
  Resume,
  CreateResumeDto,
  UpdateResumeDto,
  UpdateResumeStatusDto,
} from '@/src/types/resume';
import { normalizePaginated, type PaginatedResponse } from '@/src/types/common';

export type { Resume, CreateResumeDto, UpdateResumeDto, UpdateResumeStatusDto } from '@/src/types/resume';

export const resumesApi = {
  getResumes: async (): Promise<Resume[]> => {
    return apiRequest<Resume[]>('/resumes', {
      method: 'GET',
    });
  },

  getPublicResumes: async (
    locale: string = 'en',
    page: number = 1,
    limit: number = 12,
  ): Promise<PaginatedResponse<Resume>> => {
    const params = new URLSearchParams({
      locale,
      page: String(page),
      limit: String(limit),
    });
    const data = await apiRequest<PaginatedResponse<Resume> | Resume[]>(
      `/resumes/public?${params.toString()}`,
      { method: 'GET' },
    );
    return normalizePaginated<Resume>(data);
  },

  getResume: async (id: string, locale?: string): Promise<Resume> => {
    const qs = locale ? `?locale=${encodeURIComponent(locale)}` : '';
    return apiRequest<Resume>(`/resumes/${encodeURIComponent(id)}${qs}`, {
      method: 'GET',
    });
  },

  createResume: async (data: CreateResumeDto): Promise<Resume> => {
    return apiRequest<Resume>('/resumes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateResume: async (id: string, data: UpdateResumeDto): Promise<Resume> => {
    return apiRequest<Resume>(`/resumes/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  updateResumeStatus: async (id: string, data: UpdateResumeStatusDto): Promise<Resume> => {
    return apiRequest<Resume>(`/resumes/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteResume: async (id: string): Promise<void> => {
    return apiRequest<void>(`/resumes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  cloneResume: async (id: string): Promise<Resume> => {
    return apiRequest<Resume>(`/resumes/${encodeURIComponent(id)}/clone`, {
      method: 'POST',
    });
  },
};
