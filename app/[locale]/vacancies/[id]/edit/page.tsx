'use client';

import { useRouter } from '@/i18n/routing';
import { useParams as useNextParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';
import { VacancyForm } from '@/components/vacancy/VacancyForm';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import type { CreateVacancyDto, Vacancy } from '@/src/types/vacancy';
import { useToast } from '@/src/providers/ToastProvider';
import { useAuth } from '@/src/hooks/useAuth';
import { UserRole } from '@/src/consts/roles';

export default function EditVacancyPage() {
  const t = useTranslations('vacancy');
  const router = useRouter();
  const params = useNextParams();
  const locale = useLocale();
  const { showSuccess, showError } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [vacancy, setVacancy] = useState<Vacancy | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingVacancy, setIsLoadingVacancy] = useState(true);

  const id = typeof params.id === 'string' ? params.id : '';

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== UserRole.EMPLOYER && user.role !== UserRole.ADMIN) {
      router.replace('/vacancies');
      return;
    }

    let cancelled = false;
    const loadVacancy = async () => {
      try {
        const initial = await vacanciesApi.getVacancy(id, locale);
        if (cancelled) return;

        if (
          user.role !== UserRole.ADMIN &&
          initial.employer?.userId &&
          initial.employer.userId !== user.id
        ) {
          router.replace('/my-vacancies');
          return;
        }

        // Prefer original sourceLocale text so editing does not overwrite source with machine translation
        if (initial.sourceLocale && initial.sourceLocale !== locale) {
          const sourceVersion = await vacanciesApi.getVacancy(id, initial.sourceLocale);
          if (!cancelled) {
            setVacancy(sourceVersion);
          }
        } else {
          setVacancy(initial);
        }
      } catch {
        if (!cancelled) {
          showError(t('loadError'));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingVacancy(false);
        }
      }
    };

    void loadVacancy();
    return () => {
      cancelled = true;
    };
  }, [id, locale, user, authLoading, router, showError, t]);

  const handleSubmit = async (data: CreateVacancyDto) => {
    setIsLoading(true);
    try {
      await vacanciesApi.updateVacancy(id, data);
      showSuccess(t('vacancyUpdated'));
      router.push(`/vacancies/${id}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('updateError');
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoadingVacancy) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <div className="container mx-auto px-4 py-8">
          <p className="text-zinc-600 dark:text-zinc-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (!vacancy) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <div className="container mx-auto px-4 py-8">
          <p className="text-zinc-600 dark:text-zinc-400">{t('notFound')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-2xl font-semibold text-black dark:text-zinc-50 sm:text-3xl">
          {t('editVacancy')}
        </h1>
        <div className="rounded-lg">
          <VacancyForm
            initialData={{
              title: vacancy.title,
              specialization: vacancy.specialization,
              description: vacancy.description,
              responsibilities: vacancy.responsibilities,
              requirements: vacancy.requirements,
              salaryFrom: vacancy.salaryFrom,
              salaryTo: vacancy.salaryTo,
              currency: vacancy.currency,
              countryCode: vacancy.country?.code,
              cityCode: vacancy.city?.code,
              employmentTypes: vacancy.employmentTypes,
              schedules: vacancy.schedules,
              workExperience: vacancy.workExperience,
              paymentPeriod: vacancy.paymentPeriod,
              status: vacancy.status,
              skills: vacancy.skills.map((s) => ({
                skillId: s.skillId,
                level: s.level,
                requirement: s.requirement,
              })),
            }}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            initialSkills={vacancy.skills.map((s) => s.skill)}
          />
        </div>
      </div>
    </div>
  );
}
