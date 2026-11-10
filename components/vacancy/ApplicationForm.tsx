'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import { resumesApi } from '@/src/lib/resumes-api';
import { ResumeStatus, type Resume } from '@/src/types/resume';
import type { CreateApplicationDto } from '@/src/types/vacancy';
import { useToast } from '@/src/providers/ToastProvider';

interface ApplicationFormProps {
  vacancyId: string;
}

export function ApplicationForm({ vacancyId }: ApplicationFormProps) {
  const t = useTranslations('vacancy');
  const { showSuccess, showError } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadResumes = async () => {
      try {
        const data = await resumesApi.getResumes();
        if (cancelled) return;
        const activeResumes = data.filter((r) => r.status === ResumeStatus.ACTIVE);
        const list = activeResumes.length > 0 ? activeResumes : data;
        setResumes(list);
        if (list.length > 0) {
          setSelectedResumeId(list[0].id);
        }
      } catch {
        // Handled by empty state
      } finally {
        if (!cancelled) {
          setIsLoadingResumes(false);
        }
      }
    };
    void loadResumes();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) return;

    setIsLoading(true);
    try {
      const dto: CreateApplicationDto = {
        resumeId: selectedResumeId,
        coverLetter: coverLetter.trim() || undefined,
      };
      await vacanciesApi.applyToVacancy(vacancyId, dto);
      showSuccess(t('applicationSent'));
      setCoverLetter('');
      setSubmitted(true);
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('applicationError');
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingResumes) {
    return <div className="text-zinc-600 dark:text-zinc-400">{t('loadingResumes')}</div>;
  }

  if (resumes.length === 0) {
    return (
      <div className="text-zinc-600 dark:text-zinc-400">
        {t('noResumes')}{' '}
        <Link href="/resumes/new" className="text-blue-600 hover:underline dark:text-blue-400">
          {t('createResume')}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold text-black dark:text-zinc-50">{t('apply')}</h3>
      {submitted && (
        <div
          role="status"
          className="rounded-md bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400"
        >
          {t('applicationSent')}
        </div>
      )}
      <div>
        <label
          htmlFor="apply-resume"
          className="mb-2 block text-sm font-medium text-black dark:text-zinc-50"
        >
          {t('selectResume')}
        </label>
        <select
          id="apply-resume"
          value={selectedResumeId}
          onChange={(e) => setSelectedResumeId(e.target.value)}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          required
        >
          {resumes.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.title}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor="apply-cover-letter"
          className="mb-2 block text-sm font-medium text-black dark:text-zinc-50"
        >
          {t('coverLetter')} ({t('optional')})
        </label>
        <textarea
          id="apply-cover-letter"
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          rows={5}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          placeholder={t('coverLetterPlaceholder')}
        />
      </div>
      <button
        type="submit"
        disabled={isLoading || !selectedResumeId}
        className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
      >
        {isLoading ? t('sending') : t('sendApplication')}
      </button>
    </form>
  );
}
