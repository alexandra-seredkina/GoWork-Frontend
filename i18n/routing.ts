import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';
import { SUPPORTED_LOCALES, isSupportedLocale, type AppLocale } from './locales';

export { SUPPORTED_LOCALES, isSupportedLocale };
export type { AppLocale };

export const routing = defineRouting({
  locales: [...SUPPORTED_LOCALES],
  defaultLocale: 'en',
});

export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
