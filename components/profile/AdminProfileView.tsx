'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Shield, Mail, Settings } from 'lucide-react';

interface AdminProfileViewProps {
  user: {
    id: string;
    email: string;
    phone?: string;
    role: string;
  };
}

export function AdminProfileView({ user }: AdminProfileViewProps) {
  const t = useTranslations('profile');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header Card */}
        <div className="mb-6 overflow-hidden rounded-lg bg-white shadow-sm dark:bg-zinc-900">
          {/* Cover Image Placeholder */}
          <div className="h-48 bg-gradient-to-r from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-700" />
          
          {/* Profile Section */}
          <div className="relative px-6 pb-6">
            <div className="-mt-20 flex flex-col sm:flex-row sm:items-end sm:justify-between">
              {/* Avatar */}
              <div className="mb-4 sm:mb-0">
                <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-zinc-200 dark:border-zinc-900 dark:bg-zinc-800">
                  <Shield className="h-16 w-16 text-zinc-500 dark:text-zinc-400" />
                </div>
              </div>

              {/* Edit Button */}
              <Link
                href="/profile/edit"
                className="flex h-10 items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                <Settings className="h-4 w-4" />
                {t('editProfile')}
              </Link>
            </div>

            {/* Name and Title */}
            <div className="mt-4">
              <h1 className="text-3xl font-bold text-black dark:text-zinc-50">{t('administrator')}</h1>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{t('adminRole')}</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Section */}
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">{t('about')}</h2>
              <p className="text-zinc-700 dark:text-zinc-300">{t('adminProfileDescription')}</p>
            </div>

            {/* Contact Information */}
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h2 className="mb-4 text-xl font-semibold text-black dark:text-zinc-50">{t('contactInfo')}</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 text-zinc-500 dark:text-zinc-400" />
                  <div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('email')}</p>
                    <p className="text-black dark:text-zinc-50">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900">
              <h3 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">{t('quickActions')}</h3>
              <div className="space-y-2">
                <Link
                  href="/profile/edit"
                  className="block w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-center text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  {t('editProfile')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
