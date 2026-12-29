import { buildSitemap } from '@chirag127/oriz-seo';
import type { MetadataRoute } from 'next';
import { PLAY_TOOLS } from '@/lib/registry';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(
    [
      { path: '', priority: 1 },
      ...PLAY_TOOLS.map((tool) => ({ path: `${tool.slug}/`, priority: 0.8 })),
      { path: 'privacy/', priority: 0.3 },
    ],
    { baseUrl: 'https://oriz.in/play/' },
  );
}
