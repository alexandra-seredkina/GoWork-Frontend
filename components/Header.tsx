'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import {
  Link,
  routing,
  isSupportedLocale,
  usePathname,
  useRouter,
  type AppLocale,
} from '@/i18n/routing';
import { Sun, Moon } from 'lucide-react';
import Image from 'next/image';

const localeFlags: Record<AppLocale, string> = {
  en: '🇬🇧',
  ru: '🇷🇺',
  az: '🇦🇿',
  uk: '🇺🇦',
  ar: '🇸🇦',
  tr: '🇹🇷',
};

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function Header() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const resolved = getInitialTheme();
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    const raf = window.requestAnimationFrame(() => {
      setTheme(resolved);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      window.localStorage.setItem('theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }, []);

  const changeLocale = useCallback(
    (newLocale: string) => {
      if (typeof window === 'undefined') return;
      if (!isSupportedLocale(newLocale) || newLocale === locale) return;

      const search = window.location.search;

      document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;

      router.replace(`${pathname}${search}`, { locale: newLocale });
    },
    [locale, pathname, router],
  );
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-xl font-semibold text-black dark:text-zinc-50 sm:text-2xl"
        >
          <Image src="/logo.png" alt="GoWork" width={36} height={36} priority />
          <span>GoWork</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-5">
          <div className="flex items-center gap-2 border-l border-zinc-200 pl-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={toggleTheme}
              className="cursor-pointer rounded-md p-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              aria-label={t('toggleTheme')}
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            <select
              value={locale}
              onChange={(e) => changeLocale(e.target.value)}
              aria-label={t('languageSelector')}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-700 focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:focus:border-zinc-50"
            >
              {routing.locales.map((loc) => (
                <option key={loc} value={loc}>
                  {localeFlags[loc]} {loc.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </nav>
      </div>
    </header>
  );
}
