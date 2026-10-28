import { redirect } from '@/i18n/routing';
import { getServerUser } from '@/src/lib/server-api';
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

  if (user.role === UserRole.ADMIN) {
    return <AdminProfileView user={user} />;
  }

  redirect({ href: '/profile/edit', locale });
  return null;
}
