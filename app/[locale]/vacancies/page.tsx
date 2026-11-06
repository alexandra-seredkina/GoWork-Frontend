import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getServerPublicVacancies } from '@/src/lib/server-api';
import { VacancyCatalog } from '@/components/vacancy/VacancyCatalog';
import { routing } from '@/i18n/routing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('vacancy');

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((loc) => [loc, `/${loc}/vacancies`]),
      ),
    },
  };
}

export default async function VacanciesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations('vacancy');
  const initialData = await getServerPublicVacancies(locale || 'en', {
    page: 1,
    limit: 12,
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-2xl font-semibold text-black dark:text-zinc-50 sm:text-3xl">
          {t('title')}
        </h1>

        <VacancyCatalog initialData={initialData} />
      </div>
    </div>
  );
}
