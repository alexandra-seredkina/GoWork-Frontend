import type { City, Country } from '@/src/lib/locations-api';
import type { Currency } from '@/src/types/resume';

export interface CandidateProfile {
  id: string;
  userId: string;
  firstName?: string | null;
  lastName?: string | null;
  middleName?: string | null;
  birthDate?: string | null;
  photo?: string | null;
  coverPhoto?: string | null;
  city?: string | null;
  country?: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    email: string;
    phone?: string | null;
    role: string;
    currency?: Currency | null;
    language?: string | null;
  };
}

export interface CandidateProfileFormState {
  firstName: string;
  lastName: string;
  middleName: string;
  birthDate: string;
  photo: string;
  coverPhoto: string;
  city?: City;
  country?: Country;
}

export interface CreateCandidateProfileDto {
  firstName?: string | null;
  lastName?: string | null;
  middleName?: string | null;
  birthDate?: string | null;
  photo?: string | null;
  coverPhoto?: string | null;
  city?: string | null;
  country?: string | null;
  currency?: Currency;
}
