import { describe, it, expect } from 'vitest';
import {
  calculateDurationMonths,
  formatDuration,
  calculateTotalExperience,
  formatTotalExperience,
} from '@/lib/experience-utils';
import type { ResumeExperience } from '@/src/types/resume';

const t = (key: string) => {
  const dict: Record<string, string> = {
    year: 'year',
    years: 'years',
    month: 'month',
    months: 'months',
    and: 'and',
    lessThanMonth: 'less than a month',
  };
  return dict[key] || key;
};

describe('experience-utils', () => {
  it('calculates exact years and months between two valid dates', () => {
    expect(calculateDurationMonths('2022-01-10', '2024-04-15')).toEqual({
      years: 2,
      months: 3,
    });
  });

  it('guards against Invalid Date strings without returning NaN', () => {
    expect(calculateDurationMonths('invalid-date', '2024-04-15')).toEqual({
      years: 0,
      months: 0,
    });
    expect(calculateDurationMonths('2022-01-10', 'not-a-date')).toEqual({
      years: 0,
      months: 0,
    });
  });

  it('returns zero duration when endDate is earlier than startDate', () => {
    expect(calculateDurationMonths('2024-05-01', '2022-01-01')).toEqual({
      years: 0,
      months: 0,
    });
  });

  it('formats singular/plural durations and lessThanMonth', () => {
    expect(formatDuration('2023-01-01', '2024-02-05', t)).toBe('1 year and 1 month');
    expect(formatDuration('2024-01-01', '2024-01-15', t)).toBe('less than a month');
  });

  it('sums multiple experience entries cleanly', () => {
    const entries: ResumeExperience[] = [
      {
        id: '1',
        resumeId: 'r1',
        company: 'Acme',
        position: 'Engineer',
        startDate: '2020-01-01',
        endDate: '2021-07-01',
        order: 0,
      },
      {
        id: '2',
        resumeId: 'r1',
        company: 'Beta',
        position: 'Senior Engineer',
        startDate: '2021-07-01',
        endDate: '2023-01-01',
        order: 1,
      },
    ];
    expect(calculateTotalExperience(entries)).toEqual({ years: 3, months: 0 });
    expect(formatTotalExperience(entries, t)).toBe('3 years');
  });
});
