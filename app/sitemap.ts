import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of routing.locales) {
    entries.push(
      {
        url: `${baseUrl}/${locale}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 1,
      },
      {
        url: `${baseUrl}/${locale}/vacancies`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/${locale}/terms`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.3,
      },
    );
  }

  return entries;
}
