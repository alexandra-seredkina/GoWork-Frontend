import { getTranslations } from 'next-intl/server';
import { Link, redirect } from '@/i18n/routing';
import { getServerUser, getServerPublicResumes } from '@/src/lib/server-api';
import type { Resume } from '@/src/types/resume';
import { UserRole } from '@/src/consts/roles';

export default async function CandidatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  const t = await getTranslations('candidates');
  const tResume = await getTranslations('resume');
  const tCommon = await getTranslations('common');

  const user = await getServerUser();

  if (!user) {
    redirect({ href: '/login', locale });
    return null;
  }

  if (user.role !== UserRole.EMPLOYER && user.role !== UserRole.ADMIN) {
    redirect({ href: '/vacancies', locale });
    return null;
  }

  const page = Math.max(1, Number(resolvedSearchParams.page) || 1);
  const paginated = await getServerPublicResumes(locale, page, 12);
  const resumes: Resume[] = paginated.items;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-2xl font-semibold text-black dark:text-zinc-50 sm:text-3xl">
          {t('title')}
        </h1>
        {resumes.length === 0 ? (
          <div className="rounded-lg bg-white p-8 shadow-sm dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">{t('empty')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {resumes.map((resume) => {
              const fullName = resume.user?.candidateProfile
                ? [
                    resume.user.candidateProfile.lastName,
                    resume.user.candidateProfile.firstName,
                    resume.user.candidateProfile.middleName,
                  ]
                    .filter(Boolean)
                    .join(' ') || t('anonymousCandidate')
                : t('anonymousCandidate');

              const countryName = resume.country
                ? resume.country.translations?.find((tr) => tr.locale === locale)?.name ||
                  resume.country.name ||
                  resume.country.code
                : null;
              const cityName = resume.city
                ? resume.city.translations?.find((tr) => tr.locale === locale)?.name ||
                  resume.city.name ||
                  resume.city.code
                : null;
              const location =
                countryName && cityName
                  ? `${countryName} / ${cityName}`
                  : countryName;

              const salary =
                resume.convertedSalary && resume.convertedCurrency
                  ? `${resume.convertedSalary.toLocaleString(locale)} ${resume.convertedCurrency}`
                  : resume.salary && resume.currency
                    ? `${resume.salary.toLocaleString(locale)} ${resume.currency}`
                    : null;

              return (
                <div
                  key={resume.id}
                  className="flex flex-col gap-4 rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-zinc-500 dark:text-zinc-400">
                      {fullName}
                    </div>
                    <div className="text-lg font-semibold text-black dark:text-zinc-50">
                      {resume.title}
                    </div>
                    {resume.specialization && (
                      <div className="text-sm text-zinc-600 dark:text-zinc-400">
                        {resume.specialization}
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                      {location && (
                        <span>
                          {tResume('location')}: {location}
                        </span>
                      )}
                      {salary && (
                        <span>
                          {tResume('salary')}: {salary}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Link
                      href={`/resumes/${resume.id}`}
                      className="inline-block w-full rounded-md bg-black px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200 sm:w-auto"
                    >
                      {t('viewResume')}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {paginated.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            {page > 1 && (
              <Link
                href={`/candidates?page=${page - 1}`}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              >
                {tCommon('previous')}
              </Link>
            )}
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {tCommon('pageOf', { page, totalPages: paginated.totalPages })}
            </span>
            {page < paginated.totalPages && (
              <Link
                href={`/candidates?page=${page + 1}`}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              >
                {tCommon('next')}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
