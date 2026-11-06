'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/src/hooks/useAuth';

function AuthCallbackContent() {
  const t = useTranslations('auth');
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();

  useEffect(() => {
    let active = true;

    const completeAuth = async () => {
      const oauthStatus = searchParams.get('oauth');
      if (oauthStatus === 'error') {
        router.replace('/login?error=oauth_failed');
        return;
      }

      const hydratedUser = await refreshUser();
      if (!active) return;

      if (hydratedUser) {
        const target = hydratedUser.role === 'EMPLOYER' ? '/candidates' : '/vacancies';
        router.replace(target);
        router.refresh();
      } else {
        router.replace('/login?error=oauth_failed');
      }
    };

    void completeAuth();

    return () => {
      active = false;
    };
  }, [searchParams, refreshUser, router]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <div className="text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-black dark:border-zinc-700 dark:border-t-zinc-50" />
        <p className="text-zinc-700 dark:text-zinc-300">{t('completingAuth')}</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-zinc-50 dark:bg-black" />
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
