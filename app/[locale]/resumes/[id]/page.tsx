import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/routing';
import { getServerUser, getServerResume } from '@/src/lib/server-api';
import { ResumeView } from '@/components/resume/ResumeView';

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function ResumeViewPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const user = await getServerUser();

  if (!user) {
    redirect({ href: '/login', locale });
    return null;
  }

  const resume = await getServerResume(id, locale);

  if (!resume) {
    notFound();
  }

  const isOwner = resume.userId === user.id;

  return <ResumeView resume={resume} isOwner={isOwner} />;
}
