'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from '@/i18n/routing';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import { ApplicationsList } from '@/components/vacancy/ApplicationsList';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/providers/ToastProvider';

function ApplicationsContent() {
  const t = useTranslations('vacancy');
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();

  const vacancyId = searchParams.get('vacancyId') || undefined;

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  const {
    data: applications = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['applications', vacancyId ?? 'my'],
    queryFn: () =>
      vacancyId
        ? vacanciesApi.getVacancyApplications(vacancyId)
        : vacanciesApi.getMyApplications(),
    enabled: Boolean(user),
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
        <h1 className="mb-8 text-2xl font-semibold text-black dark:text-zinc-50 sm:text-3xl">
          {vacancyId ? t('vacancyApplications') : t('myApplications')}
        </h1>
        <ApplicationsList
          applications={applications}
          vacancyId={vacancyId}
          onStatusChange={() => {
            void refetch();
          }}
        />
      </div>
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-black">
          <div className="container mx-auto px-4 py-8" />
        </div>
      }
    >
      <ApplicationsContent />
    </Suspense>
  );
}
