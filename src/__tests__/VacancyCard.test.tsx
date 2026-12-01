import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import enMessages from '@/messages/en.json';
import { VacancyCard } from '@/components/vacancy/VacancyCard';
import {
  Currency,
  EmploymentType,
  PaymentPeriod,
  SkillLevel,
  VacancySkillRequirement,
  VacancyStatus,
  WorkExperience,
  type Vacancy,
} from '@/src/types/vacancy';

vi.mock('@/i18n/routing', () => ({
  Link: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const sampleVacancy: Vacancy = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  employerId: 'emp-1',
  title: 'Senior Full-Stack Engineer',
  specialization: 'Web Development',
  description: 'Build reliable multilingual job-board features.',
  salaryFrom: 4000,
  currency: Currency.USD,
  employmentTypes: [EmploymentType.FULL_TIME],
  schedules: [],
  workExperience: WorkExperience.FROM_3_TO_6_YEARS,
  paymentPeriod: PaymentPeriod.TWICE_A_MONTH,
  status: VacancyStatus.PUBLISHED,
  viewsCount: 42,
  responsesCount: 7,
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-01T10:00:00.000Z',
  country: { id: 'c1', code: 'GE', translations: [{ locale: 'en', name: 'Georgia' }] },
  city: { id: 'ct1', code: 'TBS', translations: [{ locale: 'en', name: 'Tbilisi' }] },
  employer: {
    id: 'emp-1',
    userId: 'u-emp',
    companyName: 'Acme Tech',
  },
  skills: [
    {
      vacancyId: '550e8400-e29b-41d4-a716-446655440000',
      skillId: 's1',
      level: SkillLevel.EXPERT,
      requirement: VacancySkillRequirement.REQUIRED,
      skill: {
        id: 's1',
        name: 'TypeScript',
        aliases: [],
        createdAt: '',
        updatedAt: '',
      },
    },
  ],
};

describe('VacancyCard', () => {
  it('renders vacancy details with localized salary prefix and single payment period', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <VacancyCard vacancy={sampleVacancy} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText('Senior Full-Stack Engineer')).toBeInTheDocument();
    expect(screen.getByText('Acme Tech')).toBeInTheDocument();
    expect(screen.getByText('Georgia / Tbilisi')).toBeInTheDocument();
    expect(screen.getByText(/from 4,000 USD/i)).toBeInTheDocument();
    // Ensure paymentPeriod is NOT duplicated
    expect(screen.getAllByText('Twice a month')).toHaveLength(1);
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });
});
