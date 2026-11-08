import { redirect } from '@/i18n/routing';
import {
  getServerUser,
  getServerCandidateProfile,
  getServerEmployerProfile,
  getServerResumes,
  getServerVacancies,
} from '@/src/lib/server-api';
import { CandidateProfileView } from '@/components/profile/CandidateProfileView';
import { EmployerProfileView } from '@/components/profile/EmployerProfileView';
import { AdminProfileView } from '@/components/profile/AdminProfileView';
import { UserRole } from '@/src/consts/roles';
import { getLocale } from 'next-intl/server';

export default async function ProfilePage({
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

  if (role === UserRole.CANDIDATE) {
    const [profile, resumes] = await Promise.all([
      getServerCandidateProfile(locale),
      getServerResumes(),
    ]);
    return <CandidateProfileView profile={profile} user={user} resumes={resumes} />;
  }

  if (role === UserRole.EMPLOYER) {
    const [profile, vacancies] = await Promise.all([
      getServerEmployerProfile(locale),
      getServerVacancies(locale),
    ]);
    return <EmployerProfileView profile={profile} user={user} vacancies={vacancies} />;
  }

  if (role === UserRole.ADMIN) {
    return <AdminProfileView user={user} />;
  }

  redirect({ href: '/', locale });
  return null;
}
