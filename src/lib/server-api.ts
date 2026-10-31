import { cache } from 'react';
import { cookies } from 'next/headers';
import type { CandidateProfile } from '@/src/types/candidate';
import type { EmployerProfile } from '@/src/types/employer';
import type { Resume } from '@/src/types/resume';
import { normalizePaginated, type PaginatedResponse } from '@/src/types/common';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

export interface ServerUser {
  id: string;
  email: string;
  role: string;
  phone?: string;
  currency?: string;
  language?: string;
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
