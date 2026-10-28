'use client';

import { useTranslations } from 'next-intl';

export default function ProfileLoading() {
  const t = useTranslations('common');

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-400 border-t-transparent" />
        <span>{t('loading')}</span>
      </div>
    </div>
  );
}
