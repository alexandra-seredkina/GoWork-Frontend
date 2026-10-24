'use client';

import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import {
  authApi,
  type AuthUser,
  type LoginData,
  type RegisterData,
} from '@/src/lib/auth-api';
import { ApiError } from '@/src/lib/api';
import { QUERY_KEYS } from '@/src/consts/queryKeys';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => void;
  register: (data: RegisterData) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  loginWithGoogle: () => void;
  loginWithFacebook: () => void;
  isLoggingIn: boolean;
  isRegistering: boolean;
  loginError: Error | null;
  registerError: Error | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: user = null,
    isLoading,
    refetch,
  } = useQuery<AuthUser | null>({
    queryKey: [QUERY_KEYS.AUTH, 'me'],
    queryFn: async () => {
      try {
        return await authApi.getMe();
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          return null;
        }
        return null;
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  const redirectAfterAuth = useCallback(
    (role: string) => {
      const targetPath = role === 'EMPLOYER' ? '/candidates' : '/vacancies';
      router.replace(targetPath);
      router.refresh();
    },
    [router],
  );

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) => authApi.register(data),
    onSuccess: (data) => {
      queryClient.setQueryData([QUERY_KEYS.AUTH, 'me'], data.user);
      redirectAfterAuth(data.user.role);
    },
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginData) => authApi.login(data),
    onSuccess: (data) => {
      queryClient.setQueryData([QUERY_KEYS.AUTH, 'me'], data.user);
      redirectAfterAuth(data.user.role);
    },
  });

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Proceed to clear client session even if server cookie was already expired
    }
    queryClient.clear();
    queryClient.setQueryData([QUERY_KEYS.AUTH, 'me'], null);
    router.replace('/login');
    router.refresh();
  }, [queryClient, router]);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    const result = await refetch();
    return result.data ?? null;
  }, [refetch]);

  const loginWithGoogle = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.location.href = authApi.getGoogleAuthUrl(locale);
    }
  }, [locale]);

  const loginWithFacebook = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.location.href = authApi.getFacebookAuthUrl(locale);
    }
  }, [locale]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login: loginMutation.mutate,
      register: registerMutation.mutate,
      logout,
      refreshUser,
      loginWithGoogle,
      loginWithFacebook,
      isLoggingIn: loginMutation.isPending,
      isRegistering: registerMutation.isPending,
      loginError: loginMutation.error,
      registerError: registerMutation.error,
    }),
    [
      user,
      isLoading,
      loginMutation.mutate,
      loginMutation.isPending,
      loginMutation.error,
      registerMutation.mutate,
      registerMutation.isPending,
      registerMutation.error,
      logout,
      refreshUser,
      loginWithGoogle,
      loginWithFacebook,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
}
