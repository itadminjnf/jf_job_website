import type { MetadataRoute } from 'next';
import { getAllJobs } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://jobs.jacksonandfrank.com'
  ).replace(/\/+$/, '');

  // 1. Core Static Pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/vacancies`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },

  ];

  // 2. Dynamic Vacancies from API
  let jobRoutes: MetadataRoute.Sitemap = [];
  try {
    const jobs = await getAllJobs({ itemsPerPage: 100 });
    jobRoutes = jobs.map((job) => ({
      url: `${baseUrl}/vacancies/${job.slug || job.id}`,
      lastModified: job.dateTimestamp ? new Date(job.dateTimestamp) : new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.error('[Sitemap] Could not fetch live jobs for sitemap:', error);
  }

  return [...staticRoutes, ...jobRoutes];
}
