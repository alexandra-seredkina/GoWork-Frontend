import type { ResumeExperience } from '@/src/types/resume';

/**
 * Calculates the duration between two dates in years and months.
 * Safely guards against invalid dates and inverted date ranges (endDate < startDate).
 */
export function calculateDurationMonths(
  startDate: string,
  endDate?: string,
): { years: number; months: number } {
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { years: 0, months: 0 };
  }

  if (end.getTime() < start.getTime()) {
    return { years: 0, months: 0 };
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();

  if (months < 0) {
    years--;
    months += 12;
  }

  if (end.getDate() < start.getDate()) {
    months--;
    if (months < 0) {
      years--;
      months += 12;
    }
  }

  if (years < 0) {
    return { years: 0, months: 0 };
  }

  return { years, months };
}

/**
 * Formats duration in human-readable format (e.g., "2 years and 3 months").
 */
export function formatDuration(
  startDate: string,
  endDate: string | undefined,
  t: (key: string) => string,
): string {
  const { years, months } = calculateDurationMonths(startDate, endDate);
  const parts: string[] = [];

  if (years > 0) {
    parts.push(`${years} ${years === 1 ? t('year') : t('years')}`);
  }
  if (months > 0) {
    parts.push(`${months} ${months === 1 ? t('month') : t('months')}`);
  }

  if (parts.length === 0) {
    return t('lessThanMonth');
  }

  return parts.join(` ${t('and')} `);
}

/**
 * Calculates total work experience from multiple experience periods.
 */
export function calculateTotalExperience(
  experiences: ResumeExperience[],
): { years: number; months: number } {
  let totalMonths = 0;

  experiences.forEach((exp) => {
    const { years, months } = calculateDurationMonths(exp.startDate, exp.endDate);
    totalMonths += years * 12 + months;
  });

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
  };
}

/**
 * Formats total experience in human-readable format.
 */
export function formatTotalExperience(
  experiences: ResumeExperience[],
  t: (key: string) => string,
): string {
  const { years, months } = calculateTotalExperience(experiences);
  const parts: string[] = [];

  if (years > 0) {
    parts.push(`${years} ${years === 1 ? t('year') : t('years')}`);
  }
  if (months > 0) {
    parts.push(`${months} ${months === 1 ? t('month') : t('months')}`);
  }

  if (parts.length === 0) {
    return t('lessThanMonth');
  }

  return parts.join(` ${t('and')} `);
}
