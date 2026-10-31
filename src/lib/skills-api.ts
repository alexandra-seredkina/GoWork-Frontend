import { apiRequest } from './api';
import type { Skill } from '@/src/types/resume';

export type { Skill } from '@/src/types/resume';

export const skillsApi = {
  searchSkills: async (query?: string, locale?: string, limit: number = 20): Promise<Skill[]> => {
    const params = new URLSearchParams({
      limit: String(Math.min(Math.max(limit, 1), 50)),
    });
    if (query) {
      params.set('q', query);
    }
    if (locale) {
      params.set('locale', locale);
    }
    return apiRequest<Skill[]>(`/skills?${params.toString()}`, {
      method: 'GET',
    });
  },

  getSkill: async (id: string, locale?: string): Promise<Skill> => {
    const qs = locale ? `?locale=${encodeURIComponent(locale)}` : '';
    return apiRequest<Skill>(`/skills/${encodeURIComponent(id)}${qs}`, {
      method: 'GET',
    });
  },

  createSkill: async (name: string, aliases?: string[]): Promise<Skill> => {
    return apiRequest<Skill>('/skills', {
      method: 'POST',
      body: JSON.stringify({ name, aliases: aliases || [] }),
    });
  },
};
