'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { MapPin, DollarSign, Briefcase, Eye, Users, Award, Calendar } from 'lucide-react';
import type { Vacancy } from '@/src/types/vacancy';

interface VacancyCardProps {
  vacancy: Vacancy;
}

export function VacancyCard({ vacancy }: VacancyCardProps) {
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

  const locationText = formatLocation();
  const salaryText = formatSalary();

  return (
    <Link
      href={`/vacancies/${vacancy.id}`}
      className="block rounded-lg border border-zinc-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold text-black dark:text-zinc-50">{vacancy.title}</h3>
          {companyName && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{companyName}</p>
          )}
          {vacancy.specialization && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
              {vacancy.specialization}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            {locationText && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{locationText}</span>
              </div>
            )}
            {salaryText && (
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4 shrink-0" />
                <span>{salaryText}</span>
              </div>
            )}
            {vacancy.employmentTypes.length > 0 && (
              <div className="flex items-center gap-1">
                <Briefcase className="h-4 w-4 shrink-0" />
                <span>
                  {vacancy.employmentTypes
                    .map((type) => tResume(`employmentType.${type.toLowerCase()}`))
                    .join(', ')}
                </span>
              </div>
            )}
            {vacancy.workExperience && (
              <div className="flex items-center gap-1">
                <Award className="h-4 w-4 shrink-0" />
                <span>{t(`workExperienceOptions.${vacancy.workExperience.toLowerCase()}`)}</span>
              </div>
            )}
            {vacancy.paymentPeriod && (
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>{t(`paymentPeriodOptions.${vacancy.paymentPeriod.toLowerCase()}`)}</span>
              </div>
            )}
          </div>

          {vacancy.skills && vacancy.skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {vacancy.skills.slice(0, 5).map((skill) => (
                <span
                  key={skill.skillId}
                  className="rounded-md bg-zinc-100 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  {skill.skill.translations?.find((tr) => tr.locale === locale)?.name ||
                    skill.skill.translations?.[0]?.name ||
                    skill.skill.name}
                </span>
              ))}
              {vacancy.skills.length > 5 && (
                <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  +{vacancy.skills.length - 5}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{vacancy.viewsCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{vacancy.responsesCount}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
