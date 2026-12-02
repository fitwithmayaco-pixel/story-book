import fs from 'node:fs';
import path from 'node:path';

const siteUrl = process.env.SITE_URL || 'https://storynestbooks.com';
const demo = JSON.parse(fs.readFileSync(path.resolve('src/data/demo-catalog.json'), 'utf8'));

const staticPaths = [
  '/',
  '/books',
  '/bestsellers',
  '/new-releases',
  '/free-books',
  '/bundles',
  '/about',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
  '/refund-policy',
];

const dynamicPaths = [
  ...demo.categories.map((c) => `/category/${c.slug}`),
  ...demo.genres.map((g) => `/genre/${g.slug}`),
  ...demo.books.map((b) => `/book/${b.slug}`),
];

const urls = [...staticPaths, ...dynamicPaths]
  .map((p) => `  <url><loc>${siteUrl}${p}</loc><changefreq>weekly</changefreq></url>`)
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

fs.writeFileSync(path.resolve('public/sitemap.xml'), xml);
console.log(`Generated public/sitemap.xml with ${staticPaths.length + dynamicPaths.length} URLs.`);
