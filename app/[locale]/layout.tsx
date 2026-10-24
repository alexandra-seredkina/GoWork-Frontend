import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, isSupportedLocale } from '@/i18n/routing';
import { QueryProvider } from '@/src/providers/QueryProvider';
import { AuthProvider } from '@/src/providers/AuthProvider';
import { ToastProvider } from '@/src/providers/ToastProvider';
import { Header } from '@/components/Header';

const interSans = Inter({
  variable: '--font-geist-sans',
  subsets: ['latin', 'cyrillic'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin', 'cyrillic'],
});

export const metadata: Metadata = {
  title: {
    default: 'GoWork — Multilingual Job Marketplace',
    template: '%s | GoWork',
  },
  description:
    'Multilingual job search and hiring platform with automatic translation and multi-currency salary conversion.',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body
        className={`${interSans.variable} ${jetbrainsMono.variable} antialiased overflow-x-hidden`}
      >
        <QueryProvider>
          <NextIntlClientProvider messages={messages}>
            <ToastProvider>
              <AuthProvider>
                <Header />
                {children}
              </AuthProvider>
            </ToastProvider>
          </NextIntlClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
