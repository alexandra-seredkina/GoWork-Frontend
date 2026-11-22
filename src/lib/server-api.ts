import { cache } from 'react';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import type { CandidateProfile } from '@/src/types/candidate';
import type { EmployerProfile } from '@/src/types/employer';
import type { Resume } from '@/src/types/resume';
import type { Vacancy, VacancyApplication, VacancyFilters } from '@/src/types/vacancy';
import { normalizePaginated, type PaginatedResponse } from '@/src/types/common';
import { isValidUuid } from '@/src/lib/url-safety';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

export interface ServerUser {
  id: string;
  email: string;
  role: string;
  phone?: string;
  currency?: string;
  language?: string;
}

function getJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length === 0) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export async function getServerToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    return decodeURIComponent(token).trim();
  } catch {
    return token.trim();
  }
}

async function verifyToken(token: string): Promise<{ sub: string; email: string; role: string } | null> {
  const secret = getJwtSecret();
  if (!secret) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.sub === 'string' && typeof payload.role === 'string') {
      return {
        sub: payload.sub,
        email: typeof payload.email === 'string' ? payload.email : '',
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function buildAuthHeaders(token: string | null): HeadersInit {
  if (!token) {
    return { 'Content-Type': 'application/json' };
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    Cookie: `token=${encodeURIComponent(token)}`,
  };
}

export const getServerUser = cache(async (): Promise<ServerUser | null> => {
  const token = await getServerToken();
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: buildAuthHeaders(token),
      cache: 'no-store',
    });

    if (!response.ok) return null;
    return (await response.json()) as ServerUser;
  } catch {
    return null;
  }
});

export async function getServerCandidateProfile(locale: string = 'en'): Promise<CandidateProfile | null> {
  const token = await getServerToken();
  if (!token) return null;

  try {
    const response = await fetch(
      `${API_URL}/profiles/candidate?locale=${encodeURIComponent(locale)}`,
      {
        headers: buildAuthHeaders(token),
        cache: 'no-store',
      },
    );

    if (!response.ok) return null;
    return (await response.json()) as CandidateProfile;
  } catch {
    return null;
  }
}

export async function getServerEmployerProfile(locale: string = 'en'): Promise<EmployerProfile | null> {
  const token = await getServerToken();
  if (!token) return null;

  try {
    const response = await fetch(
      `${API_URL}/profiles/employer?locale=${encodeURIComponent(locale)}`,
      {
        headers: buildAuthHeaders(token),
        cache: 'no-store',
      },
    );

    if (!response.ok) return null;
    return (await response.json()) as EmployerProfile;
  } catch {
    return null;
  }
}

export async function getServerResumes(): Promise<Resume[]> {
  const token = await getServerToken();
  if (!token) return [];

  try {
    const response = await fetch(`${API_URL}/resumes`, {
      headers: buildAuthHeaders(token),
      cache: 'no-store',
    });

    if (!response.ok) return [];
    return (await response.json()) as Resume[];
  } catch {
    return [];
  }
}

export async function getServerPublicResumes(
  locale: string = 'en',
  page: number = 1,
  limit: number = 12,
): Promise<PaginatedResponse<Resume>> {
  const token = await getServerToken();
  if (!token) {
    return normalizePaginated<Resume>(null);
  }

  try {
    const params = new URLSearchParams({
      locale,
      page: String(page),
      limit: String(limit),
    });
    const response = await fetch(`${API_URL}/resumes/public?${params.toString()}`, {
      headers: buildAuthHeaders(token),
      cache: 'no-store',
    });

    if (!response.ok) {
      return normalizePaginated<Resume>(null);
    }

    const data = (await response.json()) as PaginatedResponse<Resume> | Resume[];
    return normalizePaginated<Resume>(data);
  } catch {
    return normalizePaginated<Resume>(null);
  }
}

export const getServerResume = cache(
  async (id: string, locale: string = 'en'): Promise<Resume | null> => {
    if (!isValidUuid(id)) return null;
    const token = await getServerToken();
    if (!token) return null;

    try {
      const response = await fetch(
        `${API_URL}/resumes/${encodeURIComponent(id)}?locale=${encodeURIComponent(locale)}`,
        {
          headers: buildAuthHeaders(token),
          cache: 'no-store',
        },
      );

      if (!response.ok) return null;
      return (await response.json()) as Resume;
    } catch {
      return null;
    }
  },
);

export async function getServerPublicVacancies(
  locale: string = 'en',
  filters?: VacancyFilters,
): Promise<PaginatedResponse<Vacancy>> {
  const token = await getServerToken();

  try {
    const params = new URLSearchParams({ locale });
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.limit) params.set('limit', String(filters.limit));
    if (filters?.search) params.set('search', filters.search);
    if (filters?.countryCode) params.set('countryCode', filters.countryCode);
    if (filters?.cityCode) params.set('cityCode', filters.cityCode);
    if (filters?.skillIds?.length) {
      params.set('skillIds', filters.skillIds.join(','));
    }
    if (filters?.salaryFrom !== undefined) params.set('salaryFrom', String(filters.salaryFrom));
    if (filters?.salaryTo !== undefined) params.set('salaryTo', String(filters.salaryTo));
    if (filters?.currency) params.set('currency', filters.currency);
    if (filters?.employmentType) params.set('employmentType', filters.employmentType);
    if (filters?.workSchedule) params.set('workSchedule', filters.workSchedule);
    if (filters?.workExperience) params.set('workExperience', filters.workExperience);

    const response = await fetch(`${API_URL}/vacancies/public?${params.toString()}`, {
      headers: buildAuthHeaders(token),
      cache: 'no-store',
    });

    if (!response.ok) {
      return normalizePaginated<Vacancy>(null);
    }

    const data = (await response.json()) as PaginatedResponse<Vacancy> | Vacancy[];
    return normalizePaginated<Vacancy>(data);
  } catch {
    return normalizePaginated<Vacancy>(null);
  }
}

export async function getServerVacancies(locale: string = 'en'): Promise<Vacancy[]> {
  const token = await getServerToken();
  if (!token) return [];

  try {
    const response = await fetch(
      `${API_URL}/vacancies?locale=${encodeURIComponent(locale)}`,
      {
        headers: buildAuthHeaders(token),
        cache: 'no-store',
      },
    );

    if (!response.ok) return [];
    return (await response.json()) as Vacancy[];
  } catch {
    return [];
  }
}

export const getServerVacancy = cache(
  async (id: string, locale: string = 'en'): Promise<Vacancy | null> => {
    if (!isValidUuid(id)) return null;
    const token = await getServerToken();

    try {
      const response = await fetch(
        `${API_URL}/vacancies/${encodeURIComponent(id)}?locale=${encodeURIComponent(locale)}`,
        {
          headers: buildAuthHeaders(token),
          cache: 'no-store',
        },
      );

      if (!response.ok) return null;
      return (await response.json()) as Vacancy;
    } catch {
      return null;
    }
  },
);

export async function getServerMyApplications(): Promise<VacancyApplication[]> {
  const token = await getServerToken();
  if (!token) return [];

  try {
    const response = await fetch(`${API_URL}/vacancies/applications/my`, {
      headers: buildAuthHeaders(token),
      cache: 'no-store',
    });

    if (!response.ok) return [];
    return (await response.json()) as VacancyApplication[];
  } catch {
    return [];
  }
}

export async function getServerVacancyApplications(vacancyId: string): Promise<VacancyApplication[]> {
  if (!isValidUuid(vacancyId)) return [];
  const token = await getServerToken();
  if (!token) return [];

  try {
    const response = await fetch(
      `${API_URL}/vacancies/${encodeURIComponent(vacancyId)}/applications`,
      {
        headers: buildAuthHeaders(token),
        cache: 'no-store',
      },
    );

    if (!response.ok) return [];
    return (await response.json()) as VacancyApplication[];
  } catch {
    return [];
  }
}
