import type { City, Country } from '@/src/lib/locations-api';

export interface EmployerProfile {
  id: string;
  userId: string;
  companyName?: string | null;
  description?: string | null;
  website?: string | null;
  logo?: string | null;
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
  };
}

export interface EmployerProfileFormState {
  companyName: string;
  description: string;
  website: string;
  logo: string;
  coverPhoto: string;
  city?: City;
  country?: Country;
}

export interface CreateEmployerProfileDto {
  companyName?: string | null;
  description?: string | null;
  website?: string | null;
  logo?: string | null;
  coverPhoto?: string | null;
  city?: string | null;
  country?: string | null;
}
