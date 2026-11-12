'use client';

import { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  Pencil,
  MapPin,
  Globe,
  Building2,
  Mail,
  Phone,
  Plus,
  Eye,
  Users,
  Trash2,
} from 'lucide-react';
import type { EmployerProfile } from '@/src/types/employer';
import type { Vacancy } from '@/src/types/vacancy';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { locationsApi } from '@/src/lib/locations-api';
import { useDeleteVacancy } from '@/src/hooks/useDeleteVacancy';
import { DeleteVacancyModal } from '@/components/vacancy/DeleteVacancyModal';
import { useToast } from '@/src/providers/ToastProvider';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

function getMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) return `${API_URL}${trimmed}`;
  return trimmed;
}

interface EmployerProfileViewProps {
  profile: EmployerProfile | null;
  user: {
    id: string;
    email: string;
    phone?: string;
    role: string;
  };
  vacancies?: Vacancy[];
}

export function EmployerProfileView({
  profile,
  user,
  vacancies = [],
}: EmployerProfileViewProps) {
  const t = useTranslations('profile');
  const tVacancy = useTranslations('vacancy');
  const locale = useLocale();
  const deleteVacancy = useDeleteVacancy();
  const { showSuccess, showError } = useToast();

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    vacancy: Vacancy | null;
  }>({
    isOpen: false,
    vacancy: null,
  });

  const { data: countriesWithCities } = useQuery({
    queryKey: ['locations', locale],
    queryFn: () => locationsApi.getCountriesWithCities(locale),
    enabled: !!(profile?.country || profile?.city),
  });

  const formattedLocation = useMemo(() => {
    const countryCode = profile?.country;
    const cityCode = profile?.city;
    if (!countryCode && !cityCode) return null;
    const country = countriesWithCities?.find((c) => c.code === countryCode);
    const city = country?.cities.find((c) => c.code === cityCode);
    const parts = [city?.name || cityCode, country?.name || countryCode].filter(Boolean);
    return parts.join(', ');
  }, [countriesWithCities, profile]);

  const companyName = profile?.companyName || t('noCompanyName');
  const safeWebsite = profile?.website?.trim() || null;
  const coverUrl = getMediaUrl(profile?.coverPhoto);
  const logoUrl = getMediaUrl(profile?.logo);

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return t('notSpecified');
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(locale);
  };

  const handleDeleteClick = (vacancy: Vacancy, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteModal({ isOpen: true, vacancy });
  };

  const handleDeleteConfirm = () => {
    if (deleteModal.vacancy) {
      deleteVacancy.mutate(deleteModal.vacancy.id, {
        onSuccess: () => {
          setDeleteModal({ isOpen: false, vacancy: null });
          showSuccess(tVacancy('deleted'));
        },
        onError: () => {
          showError(tVacancy('deleteError'));
        },
      });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, vacancy: null });
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header Card */}
        <div className="relative mb-6 overflow-hidden rounded-lg bg-white shadow-sm dark:bg-zinc-900">
          <div className="relative h-48 w-full overflow-hidden sm:h-64">
            {coverUrl ? (
              <Image src={coverUrl} alt="Cover" fill unoptimized className="object-cover" />
            ) : (
              <div className="h-full bg-gradient-to-r from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-700" />
            )}
          </div>

          <div className="relative bg-white px-6 pb-6 dark:bg-zinc-900">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
              <div className="relative z-20 -mt-16 mb-4 sm:mb-0">
                <div className="relative h-32 w-32 overflow-hidden rounded-lg border-4 border-white bg-zinc-200 shadow-lg dark:border-zinc-900 dark:bg-zinc-800">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt={companyName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Building2 className="h-12 w-12 text-zinc-500 dark:text-zinc-400" />
                    </div>
                  )}
                </div>
              </div>

              <Link
                href="/profile/edit"
                className="flex h-10 w-fit items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                <Pencil className="h-4 w-4" />
                {t('editProfile')}
              </Link>
            </div>

            <div className="mt-4">
              <h1 className="text-2xl font-bold text-black dark:text-zinc-50 sm:text-3xl">
                {companyName}
              </h1>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{t('employer')}</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {profile?.description && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                  {t('about')}
                </h2>
                <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                  {profile.description}
                </p>
              </div>
            )}

            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                {t('contactInfo')}
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                  <div className="min-w-0">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('email')}</p>
                    <p className="break-all text-black dark:text-zinc-50">{user.email}</p>
                  </div>
                </div>

                {user.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('phone')}</p>
                      <p className="text-black dark:text-zinc-50">{user.phone}</p>
                    </div>
                  </div>
                )}

                {safeWebsite && (
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('website')}</p>
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {safeWebsite}
                      </a>
                    </div>
                  </div>
                )}

                {formattedLocation && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('location')}</p>
                      <p className="text-black dark:text-zinc-50">{formattedLocation}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {vacancies.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                    {tVacancy('myVacancies')}
                  </h2>
                  <Link
                    href="/my-vacancies"
                    className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {t('viewAll')}
                  </Link>
                </div>
                <div className="space-y-3">
                  {vacancies.slice(0, 5).map((vacancy) => {
                    const formatLocation = () => {
                      if (!vacancy.country) return null;
                      const countryName =
                        vacancy.country.translations?.find((tr) => tr.locale === locale)?.name ||
                        vacancy.country.name ||
                        vacancy.country.code;
                      const cityName = vacancy.city
                        ? vacancy.city.translations?.find((tr) => tr.locale === locale)?.name ||
                          vacancy.city.name ||
                          vacancy.city.code
                        : null;
                      return cityName ? `${countryName} / ${cityName}` : countryName;
                    };

                    return (
                      <div
                        key={vacancy.id}
                        className="rounded-md border border-zinc-200 p-4 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                      >
                        <Link href={`/vacancies/${vacancy.id}`} className="block">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-medium text-black dark:text-zinc-50">
                                {vacancy.title}
                              </h4>
                              {vacancy.specialization && (
                                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                  {vacancy.specialization}
                                </p>
                              )}
                              {formatLocation() && (
                                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                  {formatLocation()}
                                </p>
                              )}
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                                vacancy.status === 'PUBLISHED'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                  : vacancy.status === 'PAUSED'
                                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                    : vacancy.status === 'CLOSED'
                                      ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                      : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                              }`}
                            >
                              {tVacancy(`status.${vacancy.status.toLowerCase()}`)}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                            <div className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              <span>{vacancy.viewsCount}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              <span>{vacancy.responsesCount}</span>
                            </div>
                          </div>
                        </Link>
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                          <Link
                            href={`/vacancies/${vacancy.id}/edit`}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                          >
                            <Pencil className="h-4 w-4" />
                            <span>{tVacancy('editVacancy')}</span>
                          </Link>
                          <Link
                            href={`/vacancies/${vacancy.id}/applications`}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                          >
                            <Users className="h-4 w-4" />
                            <span>{tVacancy('vacancyApplications')}</span>
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteClick(vacancy, e)}
                            disabled={deleteVacancy.isPending}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-700 dark:bg-zinc-800 dark:text-red-400 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>{tVacancy('delete')}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {vacancies.length > 5 && (
                  <Link
                    href="/my-vacancies"
                    className="mt-4 block text-center text-sm text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {t('viewAll')} ({vacancies.length})
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
                {t('profileInfo')}
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500 dark:text-zinc-400">{t('memberSince')}</span>
                  <span className="font-medium text-black dark:text-zinc-50">
                    {formatDate(profile?.createdAt)}
                  </span>
                </div>
                {profile?.updatedAt && (
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-500 dark:text-zinc-400">{t('lastUpdated')}</span>
                    <span className="font-medium text-black dark:text-zinc-50">
                      {formatDate(profile.updatedAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
                {t('quickActions')}
              </h3>
              <div className="space-y-2">
                <Link
                  href="/profile/edit"
                  className="block w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-center text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  {t('editProfile')}
                </Link>
                <Link
                  href="/my-vacancies"
                  className="block w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-center text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  {tVacancy('myVacancies')}
                </Link>
                <Link
                  href="/vacancies/create"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
                >
                  <Plus className="h-4 w-4" />
                  {tVacancy('createVacancy')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {deleteModal.vacancy && (
        <DeleteVacancyModal
          isOpen={deleteModal.isOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          vacancyTitle={deleteModal.vacancy.title}
          isDeleting={deleteVacancy.isPending}
        />
      )}
    </div>
  );
}
