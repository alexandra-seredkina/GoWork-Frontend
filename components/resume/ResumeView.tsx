'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  Pencil,
  MapPin,
  Briefcase,
  GraduationCap,
  Languages,
  DollarSign,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import Image from 'next/image';
import type { Resume } from '@/src/types/resume';
import { formatDuration, formatTotalExperience } from '@/lib/experience-utils';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

function getMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) return `${API_URL}${trimmed}`;
  return trimmed;
}

interface ResumeViewProps {
  resume: Resume;
  isOwner?: boolean;
}

export function ResumeView({ resume, isOwner = false }: ResumeViewProps) {
  const t = useTranslations('resume');
  const tProfile = useTranslations('profile');
  const tCandidates = useTranslations('candidates');
  const locale = useLocale();
  const [showConversions, setShowConversions] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(locale);
  };

  const calculateAge = (birthDateString?: string): number | null => {
    if (!birthDateString) return null;
    const birthDate = new Date(birthDateString);
    if (Number.isNaN(birthDate.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : null;
  };

  const formatSalary = () => {
    if (resume.convertedSalary && resume.convertedCurrency) {
      const currencyData = resume.currencyConversions?.find(
        (c) => c.currency === resume.convertedCurrency,
      );
      const symbol = currencyData?.symbol || resume.convertedCurrency;
      return `${resume.convertedSalary.toLocaleString(locale)} ${symbol}`;
    }

    if (resume.salary && resume.currency) {
      return `${resume.salary.toLocaleString(locale)} ${resume.currency}`;
    }

    return null;
  };

  const formatLocation = () => {
    if (!resume.country) return null;
    const countryName =
      resume.country.translations?.find((tr) => tr.locale === locale)?.name ||
      resume.country.name ||
      resume.country.code;
    const cityName = resume.city
      ? resume.city.translations?.find((tr) => tr.locale === locale)?.name ||
        resume.city.name ||
        resume.city.code
      : null;
    return cityName ? `${countryName} / ${cityName}` : countryName;
  };

  const fullName = resume.user?.candidateProfile
    ? [
        resume.user.candidateProfile.lastName,
        resume.user.candidateProfile.firstName,
        resume.user.candidateProfile.middleName,
      ]
        .filter(Boolean)
        .join(' ') ||
      resume.user.email ||
      tCandidates('anonymousCandidate')
    : resume.user?.email || tCandidates('anonymousCandidate');

  const coverUrl = getMediaUrl(resume.user?.candidateProfile?.coverPhoto);
  const profilePhotoUrl = getMediaUrl(resume.user?.candidateProfile?.photo);
  const birthDate = resume.user?.candidateProfile?.birthDate;
  const age = calculateAge(birthDate);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header Card */}
        <div className="relative mb-6 overflow-hidden rounded-lg bg-white shadow-sm dark:bg-zinc-900">
          <div className="relative h-48 w-full overflow-hidden sm:h-64">
            {coverUrl ? (
              <Image src={coverUrl} alt="Cover" fill unoptimized className="object-cover" />
            ) : (
              <div className="h-full bg-gradient-to-r from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-700" />
            )}
          </div>

          <div className="relative bg-white px-6 pb-6 dark:bg-zinc-900">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
              <div className="relative z-20 -mt-16 mb-4 sm:mb-0">
                <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-white bg-zinc-200 shadow-lg dark:border-zinc-900 dark:bg-zinc-800">
                  {profilePhotoUrl ? (
                    <Image
                      src={profilePhotoUrl}
                      alt={fullName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl font-semibold text-zinc-500 dark:text-zinc-400">
                      {fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              {isOwner && (
                <Link
                  href={`/resumes/${resume.id}/edit`}
                  className="flex h-10 w-fit items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
                >
                  <Pencil className="h-4 w-4" />
                  {t('edit')}
                </Link>
              )}
            </div>

            <div className="mt-4">
              <h1 className="text-2xl font-bold text-black dark:text-zinc-50 sm:text-3xl">
                {fullName}
              </h1>
              {resume.specialization && (
                <p className="mt-1 text-zinc-600 dark:text-zinc-400">{resume.specialization}</p>
              )}
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{resume.title}</p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  resume.status === 'ACTIVE'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    : resume.status === 'HIDDEN'
                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                      : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {t(`status.${resume.status.toLowerCase()}`)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {resume.summary && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('summary')}
                </h2>
                <p className="whitespace-pre-line text-zinc-700 dark:text-zinc-300">
                  {resume.summary}
                </p>
              </div>
            )}

            {resume.experiences.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-black dark:text-zinc-50">
                  <Briefcase className="h-5 w-5" />
                  {t('experience.title')}
                </h2>
                <div className="space-y-6">
                  {resume.experiences.map((exp) => {
                    const duration = formatDuration(exp.startDate, exp.endDate, t);
                    return (
                      <div
                        key={exp.id}
                        className="border-l-2 border-zinc-200 pl-4 dark:border-zinc-700"
                      >
                        <h3 className="font-semibold text-black dark:text-zinc-50">
                          {exp.position}
                        </h3>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{exp.company}</p>
                        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
                          {formatDate(exp.startDate)} -{' '}
                          {exp.endDate ? formatDate(exp.endDate) : t('present')}
                          {duration && <span className="ml-2">({duration})</span>}
                        </p>
                        {exp.description && (
                          <p className="mt-2 whitespace-pre-line text-zinc-700 dark:text-zinc-300">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {resume.educations.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-black dark:text-zinc-50">
                  <GraduationCap className="h-5 w-5" />
                  {t('education.title')}
                </h2>
                <div className="space-y-6">
                  {resume.educations.map((edu) => (
                    <div
                      key={edu.id}
                      className="border-l-2 border-zinc-200 pl-4 dark:border-zinc-700"
                    >
                      <h3 className="font-semibold text-black dark:text-zinc-50">{edu.degree}</h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">{edu.institution}</p>
                      {edu.field && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{edu.field}</p>
                      )}
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
                        {formatDate(edu.startDate)} -{' '}
                        {edu.endDate ? formatDate(edu.endDate) : t('present')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.skills.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('skills.title')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((item) => (
                    <div
                      key={item.skillId}
                      className="rounded-md bg-zinc-100 px-3 py-1 text-sm text-black dark:bg-zinc-800 dark:text-zinc-50"
                    >
                      {item.skill?.name || item.skillId}
                      <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                        ({t(`skillLevel.${item.level.toLowerCase()}`)})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
                {t('details')}
              </h3>
              <div className="space-y-3 text-sm">
                {resume.experiences.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-zinc-500 dark:text-zinc-400">
                        {t('experience.totalExperience')}
                      </p>
                      <p className="text-black dark:text-zinc-50">
                        {formatTotalExperience(resume.experiences, t)}
                      </p>
                    </div>
                  </div>
                )}

                {birthDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-zinc-500 dark:text-zinc-400">{tProfile('birthDate')}</p>
                      <p className="text-black dark:text-zinc-50">
                        {formatDate(birthDate)}
                        {age !== null && ` (${age} ${t('years')})`}
                      </p>
                    </div>
                  </div>
                )}

                {formatSalary() && (
                  <div className="flex items-start gap-3">
                    <DollarSign className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-zinc-500 dark:text-zinc-400">{t('salary')}</p>
                      <p className="font-medium text-black dark:text-zinc-50">{formatSalary()}</p>
                      {resume.currencyConversions && resume.currencyConversions.length > 0 && (
                        <div className="mt-1.5">
                          <button
                            type="button"
                            onClick={() => setShowConversions((prev) => !prev)}
                            aria-expanded={showConversions}
                            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-200"
                          >
                            <span>{t('salaryInAllCurrencies')}</span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform ${showConversions ? 'rotate-180' : ''}`}
                            />
                          </button>
                          {showConversions && (
                            <div className="mt-2 space-y-1 rounded-md border border-zinc-200 bg-zinc-50 p-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-800">
                              {resume.currencyConversions.map((conv) => (
                                <div key={conv.currency} className="flex justify-between gap-2">
                                  <span className="text-zinc-600 dark:text-zinc-400">
                                    {conv.name}:
                                  </span>
                                  <span className="font-medium text-black dark:text-zinc-50">
                                    {conv.amount.toLocaleString(locale)} {conv.symbol}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {formatLocation() && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-zinc-500 dark:text-zinc-400">{t('location')}</p>
                      <p className="text-black dark:text-zinc-50">{formatLocation()}</p>
                    </div>
                  </div>
                )}

                {resume.employmentTypes && resume.employmentTypes.length > 0 && (
                  <div>
                    <p className="text-zinc-500 dark:text-zinc-400">
                      {t('form.employmentTypeLabel')}
                    </p>
                    <p className="text-black dark:text-zinc-50">
                      {resume.employmentTypes
                        .map((type) => t(`employmentType.${type.toLowerCase()}`))
                        .join(', ')}
                    </p>
                  </div>
                )}

                {resume.schedules && resume.schedules.length > 0 && (
                  <div>
                    <p className="text-zinc-500 dark:text-zinc-400">{t('form.scheduleLabel')}</p>
                    <p className="text-black dark:text-zinc-50">
                      {resume.schedules
                        .map((sched) => t(`schedule.${sched.toLowerCase()}`))
                        .join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {resume.languages.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-black dark:text-zinc-50">
                  <Languages className="h-5 w-5" />
                  {t('languages.title')}
                </h3>
                <div className="space-y-2">
                  {resume.languages.map((lang) => (
                    <div key={lang.id} className="flex justify-between text-sm">
                      <span className="text-black dark:text-zinc-50">{lang.language}</span>
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {t(`languageLevel.${lang.level.toLowerCase()}`)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
                {t('metadata')}
              </h3>
              <div className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                <div>
                  {t('created')}: {formatDate(resume.createdAt)}
                </div>
                <div>
                  {t('updated')}: {formatDate(resume.updatedAt)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
