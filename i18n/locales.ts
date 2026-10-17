export const SUPPORTED_LOCALES = ['en', 'ru', 'az', 'uk', 'ar', 'tr'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export function isSupportedLocale(value: string | undefined): value is AppLocale {
  return Boolean(value && (SUPPORTED_LOCALES as readonly string[]).includes(value));
}
