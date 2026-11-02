'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { ResumeForm } from '@/components/resume/ResumeForm';
import { resumesApi } from '@/src/lib/resumes-api';
import type { CreateResumeDto } from '@/src/types/resume';
import { useAuth } from '@/src/hooks/useAuth';
import { UserRole } from '@/src/consts/roles';
import { useToast } from '@/src/providers/ToastProvider';

export default function NewResumePage() {
  const router = useRouter();
  const t = useTranslations('resume');
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role === UserRole.EMPLOYER) {
      router.replace('/candidates');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (data: CreateResumeDto) => {
    setIsLoading(true);
    try {
      const created = await resumesApi.createResume(data);
      router.push(`/resumes/${created.id}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('form.error');
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user || user.role === UserRole.EMPLOYER) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="text-zinc-600 dark:text-zinc-400">{t('loading')}</div>
      </div>
    );
  }

  return <ResumeForm onSubmit={handleSubmit} isLoading={isLoading} />;
}
