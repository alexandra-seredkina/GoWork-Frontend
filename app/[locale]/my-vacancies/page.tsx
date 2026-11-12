'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { useState, useEffect } from 'react';
import { Plus, Pencil, Eye, Users, Trash2 } from 'lucide-react';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import type { Vacancy, VacancyStatus } from '@/src/types/vacancy';
import { useDeleteVacancy } from '@/src/hooks/useDeleteVacancy';
import { DeleteVacancyModal } from '@/components/vacancy/DeleteVacancyModal';
import { useAuth } from '@/src/hooks/useAuth';
import { UserRole } from '@/src/consts/roles';
import { useToast } from '@/src/providers/ToastProvider';

export default function MyVacanciesPage() {
  const t = useTranslations('vacancy');
  const locale = useLocale();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { showSuccess, showError } = useToast();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const deleteVacancy = useDeleteVacancy();
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    vacancy: Vacancy | null;
  }>({
    isOpen: false,
    vacancy: null,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== UserRole.EMPLOYER && user.role !== UserRole.ADMIN) {
      router.replace('/vacancies');
      return;
    }

    let cancelled = false;
    const loadVacancies = async () => {
      try {
        const data = await vacanciesApi.getVacancies(locale);
        if (!cancelled) {
          setVacancies(data);
        }
      } catch (error) {
        if (!cancelled) {
          const msg = error instanceof Error ? error.message : t('loadError');
          showError(msg);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void loadVacancies();

    return () => {
      cancelled = true;
    };
  }, [locale, user, authLoading, router, showError, t]);

  const handleStatusChange = async (id: string, status: VacancyStatus) => {
    try {
      await vacanciesApi.updateVacancyStatus(id, { status });
      setVacancies((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
      showSuccess(t('statusUpdated'));
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('statusUpdateError');
      showError(msg);
    }
  };

  const handleDeleteClick = (vacancy: Vacancy) => {
    setDeleteModal({ isOpen: true, vacancy });
  };

  const handleDeleteConfirm = () => {
    if (deleteModal.vacancy) {
      const vacancyId = deleteModal.vacancy.id;
      deleteVacancy.mutate(vacancyId, {
        onSuccess: () => {
          setVacancies((prev) => prev.filter((v) => v.id !== vacancyId));
          setDeleteModal({ isOpen: false, vacancy: null });
          showSuccess(t('deleted'));
        },
        onError: () => {
          showError(t('deleteError'));
        },
      });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, vacancy: null });
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <div className="container mx-auto px-4 py-8">
          <p className="text-zinc-600 dark:text-zinc-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold text-black dark:text-zinc-50 sm:text-3xl">
            {t('myVacancies')}
          </h1>
          <Link
            href="/vacancies/create"
            className="inline-flex w-fit items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            {t('createVacancy')}
          </Link>
        </div>

        {vacancies.length === 0 ? (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">{t('noVacancies')}</p>
            <Link
              href="/vacancies/create"
              className="mt-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
            >
              {t('createFirstVacancy')}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {vacancies.map((vacancy) => (
              <div
                key={vacancy.id}
                className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900"
              >
                <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/vacancies/${vacancy.id}`}
                      className="text-xl font-semibold text-black hover:underline dark:text-zinc-50"
                    >
                      {vacancy.title}
                    </Link>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        vacancy.status === 'PUBLISHED'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : vacancy.status === 'PAUSED'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            : vacancy.status === 'CLOSED'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      {t(`status.${vacancy.status.toLowerCase()}`)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/vacancies/${vacancy.id}/edit`}
                      className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                    >
                      <Pencil className="h-4 w-4" />
                      <span>{t('editVacancy')}</span>
                    </Link>
                    <Link
                      href={`/vacancies/${vacancy.id}/applications`}
                      className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                    >
                      <Users className="h-4 w-4" />
                      <span>{t('vacancyApplications')}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(vacancy)}
                      disabled={deleteVacancy.isPending}
                      className="flex items-center gap-2 rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-700 dark:bg-zinc-800 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{t('delete')}</span>
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>{vacancy.viewsCount}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{vacancy.responsesCount}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <select
                    value={vacancy.status}
                    aria-label={t('myVacancies')}
                    onChange={(e) =>
                      handleStatusChange(vacancy.id, e.target.value as VacancyStatus)
                    }
                    className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  >
                    <option value="DRAFT">{t('status.draft')}</option>
                    <option value="PUBLISHED">{t('status.published')}</option>
                    <option value="PAUSED">{t('status.paused')}</option>
                    <option value="CLOSED">{t('status.closed')}</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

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
    </div>
  );
}
