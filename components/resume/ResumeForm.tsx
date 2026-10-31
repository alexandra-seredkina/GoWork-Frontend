'use client';

import { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { Plus, MapPin, X } from 'lucide-react';
import { SkillsSelector } from './SkillsSelector';
import { ExperienceBlockForm } from './ExperienceBlockForm';
import { EducationBlockForm } from './EducationBlockForm';
import { LocationPickerModal, type LocationSelection } from '../profile/LocationPickerModal';
import { currenciesApi } from '@/src/lib/currencies-api';
import { locationsApi } from '@/src/lib/locations-api';
import type {
  CreateResumeDto,
  ResumeExperienceDto,
  ResumeEducationDto,
  ResumeLanguageDto,
  Skill,
} from '@/src/types/resume';
import {
  ResumeStatus,
  ResumeVisibility,
  EmploymentType,
  Schedule,
  Currency,
  LanguageLevel,
} from '@/src/types/resume';

interface ResumeFormProps {
  initialData?: Partial<CreateResumeDto>;
  onSubmit: (data: CreateResumeDto) => Promise<void>;
  isLoading?: boolean;
  initialSkills?: Skill[];
}

export function ResumeForm({
  initialData,
  onSubmit,
  isLoading = false,
  initialSkills,
}: ResumeFormProps) {
  const t = useTranslations('resume');
  const locale = useLocale();

  const [formData, setFormData] = useState<CreateResumeDto>({
    title: initialData?.title || '',
    specialization: initialData?.specialization || '',
    salary: initialData?.salary,
    currency: initialData?.currency,
    countryCode: initialData?.countryCode,
    cityCode: initialData?.cityCode,
    employmentTypes: initialData?.employmentTypes || [],
    schedules: initialData?.schedules || [],
    summary: initialData?.summary || '',
    status: initialData?.status || ResumeStatus.ACTIVE,
    visibility: initialData?.visibility || ResumeVisibility.PUBLIC_SEARCH,
    skills: initialData?.skills || [],
    experiences: initialData?.experiences || [],
    educations: initialData?.educations || [],
    languages: initialData?.languages || [],
  });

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

  const displayLocation = useMemo(() => {
    if (selectedLocation) {
      return `${selectedLocation.country.name}${selectedLocation.city ? ` / ${selectedLocation.city.name}` : ''}`;
    }
    if (!formData.countryCode) return null;
    const country = countriesWithCities?.find((c) => c.code === formData.countryCode);
    const city = country?.cities.find((c) => c.code === formData.cityCode);
    const countryLabel = country?.name || formData.countryCode;
    const cityLabel = city?.name || formData.cityCode;
    return cityLabel ? `${countryLabel} / ${cityLabel}` : countryLabel;
  }, [selectedLocation, formData.countryCode, formData.cityCode, countriesWithCities]);

  const isVisibleToUsers =
    formData.status === ResumeStatus.ACTIVE &&
    formData.visibility === ResumeVisibility.PUBLIC_SEARCH;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    for (const exp of formData.experiences || []) {
      if (exp.endDate && exp.startDate && new Date(exp.endDate) < new Date(exp.startDate)) {
        setValidationError(t('form.invalidDateRange'));
        return;
      }
    }

    for (const edu of formData.educations || []) {
      if (edu.endDate && edu.startDate && new Date(edu.endDate) < new Date(edu.startDate)) {
        setValidationError(t('form.invalidDateRange'));
        return;
      }
    }

    const cleanedPayload: CreateResumeDto = {
      ...formData,
      title: formData.title.trim(),
      specialization: formData.specialization?.trim() || undefined,
      summary: formData.summary?.trim() || undefined,
      currency: formData.currency || undefined,
      languages: (formData.languages || []).filter((l) => l.language.trim().length > 0),
    };

    await onSubmit(cleanedPayload);
  };

  const addExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experiences: [
        ...(prev.experiences || []),
        {
          company: '',
          position: '',
          startDate: new Date().toISOString().split('T')[0],
          order: (prev.experiences || []).length,
        },
      ],
    }));
  };

  const updateExperience = (index: number, value: ResumeExperienceDto) => {
    setFormData((prev) => {
      const updated = [...(prev.experiences || [])];
      updated[index] = value;
      return { ...prev, experiences: updated };
    });
  };

  const removeExperience = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      experiences: (prev.experiences || []).filter((_, i) => i !== index),
    }));
  };

  const addEducation = () => {
    setFormData((prev) => ({
      ...prev,
      educations: [
        ...(prev.educations || []),
        {
          institution: '',
          degree: '',
          startDate: new Date().toISOString().split('T')[0],
          order: (prev.educations || []).length,
        },
      ],
    }));
  };

  const updateEducation = (index: number, value: ResumeEducationDto) => {
    setFormData((prev) => {
      const updated = [...(prev.educations || [])];
      updated[index] = value;
      return { ...prev, educations: updated };
    });
  };

  const removeEducation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      educations: (prev.educations || []).filter((_, i) => i !== index),
    }));
  };

  const addLanguage = () => {
    setFormData((prev) => ({
      ...prev,
      languages: [
        ...(prev.languages || []),
        {
          language: '',
          level: LanguageLevel.INTERMEDIATE,
        },
      ],
    }));
  };

  const updateLanguage = (index: number, value: ResumeLanguageDto) => {
    setFormData((prev) => {
      const updated = [...(prev.languages || [])];
      updated[index] = value;
      return { ...prev, languages: updated };
    });
  };

  const removeLanguage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      languages: (prev.languages || []).filter((_, i) => i !== index),
    }));
  };

  const handleLocationSelect = (selection: LocationSelection) => {
    setSelectedLocation(selection);
    setFormData((prev) => ({
      ...prev,
      countryCode: selection.country.code,
      cityCode: selection.city?.code,
    }));
  };

  const handleRemoveLocation = () => {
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

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <form onSubmit={handleSubmit} className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black dark:text-zinc-50 sm:text-3xl">
            {t('form.title')}
          </h1>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
          >
            {validationError}
          </div>
        )}

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
              {t('form.basicInfo')}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('form.title')} *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={t('titlePlaceholder')}
                  required
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('specialization')}
                </label>
                <input
                  type="text"
                  value={formData.specialization || ''}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder={t('specializationPlaceholder')}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('summary')}
                </label>
                <textarea
                  value={formData.summary || ''}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder={t('summaryPlaceholder')}
                  rows={5}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                />
              </div>
            </div>
          </div>

          {/* Salary & Location */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
              {t('form.salaryLocation')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('form.expectedSalary')}
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.salary ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      salary: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('currency')}
                </label>
                <select
                  value={formData.currency || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      currency: e.target.value ? (e.target.value as Currency) : undefined,
                    })
                  }
                  disabled={isLoadingCurrencies}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                >
                  <option value="">{t('form.selectCurrency')}</option>
                  {currencies.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.name} ({curr.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('location')}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsLocationModalOpen(true)}
                    className="flex flex-1 items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-left text-sm text-black hover:bg-zinc-50 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <span className="flex-1">
                      {displayLocation || t('form.selectLocation')}
                    </span>
                  </button>
                  {displayLocation && (
                    <button
                      type="button"
                      onClick={handleRemoveLocation}
                      aria-label="Clear location"
                      className="rounded-md border border-zinc-300 p-2 text-zinc-500 hover:text-black dark:border-zinc-600 dark:text-zinc-400 dark:hover:text-zinc-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Visibility */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <h2 className="mb-2 text-xl font-semibold text-black dark:text-zinc-50">
              {t('form.visibilityTitle')}
            </h2>
            <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
              {t('form.visibilityDescription')}
            </p>
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-md border border-zinc-300 bg-white px-3 py-2 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                <input
                  type="radio"
                  name="visibility"
                  checked={isVisibleToUsers}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      status: ResumeStatus.ACTIVE,
                      visibility: ResumeVisibility.PUBLIC_SEARCH,
                    })
                  }
                  className="h-4 w-4 border-zinc-300 text-black focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-50"
                />
                <div>
                  <div className="text-sm font-medium text-black dark:text-zinc-50">
                    {t('form.visibilityVisible')}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400">
                    {t('form.visibilityVisibleHint')}
                  </div>
                </div>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-md border border-zinc-300 bg-white px-3 py-2 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                <input
                  type="radio"
                  name="visibility"
                  checked={!isVisibleToUsers}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      status: ResumeStatus.HIDDEN,
                      visibility: ResumeVisibility.PRIVATE_LINK,
                    })
                  }
                  className="h-4 w-4 border-zinc-300 text-black focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-50"
                />
                <div>
                  <div className="text-sm font-medium text-black dark:text-zinc-50">
                    {t('form.visibilityHidden')}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400">
                    {t('form.visibilityHiddenHint')}
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Employment Details */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
              {t('form.employmentDetails')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('form.employmentTypeLabel')}
                </label>
                <div className="space-y-2">
                  {Object.values(EmploymentType).map((type) => {
                    const isSelected = formData.employmentTypes?.includes(type) || false;
                    return (
                      <label
                        key={type}
                        className="flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleEmploymentType(type)}
                          className="rounded border-zinc-300 text-black focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-50"
                        />
                        <span className="text-sm text-black dark:text-zinc-50">
                          {t(`employmentType.${type.toLowerCase()}`)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t('form.scheduleLabel')}
                </label>
                <div className="space-y-2">
                  {Object.values(Schedule).map((sched) => {
                    const isSelected = formData.schedules?.includes(sched) || false;
                    return (
                      <label
                        key={sched}
                        className="flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSchedule(sched)}
                          className="rounded border-zinc-300 text-black focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-50"
                        />
                        <span className="text-sm text-black dark:text-zinc-50">
                          {t(`schedule.${sched.toLowerCase()}`)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
              {t('skills.title')}
            </h2>
            <SkillsSelector
              value={formData.skills || []}
              onChange={(skills) => setFormData({ ...formData, skills })}
              initialSkills={initialSkills}
            />
          </div>

          {/* Experience */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                {t('experience.title')}
              </h2>
              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
              >
                <Plus className="h-4 w-4" />
                {t('experience.add')}
              </button>
            </div>
            <div className="space-y-4">
              {(formData.experiences || []).map((exp, index) => (
                <ExperienceBlockForm
                  key={index}
                  value={exp}
                  onChange={(value) => updateExperience(index, value)}
                  onRemove={() => removeExperience(index)}
                  index={index}
                />
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                {t('education.title')}
              </h2>
              <button
                type="button"
                onClick={addEducation}
                className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
              >
                <Plus className="h-4 w-4" />
                {t('education.add')}
              </button>
            </div>
            <div className="space-y-4">
              {(formData.educations || []).map((edu, index) => (
                <EducationBlockForm
                  key={index}
                  value={edu}
                  onChange={(value) => updateEducation(index, value)}
                  onRemove={() => removeEducation(index)}
                  index={index}
                />
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                {t('languages.title')}
              </h2>
              <button
                type="button"
                onClick={addLanguage}
                className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
              >
                <Plus className="h-4 w-4" />
                {t('languages.add')}
              </button>
            </div>
            <div className="space-y-4">
              {(formData.languages || []).map((lang, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800 sm:flex-row sm:items-center"
                >
                  <input
                    type="text"
                    value={lang.language}
                    onChange={(e) =>
                      updateLanguage(index, { ...lang, language: e.target.value })
                    }
                    placeholder={t('languages.language')}
                    className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={lang.level}
                      onChange={(e) =>
                        updateLanguage(index, { ...lang, level: e.target.value as LanguageLevel })
                      }
                      className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50 sm:flex-none"
                    >
                      {Object.values(LanguageLevel).map((level) => (
                        <option key={level} value={level}>
                          {t(`languageLevel.${level.toLowerCase()}`)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeLanguage(index)}
                      aria-label="Remove language"
                      className="rounded-md p-2 text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="submit"
              disabled={isLoading || !formData.title.trim()}
              className="rounded-md bg-black px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
            >
              {isLoading ? t('form.saving') : t('form.save')}
            </button>
          </div>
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
