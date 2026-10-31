'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, SUPPORTED_LOCALES } from '@/i18n/routing';
import { UserRole } from '@/src/consts/roles';
import { CandidateProfileForm } from './CandidateProfileForm';
import { EmployerProfileForm } from './EmployerProfileForm';
import { AdminProfile } from './AdminProfile';
import type { CandidateProfile } from '@/src/types/candidate';
import type { EmployerProfile } from '@/src/types/employer';
import { User, Settings } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { currenciesApi } from '@/src/lib/currencies-api';
import type { Currency } from '@/src/types/resume';
import { profilesApi, type UserSettingsPayload } from '@/src/lib/profiles-api';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/providers/ToastProvider';

interface ProfileEditPageProps {
  user: {
    id: string;
    email: string;
    phone?: string;
    role: string;
    currency?: Currency;
    language?: string;
  };
  profile: CandidateProfile | EmployerProfile | null;
  role: string;
}

type EditSection = 'general' | 'settings';

const languageLabels: Record<string, string> = {
  en: 'English',
  ru: 'Русский',
  az: 'Azərbaycan',
  uk: 'Українська',
  ar: 'العربية',
  tr: 'Türkçe',
};

export function ProfileEditPage({ user, profile, role }: ProfileEditPageProps) {
  const t = useTranslations('profile');
  const locale = useLocale();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [activeSection, setActiveSection] = useState<EditSection>('general');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | ''>(user.currency || '');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(user.language || locale);
  const [phone, setPhone] = useState<string>(user.phone || '');

  const { data: currencies = [] } = useQuery({
    queryKey: ['currencies', locale],
    queryFn: () => currenciesApi.getCurrencies(locale),
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (data: UserSettingsPayload) => profilesApi.updateSettings(data),
    onSuccess: async () => {
      await refreshUser();
      showSuccess(t('savedSuccessfully'));
      router.refresh();
    },
    onError: (err: Error) => {
      showError(err.message || t('errorSaving'));
    },
  });

  const menuItems: { id: EditSection; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: t('general'), icon: <User className="h-5 w-5" /> },
    { id: 'settings', label: t('settings'), icon: <Settings className="h-5 w-5" /> },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'general':
        if (role === UserRole.CANDIDATE) {
          return <CandidateProfileForm initialProfile={profile as CandidateProfile | null} />;
        }
        if (role === UserRole.EMPLOYER) {
          return <EmployerProfileForm initialProfile={profile as EmployerProfile | null} />;
        }
        if (role === UserRole.ADMIN) {
          return <AdminProfile />;
        }
        return null;

      case 'settings':
        return (
          <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
            <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">
              {t('settings')}
            </h2>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="settings-currency"
                  className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {t('displayCurrency')}
                </label>
                <select
                  id="settings-currency"
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency((e.target.value as Currency) || '')}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                >
                  <option value="">{t('selectDisplayCurrency')}</option>
                  {currencies.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.name} ({curr.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-language"
                  className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {t('preferredLanguage')}
                </label>
                <select
                  id="settings-language"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                >
                  {SUPPORTED_LOCALES.map((loc) => (
                    <option key={loc} value={loc}>
                      {languageLabels[loc] || loc.toUpperCase()} ({loc.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-phone"
                  className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {t('phoneLabel')}
                </label>
                <input
                  id="settings-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  updateSettingsMutation.mutate({
                    currency: selectedCurrency || undefined,
                    language: selectedLanguage || undefined,
                    phone: phone.trim() || null,
                  })
                }
                disabled={updateSettingsMutation.isPending}
                className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                {updateSettingsMutation.isPending ? t('saving') : t('save')}
              </button>

              {updateSettingsMutation.error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                  {updateSettingsMutation.error.message || t('errorSaving')}
                </p>
              )}

              {updateSettingsMutation.isSuccess && (
                <p role="status" className="text-sm text-green-600 dark:text-green-400">
                  {t('savedSuccessfully')}
                </p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black dark:text-zinc-50 sm:text-3xl">
            {t('editProfile')}
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">{t('editProfileDescription')}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="rounded-lg bg-white shadow-sm dark:bg-zinc-900">
              <nav className="p-2">
                <ul className="flex gap-1 lg:flex-col lg:space-y-1">
                  {menuItems.map((item) => (
                    <li key={item.id} className="flex-1 lg:flex-none">
                      <button
                        type="button"
                        onClick={() => setActiveSection(item.id)}
                        className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                          activeSection === item.id
                            ? 'bg-black text-white dark:bg-zinc-50 dark:text-black'
                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {item.icon}
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
}
