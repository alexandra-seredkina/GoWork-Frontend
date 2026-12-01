import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import enMessages from '@/messages/en.json';
import { ApplicationsList } from '@/components/vacancy/ApplicationsList';
import { ApplicationStatus, VacancyStatus, type VacancyApplication } from '@/src/types/vacancy';
import { vacanciesApi } from '@/src/lib/vacancies-api';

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

const sampleApplication: VacancyApplication = {
  id: 'app-1',
  vacancyId: 'vac-1',
  resumeId: 'res-1',
  status: ApplicationStatus.SENT,
  coverLetter: 'Excited to contribute!',
  createdAt: '2026-11-10T10:00:00.000Z',
  updatedAt: '2026-11-10T10:00:00.000Z',
  vacancy: {
    id: 'vac-1',
    employerId: 'emp-1',
    title: 'Backend NestJS Engineer',
    description: 'Build APIs',
    employmentTypes: [],
    schedules: [],
    status: VacancyStatus.PUBLISHED,
    viewsCount: 10,
    responsesCount: 1,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    employer: {
      id: 'emp-1',
      userId: 'u-emp',
      companyName: 'CloudWorks',
    },
    skills: [],
  },
  resume: {
    id: 'res-1',
    userId: 'u-cand',
    title: 'Full-Stack Developer Resume',
    user: {
      id: 'u-cand',
      email: 'jane@example.com',
      candidateProfile: {
        firstName: 'Jane',
        lastName: 'Doe',
      },
    },
  },
};

describe('ApplicationsList', () => {
  it('shows applied vacancy title and company in candidate view', () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ApplicationsList applications={[sampleApplication]} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText('Backend NestJS Engineer')).toBeInTheDocument();
    expect(screen.getByText('CloudWorks')).toBeInTheDocument();
    expect(screen.getByText('Excited to contribute!')).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('shows candidate info and allows employer to update application status', async () => {
    const spy = vi
      .spyOn(vacanciesApi, 'updateApplicationStatus')
      .mockResolvedValueOnce({ ...sampleApplication, status: ApplicationStatus.INVITED });
    const onStatusChange = vi.fn();

    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <ApplicationsList
          applications={[sampleApplication]}
          vacancyId="vac-1"
          onStatusChange={onStatusChange}
        />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Developer Resume')).toBeInTheDocument();

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: ApplicationStatus.INVITED } });

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('vac-1', 'app-1', {
        status: ApplicationStatus.INVITED,
      });
      expect(onStatusChange).toHaveBeenCalledTimes(1);
    });
  });
});
