'use client';

import { useState, useEffect } from 'react';
import { useParams as useNextParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { ResumeForm } from '@/components/resume/ResumeForm';
import { resumesApi } from '@/src/lib/resumes-api';
import type { CreateResumeDto, Resume } from '@/src/types/resume';
import { useAuth } from '@/src/hooks/useAuth';
import { UserRole } from '@/src/consts/roles';
import { useToast } from '@/src/providers/ToastProvider';

function formatDateForInput(dateString?: string): string | undefined {
  if (!dateString) return undefined;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return undefined;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function EditResumePage() {
  const router = useRouter();
  const params = useNextParams();
  const t = useTranslations('resume');
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [resume, setResume] = useState<Resume | null>(null);
  const [isLoadingResume, setIsLoadingResume] = useState(true);

  const resumeId = typeof params.id === 'string' ? params.id : '';

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace('/login');
      return;
    }

    let cancelled = false;

    const loadResume = async () => {
      try {
        const data = await resumesApi.getResume(resumeId);
        if (cancelled) return;

        if (user.id !== data.userId) {
          if (user.role === UserRole.EMPLOYER) {
            router.replace('/candidates');
            return;
          }
          router.replace('/profile');
          return;
        }

        setResume(data);
      } catch {
        if (!cancelled) {
          router.replace('/profile');
        }
      } finally {
        if (!cancelled) {
          setIsLoadingResume(false);
        }
      }
    };

    void loadResume();

    return () => {
      cancelled = true;
    };
  }, [resumeId, user, authLoading, router]);

  const handleSubmit = async (data: CreateResumeDto) => {
    setIsLoading(true);
    try {
      const updated = await resumesApi.updateResume(resumeId, data);
      router.push(`/resumes/${updated.id}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('form.error');
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoadingResume) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="text-zinc-600 dark:text-zinc-400">{t('loading')}</div>
      </div>
    );
  }

  if (!resume) {
    return null;
  }

  const initialData: CreateResumeDto = {
    title: resume.title,
    specialization: resume.specialization,
    salary: resume.salary,
    currency: resume.currency,
    countryCode: resume.country?.code,
    cityCode: resume.city?.code,
    employmentTypes: resume.employmentTypes || [],
    schedules: resume.schedules || [],
    summary: resume.summary,
    status: resume.status,
    visibility: resume.visibility,
    skills: resume.skills.map((s) => ({
      skillId: s.skillId,
      level: s.level,
    })),
    experiences: resume.experiences.map((e) => ({
      company: e.company,
      position: e.position,
      startDate: formatDateForInput(e.startDate) || e.startDate,
      endDate: formatDateForInput(e.endDate),
      description: e.description,
      order: e.order,
    })),
    educations: resume.educations.map((e) => ({
      institution: e.institution,
      degree: e.degree,
      field: e.field,
      startDate: formatDateForInput(e.startDate) || e.startDate,
      endDate: formatDateForInput(e.endDate),
      order: e.order,
    })),
    languages: resume.languages.map((l) => ({
      language: l.language,
      level: l.level,
    })),
  };

  const initialSkills = resume.skills
    .filter((s) => Boolean(s.skill))
    .map((s) => s.skill);

  return (
    <ResumeForm
      initialData={initialData}
      onSubmit={handleSubmit}
      isLoading={isLoading}
      initialSkills={initialSkills}
    />
  );
}
