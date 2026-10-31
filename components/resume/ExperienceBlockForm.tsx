'use client';

import { useTranslations } from 'next-intl';
import { Trash2 } from 'lucide-react';
import type { ResumeExperienceDto } from '@/src/types/resume';

interface ExperienceBlockFormProps {
  value: ResumeExperienceDto;
  onChange: (value: ResumeExperienceDto) => void;
  onRemove?: () => void;
  index: number;
}

export function ExperienceBlockForm({ value, onChange, onRemove, index }: ExperienceBlockFormProps) {
  const t = useTranslations('resume');

  const updateField = (field: keyof ResumeExperienceDto, newValue: string | number | undefined) => {
    onChange({ ...value, [field]: newValue });
  };

  return (
    <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-black dark:text-zinc-50">
          {t('experience.blockTitle', { number: index + 1 })}
        </h4>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-md p-1 text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('experience.company')} *
          </label>
          <input
            type="text"
            value={value.company || ''}
            onChange={(e) => updateField('company', e.target.value)}
            placeholder={t('experience.companyPlaceholder')}
            required
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('experience.position')} *
          </label>
          <input
            type="text"
            value={value.position || ''}
            onChange={(e) => updateField('position', e.target.value)}
            placeholder={t('experience.positionPlaceholder')}
            required
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('experience.startDate')} *
          </label>
          <input
            type="date"
            value={value.startDate || ''}
            onChange={(e) => updateField('startDate', e.target.value)}
            required
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('experience.endDate')}
          </label>
          <input
            type="date"
            value={value.endDate || ''}
            onChange={(e) => updateField('endDate', e.target.value || undefined)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {t('experience.description')}
        </label>
        <textarea
          value={value.description || ''}
          onChange={(e) => updateField('description', e.target.value || undefined)}
          rows={3}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
        />
      </div>
    </div>
  );
}
