'use client';

import { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import { locationsApi } from '@/src/lib/locations-api';
import { VacancyCard } from './VacancyCard';
import type { PaginatedResponse } from '@/src/types/common';
import {
  EmploymentType,
  Schedule,
  WorkExperience,
  type Vacancy,
  type VacancyFilters,
} from '@/src/types/vacancy';

interface VacancyCatalogProps {
  initialData: PaginatedResponse<Vacancy>;
}

const PAGE_LIMIT = 12;

export function VacancyCatalog({ initialData }: VacancyCatalogProps) {
  const t = useTranslations('vacancy');
  const tResume = useTranslations('resume');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [searchInput, setSearchInput] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType | ''>('');
  const [workSchedule, setWorkSchedule] = useState<Schedule | ''>('');
  const [workExperience, setWorkExperience] = useState<WorkExperience | ''>('');
  const [salaryFrom, setSalaryFrom] = useState('');
  const [salaryTo, setSalaryTo] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState<VacancyFilters>({
    page: initialData.page || 1,
    limit: PAGE_LIMIT,
  });

  const isDefaultQuery = useMemo(() => {
    return (
      (appliedFilters.page ?? 1) === 1 &&
      !appliedFilters.search &&
      !appliedFilters.countryCode &&
      !appliedFilters.employmentType &&
      !appliedFilters.workSchedule &&
      !appliedFilters.workExperience &&
      appliedFilters.salaryFrom === undefined &&
      appliedFilters.salaryTo === undefined
    );
  }, [appliedFilters]);

  const { data: countries = [] } = useQuery({
    queryKey: ['countries', locale],
    queryFn: () => locationsApi.getCountries(locale),
  });

  const { data = initialData, isFetching } = useQuery({
    queryKey: ['public-vacancies', locale, appliedFilters],
    queryFn: () => vacanciesApi.getPublicVacancies(locale, appliedFilters),
    initialData: isDefaultQuery ? initialData : undefined,
    placeholderData: (prev) => prev,
  });

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedFilters({
      page: 1,
      limit: PAGE_LIMIT,
      search: searchInput.trim() || undefined,
      countryCode: countryCode || undefined,
      employmentType: employmentType || undefined,
      workSchedule: workSchedule || undefined,
      workExperience: workExperience || undefined,
      salaryFrom: salaryFrom ? Number(salaryFrom) : undefined,
      salaryTo: salaryTo ? Number(salaryTo) : undefined,
    });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setCountryCode('');
    setEmploymentType('');
    setWorkSchedule('');
    setWorkExperience('');
    setSalaryFrom('');
    setSalaryTo('');
    setAppliedFilters({ page: 1, limit: PAGE_LIMIT });
  };

  const goToPage = (nextPage: number) => {
    setAppliedFilters((prev) => ({ ...prev, page: nextPage }));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const vacancies = data.items;

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <form
        onSubmit={handleApplyFilters}
        className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('filters.searchPlaceholder')}
              aria-label={t('filters.searchPlaceholder')}
              className="w-full rounded-md border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{t('filters.toggleFilters')}</span>
            </button>
            <button
              type="submit"
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
            >
              {t('filters.applyFilters')}
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label={t('filters.resetFilters')}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">{t('filters.resetFilters')}</span>
            </button>
          </div>
        </div>

        {showAdvanced && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-3">
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              aria-label={t('filters.allCountries')}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">{t('filters.allCountries')}</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>

            <select
              value={employmentType}
              onChange={(e) => setEmploymentType((e.target.value as EmploymentType) || '')}
              aria-label={t('filters.allTypes')}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">{t('filters.allTypes')}</option>
              {Object.values(EmploymentType).map((type) => (
                <option key={type} value={type}>
                  {tResume(`employmentType.${type.toLowerCase()}`)}
                </option>
              ))}
            </select>

            <select
              value={workSchedule}
              onChange={(e) => setWorkSchedule((e.target.value as Schedule) || '')}
              aria-label={t('filters.allSchedules')}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">{t('filters.allSchedules')}</option>
              {Object.values(Schedule).map((sched) => (
                <option key={sched} value={sched}>
                  {tResume(`schedule.${sched.toLowerCase()}`)}
                </option>
              ))}
            </select>

            <select
              value={workExperience}
              onChange={(e) => setWorkExperience((e.target.value as WorkExperience) || '')}
              aria-label={t('filters.allExperience')}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">{t('filters.allExperience')}</option>
              {Object.values(WorkExperience).map((exp) => (
                <option key={exp} value={exp}>
                  {t(`workExperienceOptions.${exp.toLowerCase()}`)}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              value={salaryFrom}
              onChange={(e) => setSalaryFrom(e.target.value)}
              placeholder={t('filters.salaryFrom')}
              aria-label={t('filters.salaryFrom')}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />

            <input
              type="number"
              min="0"
              value={salaryTo}
              onChange={(e) => setSalaryTo(e.target.value)}
              placeholder={t('filters.salaryTo')}
              aria-label={t('filters.salaryTo')}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
          </div>
        )}
      </form>

      {/* Result Count */}
      <div className="flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400">
        <span>
          {t('filters.showingResults', { count: vacancies.length, total: data.total })}
        </span>
        {isFetching && <span>{tCommon('loading')}</span>}
      </div>

      {/* Vacancy Grid */}
      {vacancies.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow-sm dark:bg-zinc-900">
          <p className="text-zinc-600 dark:text-zinc-400">{t('noVacancies')}</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vacancies.map((vacancy) => (
            <VacancyCard key={vacancy.id} vacancy={vacancy} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            type="button"
            disabled={data.page <= 1}
            onClick={() => goToPage(data.page - 1)}
            className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            {tCommon('previous')}
          </button>
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {tCommon('pageOf', { page: data.page, totalPages: data.totalPages })}
          </span>
          <button
            type="button"
            disabled={data.page >= data.totalPages}
            onClick={() => goToPage(data.page + 1)}
            className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
          >
            {tCommon('next')}
          </button>
        </div>
      )}
    </div>
  );
}
