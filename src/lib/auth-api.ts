import { apiRequest, API_URL } from './api';
import type { Currency } from '@/src/types/resume';

export interface RegisterData {
  email: string;
  password: string;
  phone?: string;
  role?: 'CANDIDATE' | 'EMPLOYER';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'CANDIDATE' | 'EMPLOYER' | 'ADMIN' | string;
  phone?: string | null;
  currency?: Currency | null;
  language?: string | null;
}

export interface AuthResponse {
  accessToken?: string;
  access_token?: string;
  user: AuthUser;
}

export const authApi = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  logout: async (): Promise<void> => {
    await apiRequest<void>('/auth/logout', {
      method: 'POST',
    });
  },

  getMe: async (): Promise<AuthUser> => {
    return apiRequest<AuthUser>('/auth/me', {
      method: 'GET',
    });
  },

  getGoogleAuthUrl: (locale: string = 'en'): string => {
    return `${API_URL}/auth/google?locale=${encodeURIComponent(locale)}`;
  },

  getFacebookAuthUrl: (locale: string = 'en'): string => {
    return `${API_URL}/auth/facebook?locale=${encodeURIComponent(locale)}`;
  },
};
