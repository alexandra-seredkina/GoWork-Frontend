'use client';

import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import type { VacancyApplication, ApplicationStatus } from '@/src/types/vacancy';
import { useToast } from '@/src/providers/ToastProvider';
import { Link } from '@/i18n/routing';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

function getMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) return `${API_URL}${trimmed}`;
  return trimmed;
}

interface ApplicationsListProps {
  applications: VacancyApplication[];
  vacancyId?: string;
  onStatusChange?: () => void;
}

const statusBadgeClasses: Record<string, string> = {
  ACCEPTED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  INVITED: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  VIEWED: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  SENT: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
};

export function ApplicationsList({
  applications,
  vacancyId,
  onStatusChange,
}: ApplicationsListProps) {
  const t = useTranslations('vacancy');
  const tCandidates = useTranslations('candidates');
  const locale = useLocale();
  const { showSuccess, showError } = useToast();

  const handleStatusChange = async (
    applicationId: string,
    newStatus: ApplicationStatus,
  ) => {
    if (!vacancyId) return;

    try {
      await vacanciesApi.updateApplicationStatus(vacancyId, applicationId, {
        status: newStatus,
      });
      showSuccess(t('statusUpdated'));
      onStatusChange?.();
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('statusUpdateError');
      showError(msg);
    }
  };

  if (applications.length === 0) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow-sm dark:bg-zinc-900">
        <p className="text-zinc-600 dark:text-zinc-400">
          {vacancyId
            ? t('applicationsPage.noApplicationsEmployer')
            : t('applicationsPage.noApplicationsCandidate')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => {
        const isEmployerView = Boolean(vacancyId);
        const candidateProfile = application.resume?.user?.candidateProfile;
        const candidateName =
          [candidateProfile?.firstName, candidateProfile?.lastName].filter(Boolean).join(' ') ||
          application.resume?.user?.email ||
          tCandidates('anonymousCandidate');
        const avatarUrl = getMediaUrl(candidateProfile?.photo);
        const companyName =
          application.vacancy?.employer?.translations?.find((tr) => tr.locale === locale)
            ?.companyName ||
          application.vacancy?.employer?.companyName ||
          '';
        const formattedDate = new Date(application.createdAt).toLocaleDateString(locale);

        return (
          <div
            key={application.id}
            className="rounded-lg border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                {isEmployerView ? (
                  <div className="flex items-center gap-3">
                    {avatarUrl && (
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                        <Image
                          src={avatarUrl}
                          alt={candidateName}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-semibold text-black dark:text-zinc-50">
                        {candidateName}
                      </h3>
                      {application.resume && (
                        <Link
                          href={`/resumes/${application.resume.id}`}
                          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {application.resume.title}
                        </Link>
                      )}
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">{formattedDate}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      {t('applicationsPage.appliedTo')}
                    </p>
                    {application.vacancy ? (
                      <Link
                        href={`/vacancies/${application.vacancy.id}`}
                        className="mt-1 block text-lg font-semibold text-black hover:underline dark:text-zinc-50"
                      >
                        {application.vacancy.title}
                      </Link>
                    ) : (
                      <Link
                        href={`/vacancies/${application.vacancyId}`}
                        className="mt-1 block text-lg font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {t('applicationsPage.viewVacancy')}
                      </Link>
                    )}
                    {companyName && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">{companyName}</p>
                    )}
                    {application.resume && (
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        {t('applicationsPage.resumeLabel')}:{' '}
                        <Link
                          href={`/resumes/${application.resume.id}`}
                          className="text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {application.resume.title}
                        </Link>
                      </p>
                    )}
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{formattedDate}</p>
                  </div>
                )}

                {application.coverLetter && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-black dark:text-zinc-50">
                      {t('coverLetter')}:
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                      {application.coverLetter}
                    </p>
                  </div>
                )}

                <div className="mt-3">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                      statusBadgeClasses[application.status] || statusBadgeClasses.SENT
                    }`}
                  >
                    {t(`status.${application.status.toLowerCase()}`)}
                  </span>
                </div>
              </div>

              {isEmployerView && (
                <div className="shrink-0">
                  <select
                    value={application.status}
                    aria-label={t('vacancyApplications')}
                    onChange={(e) =>
                      handleStatusChange(application.id, e.target.value as ApplicationStatus)
                    }
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 sm:w-auto"
                  >
                    <option value="SENT">{t('status.sent')}</option>
                    <option value="VIEWED">{t('status.viewed')}</option>
                    <option value="INVITED">{t('status.invited')}</option>
                    <option value="REJECTED">{t('status.rejected')}</option>
                    <option value="ACCEPTED">{t('status.accepted')}</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
