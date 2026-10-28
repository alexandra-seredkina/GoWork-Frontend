'use client';

import { useTranslations } from 'next-intl';

export function AdminProfile() {
  const t = useTranslations('profile');

  return (
    <div className="rounded-lg bg-white p-8 shadow-sm dark:bg-zinc-900">
      <h2 className="mb-6 text-xl font-semibold text-black dark:text-zinc-50">
        {t('adminProfile')}
      </h2>
      <p className="text-zinc-600 dark:text-zinc-400">
        {t('adminProfileDescription')}
      </p>
    </div>
  );
}
