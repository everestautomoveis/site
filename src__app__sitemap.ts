import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { articles } from '@/content/blog';
import { getStock } from '@/lib/revendamais/stock';

export const revalidate = 1800;

/** Sitemap dinâmico: só contém veículos presentes no feed na última sincronização. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stock = await getStock();
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: site.url, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${site.url}/estoque`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${site.url}/sobre`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${site.url}/blog`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${site.url}/contato`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${site.url}/politica-de-privacidade`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${site.url}/politica-de-cookies`, changeFrequency: 'yearly', priority: 0.2 },
  ];
  const makes = [...new Set(stock.vehicles.map((v) => v.makeSlug))].map((m) => ({
    url: `${site.url}/estoque?marca=${m}`,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }));
  const vehicles = stock.vehicles.map((v) => {
    const updated = v.updatedAt ? new Date(v.updatedAt) : null;
    return {
      url: `${site.url}/estoque/${v.slug}`,
      lastModified: updated && !Number.isNaN(updated.getTime()) ? updated : undefined,
      changeFrequency: 'daily' as const,
      priority: 0.8,
      images: v.images.slice(0, 3),
    };
  });
  const posts = articles.map((a) => ({
    url: `${site.url}/blog/${a.slug}`,
    lastModified: new Date(a.updatedAt ?? a.publishedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  return [...staticPages, ...makes, ...vehicles, ...posts];
}
