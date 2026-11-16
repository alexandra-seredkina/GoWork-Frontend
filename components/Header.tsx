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
import { useAuth } from '@/src/hooks/useAuth';
import { profilesApi } from '@/src/lib/profiles-api';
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
  const { isAuthenticated, user, logout } = useAuth();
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

      if (isAuthenticated) {
        profilesApi.updateSettings({ language: newLocale }).catch(() => {
          // Best-effort preference sync
        });
      }

      router.replace(`${pathname}${search}`, { locale: newLocale });
    },
    [locale, isAuthenticated, pathname, router],
  );

  const isEmployer = user?.role === 'EMPLOYER';
  const navLinkClass =
    'text-sm font-medium text-zinc-600 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50';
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
          <Link href="/vacancies" className={navLinkClass}>
            {t('vacancies')}
          </Link>
          {isAuthenticated ? (
            <>
              {isEmployer ? (
                <>
                  <Link href="/candidates" className={navLinkClass}>
                    {t('candidates')}
                  </Link>
                  <Link href="/my-vacancies" className={navLinkClass}>
                    {t('myVacancies')}
                  </Link>
                  <Link
                    href="/vacancies/create"
                    className="rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
                  >
                    {t('postJob')}
                  </Link>
                </>
              ) : (
                <Link href="/applications" className={navLinkClass}>
                  {t('applications')}
                </Link>
              )}
              <Link href="/profile" className={navLinkClass}>
                {t('profile')}
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className={`cursor-pointer ${navLinkClass}`}
              >
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={navLinkClass}>
                {t('login')}
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                {t('register')}
              </Link>
            </>
          )}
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
