import { redirect } from '@/i18n/routing';
import {
  getServerUser,
  getServerCandidateProfile,
  getServerEmployerProfile,
} from '@/src/lib/server-api';
import { ProfileEditPage } from '@/components/profile/ProfileEditPage';
import { UserRole } from '@/src/consts/roles';
import { getLocale } from 'next-intl/server';
import type { Currency } from '@/src/types/resume';

export default async function EditProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: paramLocale } = await params;
  const locale = paramLocale || (await getLocale()) || 'en';

  const user = await getServerUser();

  if (!user) {
    redirect({ href: '/login', locale });
    return null;
  }

  const role = user.role;
  let profile = null;

  if (role === UserRole.CANDIDATE) {
    profile = await getServerCandidateProfile(locale);
  } else if (role === UserRole.EMPLOYER) {
    profile = await getServerEmployerProfile(locale);
  }

  return (
    <ProfileEditPage
      user={{
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        currency: user.currency as Currency | undefined,
        language: user.language,
      }}
      profile={profile}
      role={role}
    />
  );
}
