import { apiRequest } from './api';
import { normalizePaginated, type PaginatedResponse } from '@/src/types/common';
import type {
  Vacancy,
  CreateVacancyDto,
  UpdateVacancyDto,
  UpdateVacancyStatusDto,
  CreateApplicationDto,
  UpdateApplicationStatusDto,
  VacancyApplication,
  VacancyFilters,
} from '@/src/types/vacancy';

export type {
  Vacancy,
  CreateVacancyDto,
  UpdateVacancyDto,
  UpdateVacancyStatusDto,
  CreateApplicationDto,
  UpdateApplicationStatusDto,
  VacancyApplication,
  VacancyFilters,
} from '@/src/types/vacancy';

export const vacanciesApi = {
  getPublicVacancies: async (
    locale: string = 'en',
    filters?: VacancyFilters,
  ): Promise<PaginatedResponse<Vacancy>> => {
    const params = new URLSearchParams({ locale });
    if (filters) {
      if (filters.page) params.set('page', String(filters.page));
      if (filters.limit) params.set('limit', String(filters.limit));
      if (filters.search) params.set('search', filters.search);
      if (filters.countryCode) params.set('countryCode', filters.countryCode);
      if (filters.cityCode) params.set('cityCode', filters.cityCode);
      if (filters.skillIds?.length) {
        params.set('skillIds', filters.skillIds.join(','));
      }
      if (filters.salaryFrom !== undefined) params.set('salaryFrom', String(filters.salaryFrom));
      if (filters.salaryTo !== undefined) params.set('salaryTo', String(filters.salaryTo));
      if (filters.currency) params.set('currency', filters.currency);
      if (filters.employmentType) params.set('employmentType', filters.employmentType);
      if (filters.workSchedule) params.set('workSchedule', filters.workSchedule);
      if (filters.workExperience) params.set('workExperience', filters.workExperience);
    }

    const data = await apiRequest<PaginatedResponse<Vacancy> | Vacancy[]>(
      `/vacancies/public?${params.toString()}`,
      { method: 'GET' },
    );
    return normalizePaginated<Vacancy>(data);
  },

  getVacancies: async (locale: string = 'en'): Promise<Vacancy[]> => {
    return apiRequest<Vacancy[]>(`/vacancies?locale=${encodeURIComponent(locale)}`, {
      method: 'GET',
    });
  },

  getVacancy: async (id: string, locale: string = 'en'): Promise<Vacancy> => {
    return apiRequest<Vacancy>(
      `/vacancies/${encodeURIComponent(id)}?locale=${encodeURIComponent(locale)}`,
      { method: 'GET' },
    );
  },

  createVacancy: async (data: CreateVacancyDto): Promise<Vacancy> => {
    return apiRequest<Vacancy>('/vacancies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateVacancy: async (id: string, data: UpdateVacancyDto): Promise<Vacancy> => {
    return apiRequest<Vacancy>(`/vacancies/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  updateVacancyStatus: async (id: string, data: UpdateVacancyStatusDto): Promise<Vacancy> => {
    return apiRequest<Vacancy>(`/vacancies/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteVacancy: async (id: string): Promise<void> => {
    return apiRequest<void>(`/vacancies/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  incrementViews: async (id: string): Promise<void> => {
    return apiRequest<void>(`/vacancies/${encodeURIComponent(id)}/view`, {
      method: 'POST',
    });
  },

  applyToVacancy: async (
    vacancyId: string,
    data: CreateApplicationDto,
  ): Promise<VacancyApplication> => {
    return apiRequest<VacancyApplication>(
      `/vacancies/${encodeURIComponent(vacancyId)}/applications`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  },

  getVacancyApplications: async (vacancyId: string): Promise<VacancyApplication[]> => {
    return apiRequest<VacancyApplication[]>(
      `/vacancies/${encodeURIComponent(vacancyId)}/applications`,
      { method: 'GET' },
    );
  },

  updateApplicationStatus: async (
    vacancyId: string,
    applicationId: string,
    data: UpdateApplicationStatusDto,
  ): Promise<VacancyApplication> => {
    return apiRequest<VacancyApplication>(
      `/vacancies/${encodeURIComponent(vacancyId)}/applications/${encodeURIComponent(applicationId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
    );
  },

  getMyApplications: async (): Promise<VacancyApplication[]> => {
    return apiRequest<VacancyApplication[]>('/vacancies/applications/my', {
      method: 'GET',
    });
  },
};
