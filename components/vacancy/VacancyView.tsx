'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  MapPin,
  DollarSign,
  Briefcase,
  Globe,
  Mail,
  Phone,
  Eye,
  Users,
  Award,
  Calendar,
  Pencil,
} from 'lucide-react';
import type { Vacancy } from '@/src/types/vacancy';
import { ApplicationForm } from './ApplicationForm';
import { safeExternalUrl } from '@/src/lib/url-safety';

interface VacancyViewProps {
  vacancy: Vacancy;
  isOwner?: boolean;
  canApply?: boolean;
}

export function VacancyView({
  vacancy,
  isOwner = false,
  canApply = false,
}: VacancyViewProps) {
  const t = useTranslations('vacancy');
  const tResume = useTranslations('resume');
  const locale = useLocale();

  const formatSalary = () => {
    if (vacancy.convertedSalaryFrom && vacancy.convertedCurrency) {
      const symbol =
        vacancy.currencyConversions?.find((c) => c.currency === vacancy.convertedCurrency)
          ?.symbol || vacancy.convertedCurrency;
      if (vacancy.convertedSalaryTo) {
        return `${vacancy.convertedSalaryFrom.toLocaleString(locale)} - ${vacancy.convertedSalaryTo.toLocaleString(locale)} ${symbol}`;
      }
      return `${t('fromSalary')} ${vacancy.convertedSalaryFrom.toLocaleString(locale)} ${symbol}`;
    }
    if (vacancy.salaryFrom && vacancy.currency) {
      if (vacancy.salaryTo) {
        return `${vacancy.salaryFrom.toLocaleString(locale)} - ${vacancy.salaryTo.toLocaleString(locale)} ${vacancy.currency}`;
      }
      return `${t('fromSalary')} ${vacancy.salaryFrom.toLocaleString(locale)} ${vacancy.currency}`;
    }
    return null;
  };

  const formatLocation = () => {
    if (!vacancy.country) return null;
    const countryName =
      vacancy.country.translations?.find((tr) => tr.locale === locale)?.name ||
      vacancy.country.name ||
      vacancy.country.code;
    const cityName = vacancy.city
      ? vacancy.city.translations?.find((tr) => tr.locale === locale)?.name ||
        vacancy.city.name ||
        vacancy.city.code
      : null;
    return cityName ? `${countryName} / ${cityName}` : countryName;
  };

  const companyName =
    vacancy.employer?.translations?.find((tr) => tr.locale === locale)?.companyName ||
    vacancy.employer?.companyName ||
    '';

  const safeWebsite = safeExternalUrl(vacancy.employer?.website);
  const locationText = formatLocation();
  const salaryText = formatSalary();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={isOwner ? '/my-vacancies' : '/vacancies'}
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← {isOwner ? t('backToMyVacancies') : t('backToList')}
          </Link>

          {isOwner && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/vacancies/${vacancy.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-black hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
              >
                <Pencil className="h-4 w-4" />
                {t('editVacancy')}
              </Link>
              <Link
                href={`/vacancies/${vacancy.id}/applications`}
                className="inline-flex items-center gap-1.5 rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                <Users className="h-4 w-4" />
                {t('viewApplications')}
              </Link>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h1 className="text-2xl font-bold text-black dark:text-zinc-50 sm:text-3xl">
                {vacancy.title}
              </h1>
              {companyName && (
                <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">{companyName}</p>
              )}
              {vacancy.specialization && (
                <p className="mt-1 text-zinc-500 dark:text-zinc-500">{vacancy.specialization}</p>
              )}

              <div className="mt-6 flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                {locationText && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 shrink-0" />
                    <span>{locationText}</span>
                  </div>
                )}
                {salaryText && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 shrink-0" />
                    <span>{salaryText}</span>
                  </div>
                )}
                {vacancy.employmentTypes.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 shrink-0" />
                    <span>
                      {vacancy.employmentTypes
                        .map((type) => tResume(`employmentType.${type.toLowerCase()}`))
                        .join(', ')}
                    </span>
                  </div>
                )}
                {vacancy.workExperience && (
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 shrink-0" />
                    <span>
                      {t(`workExperienceOptions.${vacancy.workExperience.toLowerCase()}`)}
                    </span>
                  </div>
                )}
                {vacancy.paymentPeriod && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 shrink-0" />
                    <span>
                      {t(`paymentPeriodOptions.${vacancy.paymentPeriod.toLowerCase()}`)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {vacancy.description && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('description')}
                </h2>
                <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                  {vacancy.description}
                </p>
              </div>
            )}

            {vacancy.responsibilities && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('responsibilities')}
                </h2>
                <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                  {vacancy.responsibilities}
                </p>
              </div>
            )}

            {vacancy.requirements && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('requirements')}
                </h2>
                <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                  {vacancy.requirements}
                </p>
              </div>
            )}

            {vacancy.skills && vacancy.skills.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('skills')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {vacancy.skills.map((skill) => (
                    <span
                      key={skill.skillId}
                      className={`rounded-md px-3 py-1 text-sm ${
                        skill.requirement === 'REQUIRED'
                          ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {skill.skill.translations?.find((tr) => tr.locale === locale)?.name ||
                        skill.skill.name}{' '}
                      ({tResume(`skillLevel.${skill.level.toLowerCase()}`)})
                      {skill.requirement === 'REQUIRED' && ' *'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {canApply && !isOwner && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <ApplicationForm vacancyId={vacancy.id} />
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
                {t('statistics')}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-zinc-500" />
                    <span className="text-zinc-600 dark:text-zinc-400">{t('views')}</span>
                  </div>
                  <span className="font-medium text-black dark:text-zinc-50">
                    {vacancy.viewsCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-zinc-500" />
                    <span className="text-zinc-600 dark:text-zinc-400">{t('responses')}</span>
                  </div>
                  <span className="font-medium text-black dark:text-zinc-50">
                    {vacancy.responsesCount}
                  </span>
                </div>
              </div>
            </div>

            {vacancy.employer && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
                  {t('employer')}
                </h3>
                <div className="space-y-3 text-sm">
                  {companyName && (
                    <p className="font-medium text-black dark:text-zinc-50">{companyName}</p>
                  )}
                  {safeWebsite && (
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 shrink-0 text-zinc-500" />
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {safeWebsite}
                      </a>
                    </div>
                  )}
                  {vacancy.employer.user?.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 shrink-0 text-zinc-500" />
                      <span className="break-all text-zinc-600 dark:text-zinc-400">
                        {vacancy.employer.user.email}
                      </span>
                    </div>
                  )}
                  {vacancy.employer.user?.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-zinc-500" />
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {vacancy.employer.user.phone}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
