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
import { Menu, X, Sun, Moon } from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const resolved = getInitialTheme();
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    const raf = window.requestAnimationFrame(() => {
      setTheme(resolved);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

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

  const handleLogout = useCallback(() => {
    setMobileMenuOpen(false);
    void logout();
  }, [logout]);

  const isEmployer = user?.role === 'EMPLOYER';

  const navLinkClass =
    'text-sm font-medium text-zinc-600 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50';
  const mobileNavLinkClass =
    'block rounded-md px-3 py-2 text-base font-medium text-zinc-700 hover:bg-zinc-100 hover:text-black dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-50';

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

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-5 md:flex">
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
                onClick={handleLogout}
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
              className="cursor-pointer rounded-md p-2 text-zinc-600 hover:bg-zinc-100 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              aria-label={t('toggleTheme')}
            >
              {theme === 'light' ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </button>
            <select
              value={locale}
              onChange={(e) => changeLocale(e.target.value)}
              aria-label={t('languageSelector')}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-700 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {routing.locales.map((loc) => (
                <option key={loc} value={loc}>
                  {localeFlags[loc]} {loc.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            aria-label={t('toggleTheme')}
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>
          <select
            value={locale}
            onChange={(e) => changeLocale(e.target.value)}
            aria-label={t('languageSelector')}
            className="rounded-md border border-zinc-300 bg-white px-1.5 py-1 text-sm text-zinc-700 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          >
            {routing.locales.map((loc) => (
              <option key={loc} value={loc}>
                {localeFlags[loc]} {loc.toUpperCase()}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-md p-2 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label={mobileMenuOpen ? t('closeMenu') : t('menu')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 md:hidden"
        >
          <div className="space-y-1">
            <Link
              href="/vacancies"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              {t('vacancies')}
            </Link>

            {isAuthenticated ? (
              <>
                {isEmployer ? (
                  <>
                    <Link
                      href="/candidates"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileNavLinkClass}
                    >
                      {t('candidates')}
                    </Link>
                    <Link
                      href="/my-vacancies"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileNavLinkClass}
                    >
                      {t('myVacancies')}
                    </Link>
                    <Link
                      href="/vacancies/create"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileNavLinkClass}
                    >
                      {t('postJob')}
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/applications"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    {t('applications')}
                  </Link>
                )}
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileNavLinkClass}
                >
                  {t('profile')}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`w-full text-left ${mobileNavLinkClass} text-red-600 dark:text-red-400`}
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full rounded-md border border-zinc-300 px-4 py-2 text-center text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-800"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full rounded-md bg-black px-4 py-2 text-center text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
