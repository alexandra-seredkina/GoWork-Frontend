import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

  const disallowPaths: string[] = [];

  for (const locale of routing.locales) {
    disallowPaths.push(`/${locale}/resumes`);
    disallowPaths.push(`/${locale}/resumes/`);
    disallowPaths.push(`/${locale}/profile`);
    disallowPaths.push(`/${locale}/applications`);
    disallowPaths.push(`/${locale}/my-vacancies`);
    disallowPaths.push(`/${locale}/candidates`);
  }

  return {
    rules: [
      {
        userAgent: '*',
        disallow: disallowPaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
