'use client';

import { useEffect } from 'react';
import { useParams as useNextParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { Link, useRouter } from '@/i18n/routing';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import { ApplicationsList } from '@/components/vacancy/ApplicationsList';
import { useAuth } from '@/src/hooks/useAuth';
import { UserRole } from '@/src/consts/roles';
import { useToast } from '@/src/providers/ToastProvider';

export default function VacancyApplicationsPage() {
  const t = useTranslations('vacancy');
  const locale = useLocale();
  const params = useNextParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();

  const vacancyId = typeof params.id === 'string' ? params.id : '';
  const isAuthorized = Boolean(
    user && (user.role === UserRole.EMPLOYER || user.role === UserRole.ADMIN),
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!isAuthorized) {
      router.replace('/vacancies');
    }
  }, [authLoading, user, isAuthorized, router]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['vacancy-applications', vacancyId, locale],
    queryFn: async () => {
      const [vacancy, applications] = await Promise.all([
        vacanciesApi.getVacancy(vacancyId, locale),
        vacanciesApi.getVacancyApplications(vacancyId),
      ]);
      return { vacancy, applications };
    },
    enabled: Boolean(vacancyId && isAuthorized),
  });

  useEffect(() => {
    if (error) {
      showError(error instanceof Error ? error.message : t('loadError'));
    }
  }, [error, showError, t]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <div className="container mx-auto px-4 py-8">
          <p className="text-zinc-600 dark:text-zinc-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/my-vacancies"
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← {t('backToMyVacancies')}
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-black dark:text-zinc-50 sm:text-3xl">
            {t('vacancyApplications')}
          </h1>
          {data?.vacancy && (
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">{data.vacancy.title}</p>
          )}
        </div>

        <ApplicationsList
          applications={data?.applications ?? []}
          vacancyId={vacancyId}
          onStatusChange={() => {
            void refetch();
          }}
        />
      </div>
    </div>
  );
}
