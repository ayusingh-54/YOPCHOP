import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/config';
import { PACKS } from '@/lib/packs';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/install', '/terms', ...PACKS.map((p) => `/packs/${p.id}`)].map((p) => ({ url: `${siteUrl()}${p}` }));
}
