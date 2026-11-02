import { redirect } from '@/i18n/routing';
import {
  getServerUser,
  getServerCandidateProfile,
  getServerResumes,
} from '@/src/lib/server-api';
import { CandidateProfileView } from '@/components/profile/CandidateProfileView';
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
    redirect({ href: '/profile/edit', locale });
    return null;
  }

  if (role === UserRole.ADMIN) {
    return <AdminProfileView user={user} />;
  }

  redirect({ href: '/', locale });
  return null;
}
