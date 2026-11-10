'use client';

import { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Pencil,
  MapPin,
  Calendar,
  Mail,
  Phone,
  FileText,
  Plus,
  Eye,
  EyeOff,
  Archive,
  Trash2,
  Copy,
} from 'lucide-react';
import type { CandidateProfile } from '@/src/types/candidate';
import type { Resume } from '@/src/types/resume';
import { resumesApi } from '@/src/lib/resumes-api';
import { locationsApi } from '@/src/lib/locations-api';
import { useToast } from '@/src/providers/ToastProvider';
import { ConfirmModal } from '@/components/ConfirmModal';
import Image from 'next/image';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

function getMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) return `${API_URL}${trimmed}`;
  return trimmed;
}

interface CandidateProfileViewProps {
  profile: CandidateProfile | null;
  user: {
    id: string;
    email: string;
    phone?: string;
    role: string;
  };
  resumes?: Resume[];
}

export function CandidateProfileView({
  profile,
  user,
  resumes = [],
}: CandidateProfileViewProps) {
  const t = useTranslations('profile');
  const tResume = useTranslations('resume');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const [deleteTarget, setDeleteTarget] = useState<Resume | null>(null);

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

  const fullName = profile
    ? [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(' ') ||
      t('noName')
    : t('noName');

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return t('notSpecified');
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(locale);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resumesApi.deleteResume(id),
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      showSuccess(tResume('list.delete'));
      router.refresh();
    },
    onError: () => {
      showError(tResume('list.deleteError'));
    },
  });

  const cloneMutation = useMutation({
    mutationFn: (id: string) => resumesApi.cloneResume(id),
    onSuccess: (newResume) => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      router.push(`/resumes/${newResume.id}/edit`);
    },
    onError: () => {
      showError(tResume('list.cloneError'));
    },
  });

  const coverUrl = getMediaUrl(profile?.coverPhoto);
  const photoUrl = getMediaUrl(profile?.photo);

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
                <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-white bg-zinc-200 shadow-lg dark:border-zinc-900 dark:bg-zinc-800">
                  {photoUrl ? (
                    <Image
                      src={photoUrl}
                      alt={fullName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl font-semibold text-zinc-500 dark:text-zinc-400">
                      {fullName.charAt(0).toUpperCase()}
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
                {fullName}
              </h1>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{t('candidate')}</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* About Section */}
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
                {t('about')}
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

                {profile?.birthDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('birthDate')}</p>
                      <p className="text-black dark:text-zinc-50">{formatDate(profile.birthDate)}</p>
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

            {/* Resumes Section */}
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                  {tResume('list.title')}
                </h2>
                <Link
                  href="/resumes/new"
                  className="inline-flex items-center gap-1.5 rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {tResume('list.createNew')}
                </Link>
              </div>
              {resumes.length === 0 ? (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-6 text-center dark:border-zinc-700 dark:bg-zinc-800">
                  <FileText className="mx-auto h-8 w-8 text-zinc-400 dark:text-zinc-600" />
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {tResume('list.empty')}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {resumes.map((resume) => {
                    const statusIcons = {
                      DRAFT: FileText,
                      ACTIVE: Eye,
                      HIDDEN: EyeOff,
                      ARCHIVED: Archive,
                    };
                    const StatusIcon = statusIcons[resume.status];
                    const statusColors = {
                      DRAFT: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                      ACTIVE: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
                      HIDDEN:
                        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
                      ARCHIVED: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                    };

                    return (
                      <div
                        key={resume.id}
                        className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-600"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <Link href={`/resumes/${resume.id}`} className="min-w-0 flex-1">
                            <h3 className="font-semibold text-black dark:text-zinc-50">
                              {resume.title}
                            </h3>
                            {resume.specialization && (
                              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                                {resume.specialization}
                              </p>
                            )}
                            <div className="mt-2 flex items-center gap-2">
                              <StatusIcon className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[resume.status]}`}
                              >
                                {tResume(`status.${resume.status.toLowerCase()}`)}
                              </span>
                            </div>
                          </Link>
                          <div className="flex shrink-0 items-center gap-2">
                            <Link
                              href={`/resumes/${resume.id}/edit`}
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                              title={tResume('edit')}
                              aria-label={tResume('edit')}
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => cloneMutation.mutate(resume.id)}
                              disabled={cloneMutation.isPending}
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                              title={tResume('list.clone')}
                              aria-label={tResume('list.clone')}
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(resume)}
                              disabled={deleteMutation.isPending}
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-red-300 bg-white text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-600 dark:bg-zinc-800 dark:text-red-400 dark:hover:bg-red-900/20"
                              title={tResume('list.delete')}
                              aria-label={tResume('list.delete')}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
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
                  href="/applications"
                  className="block w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-center text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  {tCommon('applications')}
                </Link>
                <Link
                  href="/resumes/new"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
                >
                  <Plus className="h-4 w-4" />
                  {tResume('list.createNew')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id);
          }
        }}
        title={tResume('form.deleteTitle')}
        message={
          deleteTarget
            ? tResume('form.confirmDeleteResume', { title: deleteTarget.title })
            : ''
        }
        confirmLabel={tResume('form.deleteButton')}
        cancelLabel={tCommon('cancel')}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
