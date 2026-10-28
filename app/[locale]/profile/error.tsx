'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

export default function ProfileError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('profile');

  useEffect(() => {
    console.error('Profile page error:', error.digest || 'unexpected');
  }, [error]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <div className="mx-auto max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-zinc-900">
        <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
          {t('errorTitle')}
        </h2>
        <p className="mb-4 text-zinc-600 dark:text-zinc-400">
          {t('errorMessage')}
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-black px-4 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
        >
          {t('tryAgain')}
        </button>
      </div>
    </div>
  );
}
