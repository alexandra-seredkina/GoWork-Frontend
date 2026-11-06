import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getServerUser, getServerVacancy } from '@/src/lib/server-api';
import { VacancyView } from '@/components/vacancy/VacancyView';
import { VacancyViewTracker } from '@/components/vacancy/VacancyViewTracker';
import { routing } from '@/i18n/routing';
import type { Vacancy } from '@/src/types/vacancy';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const vacancy = await getServerVacancy(id, locale);

  if (!vacancy) {
    return {
      title: 'Vacancy not found',
    };
  }

  const title = vacancy.title || '';
  const description = vacancy.description || '';

  return {
    title,
    description: description.substring(0, 160),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((loc) => [loc, `/${loc}/vacancies/${id}`]),
      ),
    },
    robots: {
      index: vacancy.status === 'PUBLISHED',
      follow: true,
    },
  };
}

export default async function VacancyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const [user, vacancy]: [Awaited<ReturnType<typeof getServerUser>>, Vacancy | null] =
    await Promise.all([getServerUser(), getServerVacancy(id, locale)]);

  if (!vacancy) {
    notFound();
  }

  const isOwner = Boolean(
    user &&
      user.role === 'EMPLOYER' &&
      vacancy.employer?.userId &&
      vacancy.employer.userId === user.id,
  );
  const canApply = Boolean(user && user.role === 'CANDIDATE');

  return (
    <>
      {vacancy.status === 'PUBLISHED' && <VacancyViewTracker vacancyId={vacancy.id} />}
      <VacancyView vacancy={vacancy} isOwner={isOwner} canApply={canApply} />
    </>
  );
}
