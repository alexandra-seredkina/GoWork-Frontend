'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function CTA() {
  const t = useTranslations('landing.cta');

  return (
    <section className="bg-gradient-to-br from-zinc-900 via-black to-zinc-900 py-20 dark:from-zinc-950 dark:via-black dark:to-zinc-950 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('title')}
          </h2>
          <p className="mt-4 text-lg leading-8 text-zinc-300">
            {t('subtitle')}
          </p>
          <div className="mt-10">
            <Link
              href="/register"
              className="rounded-md bg-white px-8 py-3 text-base font-semibold text-black transition-all hover:scale-105 hover:bg-zinc-200 hover:shadow-xl"
            >
              {t('button')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
