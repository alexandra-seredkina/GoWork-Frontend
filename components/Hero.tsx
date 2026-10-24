'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function Hero() {
  const t = useTranslations('landing.hero');

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-zinc-50 via-white to-zinc-100 py-20 dark:from-zinc-900 dark:via-zinc-950 dark:to-black sm:py-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-blue-200 opacity-20 blur-3xl dark:bg-blue-900"></div>
        <div className="absolute right-1/4 bottom-1/4 h-64 w-64 rounded-full bg-purple-200 opacity-20 blur-3xl dark:bg-purple-900"></div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-black dark:text-zinc-50 sm:text-5xl md:text-6xl lg:text-7xl">
            {t('title')}
          </h1>
          <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400 sm:text-xl">
            {t('subtitle')}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="w-full rounded-md bg-black px-8 py-3 text-base font-semibold text-white transition-all hover:scale-105 hover:bg-zinc-800 hover:shadow-lg dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200 sm:w-auto"
            >
              {t('ctaBusiness')}
            </Link>
            <Link
              href="/register"
              className="w-full rounded-md border-2 border-black bg-transparent px-8 py-3 text-base font-semibold text-black transition-all hover:scale-105 hover:bg-zinc-100 hover:shadow-lg dark:border-zinc-50 dark:text-zinc-50 dark:hover:bg-zinc-800 sm:w-auto"
            >
              {t('ctaCandidate')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
