/** Writes public/sitemap.xml from the routes and the recipe catalogue. Run: npm run sitemap */
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { catalogue } from '../src/api/catalogue';

const PAGES = ['', 'plan', 'scan', 'recipes', 'fitness', 'workouts', 'arab-cuisine', 'videos', 'markets', 'chefs', 'films', 'academy', 'drinks', 'sauces', 'shorts', 'magazines', 'about', 'privacy', 'terms', 'donate'];
test('sitemap', async () => {
  const urls = [...PAGES, ...(await catalogue()).map((e) => `recipe/${e.item.id}`)];
  const xml = urls.map((u) => `  <url><loc>https://www.zaytoun.online/${u}</loc></url>`).join('\n');
  writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`);
});
