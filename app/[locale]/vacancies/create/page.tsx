'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { useState, useEffect, useMemo } from 'react';
import { VacancyForm } from '@/components/vacancy/VacancyForm';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import { profilesApi } from '@/src/lib/profiles-api';
import { useAuth } from '@/src/hooks/useAuth';
import type { CreateVacancyDto } from '@/src/types/vacancy';
import { VacancyStatus } from '@/src/types/vacancy';
import { useToast } from '@/src/providers/ToastProvider';
import type { EmployerProfile } from '@/src/types/employer';
import { UserRole } from '@/src/consts/roles';

export default function CreateVacancyPage() {
  const t = useTranslations('vacancy');
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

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
    const loadProfile = async () => {
      try {
        const profile = await profilesApi.getEmployerProfile();
        if (!cancelled) {
          setEmployerProfile(profile);
        }
      } catch {
        // Optional default location prefill
      } finally {
        if (!cancelled) {
          setIsLoadingProfile(false);
        }
      }
    };
    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  const handleSubmit = async (data: CreateVacancyDto) => {
    setIsLoading(true);
    try {
      await vacanciesApi.createVacancy(data);
      showSuccess(t('vacancyCreated'));
      router.push('/my-vacancies');
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('createError');
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const initialData: Partial<CreateVacancyDto> = useMemo(
    () => ({
      countryCode: employerProfile?.country || undefined,
      cityCode: employerProfile?.city || undefined,
      currency: user?.currency || undefined,
      status: VacancyStatus.PUBLISHED,
    }),
    [employerProfile?.country, employerProfile?.city, user?.currency],
  );

  if (authLoading || isLoadingProfile || !user) {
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
          {t('createVacancy')}
        </h1>
        <div className="rounded-lg">
          <VacancyForm
            onSubmit={handleSubmit}
            isLoading={isLoading}
            initialData={initialData}
          />
        </div>
      </div>
    </div>
  );
}
