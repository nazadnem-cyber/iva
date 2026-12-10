// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITE = process.env.SITE_URL || 'https://ivaviva.ru';

// /cases/ only makes it into the sitemap after the first real case is added.
const root = dirname(fileURLToPath(import.meta.url));
let hasCases = false;
try {
  hasCases = readdirSync(join(root, 'src/content/cases')).some((file) => /\.(md|mdx)$/i.test(file));
} catch {
  hasCases = false;
}

export default defineConfig({
  site: SITE,
  base: process.env.SITE_BASE || '/',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  prefetch: true,
  // Старые адреса объединённых услуг — отдельные страницы с meta refresh,
  // canonical и noindex: src/pages/services/promotion.astro и content-management.astro.
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      // Service and legal pages that should not compete in search results.
      // An empty case collection stays out of the sitemap until it has entries.
      filter: (page) =>
        !page.includes('/admin') &&
        !/\/404\/?$/.test(page) &&
        !/\/privacy\/?$/.test(page) &&
        !/\/services\/(promotion|content-management)\/?$/.test(page) &&
        (hasCases || !/\/cases(\/|$)/.test(page)),
      serialize(item) {
        const path = new URL(item.url).pathname;
        const isHome = path === '/' || path === '';
        const isServices = path.includes('/services');
        const isNews = path.includes('/news');
        const isCases = path.includes('/cases');
        const changefreq = /** @type {any} */ (isHome || isNews ? 'weekly' : 'monthly');

        return {
          ...item,
          changefreq,
          priority: isHome ? 1 : isServices ? 0.9 : isCases ? 0.7 : isNews ? 0.7 : 0.6,
        };
      },
    }),
  ],
});
