'use client';

import { useTranslations } from 'next-intl';
import { Trash2 } from 'lucide-react';
import type { ResumeEducationDto } from '@/src/types/resume';

interface EducationBlockFormProps {
  value: ResumeEducationDto;
  onChange: (value: ResumeEducationDto) => void;
  onRemove?: () => void;
  index: number;
}

export function EducationBlockForm({ value, onChange, onRemove, index }: EducationBlockFormProps) {
  const t = useTranslations('resume');

  const updateField = (field: keyof ResumeEducationDto, newValue: string | undefined) => {
    onChange({ ...value, [field]: newValue });
  };

  return (
    <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-black dark:text-zinc-50">
          {t('education.blockTitle', { number: index + 1 })}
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
            {t('education.institution')} *
          </label>
          <input
            type="text"
            value={value.institution || ''}
            onChange={(e) => updateField('institution', e.target.value)}
            placeholder={t('education.institutionPlaceholder')}
            required
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('education.degree')} *
          </label>
          <input
            type="text"
            value={value.degree || ''}
            onChange={(e) => updateField('degree', e.target.value)}
            placeholder={t('education.degreePlaceholder')}
            required
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {t('education.field')}
        </label>
        <input
          type="text"
          value={value.field || ''}
          onChange={(e) => updateField('field', e.target.value || undefined)}
          placeholder={t('education.fieldPlaceholder')}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('education.startDate')} *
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
            {t('education.endDate')}
          </label>
          <input
            type="date"
            value={value.endDate || ''}
            onChange={(e) => updateField('endDate', e.target.value || undefined)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
          />
        </div>
      </div>
    </div>
  );
}
