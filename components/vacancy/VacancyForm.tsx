'use client';

import { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { SkillsSelector } from '../resume/SkillsSelector';
import { LocationPickerModal, type LocationSelection } from '../profile/LocationPickerModal';
import { currenciesApi } from '@/src/lib/currencies-api';
import { locationsApi } from '@/src/lib/locations-api';
import { useQuery } from '@tanstack/react-query';
import type { CreateVacancyDto, VacancySkillDto, Skill } from '@/src/types/vacancy';
import type { ResumeSkillDto } from '@/src/types/resume';
import {
  VacancyStatus,
  EmploymentType,
  Schedule,
  Currency,
  WorkExperience,
  PaymentPeriod,
} from '@/src/types/vacancy';
import {
  FileText,
  Briefcase,
  DollarSign,
  MapPin,
  Calendar,
  Clock,
  Award,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';

interface SectionHeaderProps {
  icon: typeof FileText;
  title: string;
  stepLabel?: string;
}

function SectionHeader({ icon: Icon, title, stepLabel }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-700">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
        <Icon className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-black dark:text-zinc-50">{title}</h3>
        {stepLabel && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{stepLabel}</p>
        )}
      </div>
    </div>
  );
}

interface VacancyFormProps {
  initialData?: Partial<CreateVacancyDto>;
  onSubmit: (data: CreateVacancyDto) => Promise<void>;
  isLoading?: boolean;
  initialSkills?: Skill[];
}

export function VacancyForm({
  initialData,
  onSubmit,
  isLoading = false,
  initialSkills,
}: VacancyFormProps) {
  const t = useTranslations('vacancy');
  const tResume = useTranslations('resume');
  const locale = useLocale();
  const { user } = useAuth();

  const [formData, setFormData] = useState<CreateVacancyDto>({
    title: initialData?.title || '',
    specialization: initialData?.specialization || '',
    description: initialData?.description || '',
    responsibilities: initialData?.responsibilities || '',
    requirements: initialData?.requirements || '',
    salaryFrom: initialData?.salaryFrom,
    salaryTo: initialData?.salaryTo,
    currency: initialData?.currency,
    countryCode: initialData?.countryCode,
    cityCode: initialData?.cityCode,
    employmentTypes: initialData?.employmentTypes || [],
    schedules: initialData?.schedules || [],
    workExperience: initialData?.workExperience,
    paymentPeriod: initialData?.paymentPeriod,
    status: initialData?.status || VacancyStatus.PUBLISHED,
    skills: initialData?.skills || [],
  });

  const [currencyTouched, setCurrencyTouched] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<LocationSelection | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { data: currencies = [], isLoading: isLoadingCurrencies } = useQuery({
    queryKey: ['currencies', locale],
    queryFn: () => currenciesApi.getCurrencies(locale),
  });

  const { data: countriesWithCities } = useQuery({
    queryKey: ['locations', locale],
    queryFn: () => locationsApi.getCountriesWithCities(locale),
    enabled: Boolean(formData.countryCode),
  });

  const resolvedLocation = useMemo(() => {
    if (selectedLocation) {
      return `${selectedLocation.country.name}${selectedLocation.city ? ` / ${selectedLocation.city.name}` : ''}`;
    }
    if (!formData.countryCode) return null;
    const country = countriesWithCities?.find((c) => c.code === formData.countryCode);
    const city = country?.cities.find((c) => c.code === formData.cityCode);
    const countryName = country?.name || formData.countryCode;
    const cityName = city?.name || formData.cityCode;
    return cityName ? `${countryName} / ${cityName}` : countryName;
  }, [selectedLocation, formData.countryCode, formData.cityCode, countriesWithCities]);

  const effectiveCurrency = useMemo<Currency | undefined>(() => {
    if (currencyTouched) {
      return formData.currency;
    }
    if (formData.currency) {
      return formData.currency;
    }
    const candidate = user?.currency;
    if (candidate && currencies.some((c) => c.code === candidate)) {
      return candidate;
    }
    return undefined;
  }, [currencyTouched, formData.currency, user?.currency, currencies]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (
      formData.salaryFrom !== undefined &&
      formData.salaryTo !== undefined &&
      formData.salaryTo < formData.salaryFrom
    ) {
      setValidationError(t('invalidSalaryRange'));
      return;
    }

    const payload: CreateVacancyDto = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      specialization: formData.specialization?.trim() || undefined,
      responsibilities: formData.responsibilities?.trim() || undefined,
      requirements: formData.requirements?.trim() || undefined,
      currency: effectiveCurrency || undefined,
    };

    await onSubmit(payload);
  };

  const handleSkillsChange = (skills: (ResumeSkillDto | VacancySkillDto)[]) => {
    setFormData((prev) => ({ ...prev, skills: skills as VacancySkillDto[] }));
  };

  const handleLocationSelect = (location: LocationSelection) => {
    setSelectedLocation(location);
    setFormData((prev) => ({
      ...prev,
      countryCode: location.country.code,
      cityCode: location.city?.code,
    }));
    setIsLocationModalOpen(false);
  };

  const handleClearLocation = () => {
    setSelectedLocation(null);
    setFormData((prev) => ({
      ...prev,
      countryCode: undefined,
      cityCode: undefined,
    }));
  };

  const toggleEmploymentType = (type: EmploymentType) => {
    setFormData((prev) => {
      const current = prev.employmentTypes || [];
      const updated = current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type];
      return { ...prev, employmentTypes: updated };
    });
  };

  const toggleSchedule = (schedule: Schedule) => {
    setFormData((prev) => {
      const current = prev.schedules || [];
      const updated = current.includes(schedule)
        ? current.filter((item) => item !== schedule)
        : [...current, schedule];
      return { ...prev, schedules: updated };
    });
  };

  const nonPublishedFallback =
    initialData?.status && initialData.status !== VacancyStatus.PUBLISHED
      ? initialData.status
      : VacancyStatus.DRAFT;

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-8">
        {validationError && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
          >
            {validationError}
          </div>
        )}

        {/* Section 1: Basic Info */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <SectionHeader
            icon={FileText}
            title={t('form.sections.basicInfo')}
            stepLabel={t('form.step_1')}
          />

          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('title')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={t('form.hints.title')}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                required
              />
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.title')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('specialization')}
              </label>
              <input
                type="text"
                value={formData.specialization || ''}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                placeholder={t('form.hints.specialization')}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
              />
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.specialization')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('description')} <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                placeholder={t('form.hints.description')}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                required
              />
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.description')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('responsibilities')}
              </label>
              <textarea
                value={formData.responsibilities || ''}
                onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                rows={4}
                placeholder={t('form.hints.responsibilities')}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
              />
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.responsibilities')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('requirements')}
              </label>
              <textarea
                value={formData.requirements || ''}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                rows={4}
                placeholder={t('form.hints.requirements')}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
              />
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.requirements')}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Salary & Conditions */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <SectionHeader
            icon={DollarSign}
            title={t('form.sections.salaryAndConditions')}
            stepLabel={t('form.step_2')}
          />

          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('location')}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(true)}
                  className="flex flex-1 items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-left text-sm text-black hover:bg-zinc-50 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-zinc-500" />
                  <span className="flex-1">{resolvedLocation || t('selectLocation')}</span>
                </button>
                {resolvedLocation && (
                  <button
                    type="button"
                    onClick={handleClearLocation}
                    aria-label="Clear location"
                    className="rounded-md border border-zinc-300 p-2.5 text-zinc-500 hover:text-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.location')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('currency')}
              </label>
              <select
                value={effectiveCurrency || ''}
                disabled={isLoadingCurrencies}
                onChange={(e) => {
                  setCurrencyTouched(true);
                  setFormData({
                    ...formData,
                    currency: e.target.value ? (e.target.value as Currency) : undefined,
                  });
                }}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
              >
                <option value="">{t('selectCurrency')}</option>
                {currencies.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.symbol} - {curr.name}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.currency')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                {t('salaryLabel')}
              </label>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="mb-1 block text-xs text-zinc-600 dark:text-zinc-400">
                    {t('salaryFrom')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.salaryFrom ?? ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        salaryFrom: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="0"
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                  />
                </div>
                <span className="mt-6 text-zinc-400">—</span>
                <div className="flex-1">
                  <label className="mb-1 block text-xs text-zinc-600 dark:text-zinc-400">
                    {t('salaryTo')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.salaryTo ?? ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        salaryTo: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="0"
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-zinc-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                  />
                </div>
              </div>
              {formData.salaryFrom && !formData.salaryTo && (
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t('form.hints.salaryTo')}
                </p>
              )}
              {!formData.salaryFrom && !formData.salaryTo && (
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t('form.hints.salaryOptional')}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                  {t('workExperience')}
                </label>
                <select
                  value={formData.workExperience || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      workExperience: e.target.value
                        ? (e.target.value as WorkExperience)
                        : undefined,
                    })
                  }
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                >
                  <option value="">{t('selectWorkExperience')}</option>
                  {Object.values(WorkExperience).map((exp) => (
                    <option key={exp} value={exp}>
                      {t(`workExperienceOptions.${exp.toLowerCase()}`)}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t('form.hints.workExperience')}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-black dark:text-zinc-50">
                  {t('paymentPeriod')}
                </label>
                <select
                  value={formData.paymentPeriod || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      paymentPeriod: e.target.value
                        ? (e.target.value as PaymentPeriod)
                        : undefined,
                    })
                  }
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                >
                  <option value="">{t('selectPaymentPeriod')}</option>
                  {Object.values(PaymentPeriod).map((period) => (
                    <option key={period} value={period}>
                      {t(`paymentPeriodOptions.${period.toLowerCase()}`)}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t('form.hints.paymentPeriod')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Schedule and Format */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <SectionHeader
            icon={Calendar}
            title={t('form.sections.scheduleAndFormat')}
            stepLabel={t('form.step_3')}
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-black dark:text-zinc-50">
                {t('employmentTypes')}
              </label>
              <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.employmentTypes')}
              </p>
              <div className="space-y-2">
                {Object.values(EmploymentType).map((type) => {
                  const isSelected = formData.employmentTypes?.includes(type) || false;
                  return (
                    <label
                      key={type}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-all ${
                        isSelected
                          ? 'border-black bg-zinc-100 dark:border-zinc-50 dark:bg-zinc-800'
                          : 'border-zinc-300 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleEmploymentType(type)}
                        className="sr-only"
                      />
                      <div className="flex items-center">
                        {isSelected ? (
                          <CheckCircle2 className="h-5 w-5 text-black dark:text-zinc-50" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-zinc-300 dark:border-zinc-600" />
                        )}
                      </div>
                      <span
                        className={`text-sm font-medium ${
                          isSelected
                            ? 'text-black dark:text-zinc-50'
                            : 'text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {tResume(`employmentType.${type.toLowerCase()}`)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-black dark:text-zinc-50">
                {t('schedules')}
              </label>
              <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
                {t('form.hints.schedules')}
              </p>
              <div className="space-y-2">
                {Object.values(Schedule).map((sched) => {
                  const isSelected = formData.schedules?.includes(sched) || false;
                  return (
                    <label
                      key={sched}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-all ${
                        isSelected
                          ? 'border-black bg-zinc-100 dark:border-zinc-50 dark:bg-zinc-800'
                          : 'border-zinc-300 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSchedule(sched)}
                        className="sr-only"
                      />
                      <div className="flex items-center">
                        {isSelected ? (
                          <CheckCircle2 className="h-5 w-5 text-black dark:text-zinc-50" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-zinc-300 dark:border-zinc-600" />
                        )}
                      </div>
                      <span
                        className={`text-sm font-medium ${
                          isSelected
                            ? 'text-black dark:text-zinc-50'
                            : 'text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {tResume(`schedule.${sched.toLowerCase()}`)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Skills */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <SectionHeader
            icon={Award}
            title={t('form.sections.skills')}
            stepLabel={t('form.step_4')}
          />

          <div className="space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{t('form.hints.skills')}</p>
            <SkillsSelector
              value={formData.skills || []}
              onChange={handleSkillsChange}
              initialSkills={initialSkills}
              showRequirement={true}
            />
          </div>
        </div>

        {/* Section 5: Publication */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <SectionHeader
            icon={formData.status === VacancyStatus.PUBLISHED ? Eye : EyeOff}
            title={t('form.sections.publication')}
            stepLabel={t('form.step_5')}
          />

          <div className="space-y-3">
            <label
              className={`flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all ${
                formData.status === VacancyStatus.PUBLISHED
                  ? 'border-black bg-zinc-50 dark:border-zinc-50 dark:bg-zinc-800'
                  : 'border-zinc-300 bg-white hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-600'
              }`}
            >
              <input
                type="radio"
                name="visibility"
                checked={formData.status === VacancyStatus.PUBLISHED}
                onChange={() =>
                  setFormData({
                    ...formData,
                    status: VacancyStatus.PUBLISHED,
                  })
                }
                className="mt-0.5 h-5 w-5 border-zinc-300 text-black focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-50"
              />
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <Eye className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                  <div className="text-base font-semibold text-black dark:text-zinc-50">
                    {t('form.visibilityVisible')}
                  </div>
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">
                  {t('form.visibilityVisibleHint')}
                </div>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all ${
                formData.status !== VacancyStatus.PUBLISHED
                  ? 'border-black bg-zinc-50 dark:border-zinc-50 dark:bg-zinc-800'
                  : 'border-zinc-300 bg-white hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-600'
              }`}
            >
              <input
                type="radio"
                name="visibility"
                checked={formData.status !== VacancyStatus.PUBLISHED}
                onChange={() =>
                  setFormData({
                    ...formData,
                    status: nonPublishedFallback,
                  })
                }
                className="mt-0.5 h-5 w-5 border-zinc-300 text-black focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-50"
              />
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <EyeOff className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                  <div className="text-base font-semibold text-black dark:text-zinc-50">
                    {t('form.visibilityHidden')}
                  </div>
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">
                  {t('form.visibilityHiddenHint')}
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="sticky bottom-0 rounded-lg border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-6 py-3 text-base font-semibold text-white transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
          >
            {isLoading ? (
              <>
                <Clock className="h-5 w-5 animate-spin" />
                {t('form.savingButton')}
              </>
            ) : formData.status === VacancyStatus.PUBLISHED ? (
              <>
                <Eye className="h-5 w-5" />
                {t('form.publishButton')}
              </>
            ) : (
              <>
                <Briefcase className="h-5 w-5" />
                {t('form.saveButton')}
              </>
            )}
          </button>
        </div>
      </form>

      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelect={handleLocationSelect}
        selectedCountry={formData.countryCode}
        selectedCity={formData.cityCode}
      />
    </div>
  );
}
