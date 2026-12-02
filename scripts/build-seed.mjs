// Generates: supabase/seed.sql, typographic placeholder covers, preview page images and the demo catalog JSON.
// Run with: npm run seed:build
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ageGroups, categories, genres, homepageGenres, books, bundles, testimonials, GUMROAD_BASE } from './catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p, c) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), c); };

const esc = (s) => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (n) => (n == null ? 'null' : Number(n).toFixed(2));
const arr = (a) => `array[${a.map(esc).join(',')}]::text[]`;

function wrap(text, max) {
  const words = text.split(/\s+/); const lines = []; let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max) { lines.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// ------------------------------------------------------------------ covers
const motifs = {
  stars: (a) => [...Array(14)].map((_, i) => `<circle cx="${40 + ((i * 97) % 520)}" cy="${280 + ((i * 53) % 260)}" r="${2 + (i % 3)}" fill="${a}" opacity=".85"/>`).join('') +
    `<path d="M300 430 l18 40 44 4 -33 29 10 43 -39 -23 -39 23 10 -43 -33 -29 44 -4z" fill="${a}"/>`,
  moon: (a) => `<circle cx="300" cy="470" r="110" fill="${a}" opacity=".95"/><circle cx="345" cy="440" r="100" fill="url(#bg)"/>`,
  sun: (a) => `<circle cx="300" cy="480" r="95" fill="${a}"/>` + [...Array(12)].map((_, i) => `<rect x="296" y="335" width="8" height="40" rx="4" fill="${a}" transform="rotate(${i * 30} 300 480)"/>`).join(''),
  wave: (a) => `<path d="M0 520 C100 440 200 600 300 520 S500 440 600 520 V900 H0Z" fill="${a}" opacity=".35"/><path d="M0 570 C120 500 220 640 320 570 S520 500 600 570 V900 H0Z" fill="${a}" opacity=".55"/>`,
  tree: (a) => `<rect x="285" y="470" width="30" height="140" fill="${a}" opacity=".9"/><circle cx="300" cy="430" r="110" fill="${a}" opacity=".7"/><circle cx="230" cy="470" r="70" fill="${a}" opacity=".6"/><circle cx="370" cy="470" r="70" fill="${a}" opacity=".6"/>`,
  heart: (a) => `<path d="M300 600 C120 480 180 340 300 420 C420 340 480 480 300 600Z" fill="${a}"/>`,
  cloud: (a) => `<g fill="${a}"><circle cx="240" cy="480" r="60"/><circle cx="310" cy="450" r="80"/><circle cx="380" cy="490" r="55"/><rect x="180" y="480" width="260" height="60" rx="30"/></g>`,
  key: (a) => `<g fill="none" stroke="${a}" stroke-width="18"><circle cx="300" cy="400" r="60"/><path d="M300 460 V640 M300 580 h50 M300 620 h40"/></g>`,
  planet: (a) => `<circle cx="300" cy="470" r="90" fill="${a}"/><ellipse cx="300" cy="470" rx="170" ry="34" fill="none" stroke="${a}" stroke-width="10" opacity=".8"/>`,
  leaf: (a) => `<path d="M300 360 C420 420 420 580 300 640 C180 580 180 420 300 360Z" fill="${a}" opacity=".9"/><path d="M300 380 V640" stroke="url(#bg)" stroke-width="6"/>`,
  letter: (a) => `<rect x="170" y="400" width="260" height="170" rx="10" fill="${a}"/><path d="M170 405 L300 500 L430 405" fill="none" stroke="url(#bg)" stroke-width="8"/>`,
  eye: (a) => `<path d="M140 480 Q300 340 460 480 Q300 620 140 480Z" fill="none" stroke="${a}" stroke-width="10"/><circle cx="300" cy="480" r="50" fill="${a}"/>`,
  rain: (a) => [...Array(22)].map((_, i) => `<line x1="${30 + i * 26}" y1="${300 + ((i * 47) % 140)}" x2="${18 + i * 26}" y2="${340 + ((i * 47) % 140)}" stroke="${a}" stroke-width="3" opacity=".6"/>`).join('') +
    `<path d="M220 640 V520 a80 80 0 0 1 160 0 V640" fill="none" stroke="${a}" stroke-width="10"/>`,
  compass: (a) => `<circle cx="300" cy="480" r="110" fill="none" stroke="${a}" stroke-width="8"/><path d="M300 380 L325 480 L300 580 L275 480Z" fill="${a}"/>`,
  phone: (a) => `<rect x="200" y="470" width="200" height="110" rx="20" fill="${a}"/><path d="M190 470 C190 400 410 400 410 470" fill="none" stroke="${a}" stroke-width="26" stroke-linecap="round"/><circle cx="300" cy="525" r="30" fill="url(#bg)"/>`,
  lighthouse: (a) => `<path d="M270 640 L285 420 H315 L330 640Z" fill="${a}"/><rect x="278" y="390" width="44" height="34" fill="${a}"/><path d="M322 400 L600 330 V470Z" fill="${a}" opacity=".25"/><path d="M278 400 L0 330 V470Z" fill="${a}" opacity=".25"/>`,
  brush: (a) => `<path d="M160 600 Q300 380 440 600" fill="none" stroke="${a}" stroke-width="22" stroke-linecap="round" opacity=".9"/><path d="M190 600 Q300 430 410 600" fill="none" stroke="#B8A5D6" stroke-width="16" stroke-linecap="round"/>`,
};

function coverSvg(b, catName) {
  const [top, bottom, accent] = b.palette;
  const lines = wrap(b.title, 16);
  const titleY = 120;
  const title = lines.map((l, i) => `<text x="300" y="${titleY + i * 62}" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-size="54" font-weight="700" fill="${accent}">${xml(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
<rect width="600" height="900" fill="url(#bg)"/>
${(motifs[b.motif] || motifs.stars)(accent)}
<path d="M0 760 Q150 700 300 740 T600 720 V900 H0Z" fill="#000" opacity=".22"/>
<rect x="22" y="22" width="556" height="856" rx="6" fill="none" stroke="${accent}" stroke-width="2" opacity=".7"/>
${title}
<text x="300" y="815" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="20" letter-spacing="6" fill="${accent}" opacity=".9">STORYNEST ORIGINALS</text>
<text x="300" y="848" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="15" letter-spacing="3" fill="${accent}" opacity=".7">${xml(catName.toUpperCase())}</text>
</svg>`;
}

function previewPage(b, page) {
  const bg = '#FFFDF8';
  if (page === 1) {
    const lines = wrap(b.title, 22);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850" width="600" height="850">
<rect width="600" height="850" fill="${bg}"/><rect x="30" y="30" width="540" height="790" fill="none" stroke="#DDAF78" stroke-width="1.5"/>
<text x="300" y="250" text-anchor="middle" font-family="Georgia, serif" font-size="18" letter-spacing="5" fill="#B8A5D6">SAMPLE PREVIEW</text>
${lines.map((l, i) => `<text x="300" y="${340 + i * 52}" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-size="42" font-weight="700" fill="#263653">${xml(l)}</text>`).join('')}
<text x="300" y="${380 + lines.length * 52}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#263653" opacity=".75">${xml(b.subtitle || 'A StoryNest Original')}</text>
<path d="M260 600 l10 20 22 2 -16 15 5 22 -21 -12 -21 12 5 -22 -16 -15 22 -2z" fill="#DDAF78" transform="translate(30 0)"/>
<text x="300" y="760" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" letter-spacing="4" fill="#263653" opacity=".6">STORYNEST BOOKS</text>
</svg>`;
  }
  const lines = wrap(b.excerpt, 46);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850" width="600" height="850">
<rect width="600" height="850" fill="${bg}"/>
<text x="300" y="90" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-size="26" fill="#263653">Chapter One</text>
<line x1="250" y1="110" x2="350" y2="110" stroke="#DDAF78" stroke-width="2"/>
${lines.map((l, i) => `<text x="60" y="${170 + i * 34}" font-family="Georgia, serif" font-size="19" fill="#2b2b2b">${xml(l)}</text>`).join('')}
<text x="300" y="790" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" letter-spacing="3" fill="#B8A5D6">SAMPLE PAGES · CONTINUE READING IN THE FULL BOOK</text>
</svg>`;
}

// ------------------------------------------------------------------ build
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const ageBySlug = Object.fromEntries(ageGroups.map((a) => [a.slug, a]));
const demo = { ageGroups: [], categories: [], genres: [], categoryGenres: [], books: [], bookGenres: [], previews: [], bundles: [], bundleBooks: [], testimonials: [] };
const uuid = (() => { let i = 0; return (prefix) => { i++; const h = i.toString(16).padStart(12, '0'); return `${prefix}-0000-4000-8000-${h}`; }; })();

const ids = { age: {}, cat: {}, genre: {}, book: {}, bundle: {} };
ageGroups.forEach((a) => (ids.age[a.slug] = uuid('a0000000')));
categories.forEach((c) => (ids.cat[c.slug] = uuid('c0000000')));
genres.forEach(([s]) => (ids.genre[s] = uuid('90000000')));
books.forEach((b) => (ids.book[b.slug] = uuid('b0000000')));
bundles.forEach((b) => (ids.bundle[b.slug] = uuid('d0000000')));

let sql = `-- =====================================================================
-- StoryNest Books — DEVELOPMENT SEED (generated by scripts/build-seed.mjs)
-- Everything here is SAMPLE DATA. Sample orders/reviews/testimonials are flagged is_sample = true.
-- =====================================================================\n\n`;

sql += `insert into public.age_groups (id, name, slug, minimum_age, maximum_age, display_order) values\n` +
  ageGroups.map((a, i) => `(${esc(ids.age[a.slug])}, ${esc(a.name)}, ${esc(a.slug)}, ${a.min}, ${a.max ?? 'null'}, ${i})`).join(',\n') + ';\n\n';
ageGroups.forEach((a, i) => demo.ageGroups.push({ id: ids.age[a.slug], name: a.name, slug: a.slug, minimum_age: a.min, maximum_age: a.max, display_order: i }));

sql += `insert into public.categories (id, name, slug, tagline, description, age_group_id, image, display_order) values\n` +
  categories.map((c, i) => `(${esc(ids.cat[c.slug])}, ${esc(c.name)}, ${esc(c.slug)}, ${esc(c.tagline)}, ${esc(c.description)}, ${esc(ids.age[c.age])}, ${esc(c.image)}, ${i})`).join(',\n') + ';\n\n';
categories.forEach((c, i) => demo.categories.push({ id: ids.cat[c.slug], name: c.name, slug: c.slug, tagline: c.tagline, description: c.description, age_group_id: ids.age[c.age], image: c.image, display_order: i, is_active: true }));

sql += `insert into public.genres (id, name, slug, display_order, show_on_homepage) values\n` +
  genres.map(([s, n], i) => `(${esc(ids.genre[s])}, ${esc(n)}, ${esc(s)}, ${i}, ${homepageGenres.includes(s)})`).join(',\n') + ';\n\n';
genres.forEach(([s, n], i) => demo.genres.push({ id: ids.genre[s], name: n, slug: s, display_order: i, show_on_homepage: homepageGenres.includes(s), description: null, image: null }));

const cg = categories.flatMap((c) => c.genres.map((g) => [ids.cat[c.slug], ids.genre[g]]));
sql += `insert into public.category_genres (category_id, genre_id) values\n` + cg.map(([c, g]) => `(${esc(c)}, ${esc(g)})`).join(',\n') + ';\n\n';
cg.forEach(([c, g]) => demo.categoryGenres.push({ category_id: c, genre_id: g }));

const now = Date.now();
const bookRows = []; const bgRows = []; const pvRows = [];
books.forEach((b, i) => {
  const cat = catBySlug[b.cat];
  let cover = `/images/covers/${b.cover || ''}`;
  if (!b.cover) {
    const file = `public/images/covers/${b.slug}.svg`;
    out(file, coverSvg(b, cat.name));
    cover = `/images/covers/${b.slug}.svg`;
  }
  [1, 2].forEach((p) => {
    out(`public/images/previews/${b.slug}-${p}.svg`, previewPage(b, p));
    pvRows.push({ id: uuid('e0000000'), book_id: ids.book[b.slug], image_path: `/images/previews/${b.slug}-${p}.svg`, caption: p === 1 ? 'Title page' : 'Opening page', display_order: p });
  });
  // newest books first: stagger published dates over the last ~60 days
  const published = new Date(now - (i % 10) * 6 * 86400000 - Math.floor(i / 10) * 86400000).toISOString();
  const seoTitle = `${b.title} — ${cat.name} ${b.price === 0 ? 'Free ' : ''}Ebook | StoryNest Books`.slice(0, 70);
  const row = {
    id: ids.book[b.slug], slug: b.slug, title: b.title, subtitle: b.subtitle || null, author_name: 'StoryNest Originals',
    description: b.description, synopsis: b.synopsis, cover_image: cover, has_pdf: true, has_epub: true,
    age_group_id: ids.age[cat.age], category_id: ids.cat[b.cat], language: 'English', page_count: b.pages,
    price: b.price, sale_price: b.sale ?? null, currency: 'USD', gumroad_url: GUMROAD_BASE + b.slug, gumroad_product_id: null,
    whats_included: b.included, status: 'published', is_featured: !!b.featured, is_bestseller: !!b.bestseller, is_sample: true,
    seo_title: seoTitle, meta_description: b.description.slice(0, 158), og_image: cover, click_count: 0, published_at: published,
    created_at: published, updated_at: published,
  };
  bookRows.push(row); demo.books.push(row);
  b.genres.forEach((g) => { bgRows.push([ids.book[b.slug], ids.genre[g]]); demo.bookGenres.push({ book_id: ids.book[b.slug], genre_id: ids.genre[g] }); });
});
demo.previews = pvRows;

sql += `insert into public.books (id, slug, title, subtitle, author_name, description, synopsis, cover_image, has_pdf, has_epub, age_group_id, category_id, language, page_count, price, sale_price, currency, gumroad_url, whats_included, status, is_featured, is_bestseller, is_sample, seo_title, meta_description, og_image, published_at, created_at) values\n` +
  bookRows.map((r) => `(${esc(r.id)}, ${esc(r.slug)}, ${esc(r.title)}, ${esc(r.subtitle)}, ${esc(r.author_name)}, ${esc(r.description)}, ${esc(r.synopsis)}, ${esc(r.cover_image)}, true, true, ${esc(r.age_group_id)}, ${esc(r.category_id)}, 'English', ${r.page_count}, ${num(r.price)}, ${num(r.sale_price)}, 'USD', ${esc(r.gumroad_url)}, ${arr(r.whats_included)}, 'published', ${r.is_featured}, ${r.is_bestseller}, true, ${esc(r.seo_title)}, ${esc(r.meta_description)}, ${esc(r.og_image)}, ${esc(r.published_at)}, ${esc(r.created_at)})`).join(',\n') + ';\n\n';

sql += `insert into public.book_genres (book_id, genre_id) values\n` + bgRows.map(([b, g]) => `(${esc(b)}, ${esc(g)})`).join(',\n') + ';\n\n';
sql += `insert into public.book_previews (id, book_id, image_path, caption, display_order) values\n` +
  pvRows.map((p) => `(${esc(p.id)}, ${esc(p.book_id)}, ${esc(p.image_path)}, ${esc(p.caption)}, ${p.display_order})`).join(',\n') + ';\n\n';

// bundles
sql += `insert into public.bundles (id, slug, title, description, cover_image, price, sale_price, gumroad_url, status, is_sample, display_order) values\n` +
  bundles.map((b, i) => `(${esc(ids.bundle[b.slug])}, ${esc(b.slug)}, ${esc(b.title)}, ${esc(b.description)}, ${esc('/images/covers/' + b.cover)}, ${num(b.price)}, ${num(b.sale)}, ${esc(GUMROAD_BASE + b.slug)}, 'published', true, ${i})`).join(',\n') + ';\n\n';
sql += `insert into public.bundle_books (bundle_id, book_id) values\n` +
  bundles.flatMap((b) => b.books.map((s) => `(${esc(ids.bundle[b.slug])}, ${esc(ids.book[s])})`)).join(',\n') + ';\n\n';
bundles.forEach((b, i) => {
  demo.bundles.push({ id: ids.bundle[b.slug], slug: b.slug, title: b.title, description: b.description, cover_image: '/images/covers/' + b.cover, price: b.price, sale_price: b.sale, currency: 'USD', gumroad_url: GUMROAD_BASE + b.slug, status: 'published', is_sample: true, display_order: i });
  b.books.forEach((s) => demo.bundleBooks.push({ bundle_id: ids.bundle[b.slug], book_id: ids.book[s] }));
});

// testimonials (clearly labelled sample)
sql += `insert into public.testimonials (author_name, author_location, quote, rating, is_sample, display_order) values\n` +
  testimonials.map((t, i) => `(${esc(t.name)}, ${esc(t.location)}, ${esc(t.quote)}, ${t.rating}, true, ${i})`).join(',\n') + ';\n\n';
testimonials.forEach((t, i) => demo.testimonials.push({ id: `t${i}`, author_name: t.name, author_location: t.location, quote: t.quote, rating: t.rating, is_sample: true, active: true, display_order: i }));

// sample reviews (approved, flagged sample)
const sampleReviews = [
  ['the-little-fox-and-the-moonlit-meadow', 5, 'Sample review — placeholder text showing how an approved review appears on the book page.'],
  ['the-little-fox-and-the-moonlit-meadow', 4, 'Sample review — replace with real customer feedback. Reviews are moderated in Admin → Reviews.'],
  ['the-haunted-mansion-on-raven-hill', 5, 'Sample review — demonstrates the rating summary and review list layout.'],
  ['whispers-of-love', 5, 'Sample review — development data only, not a real customer.'],
  ['the-map-of-whispering-isles', 5, 'Sample review — development data only, not a real customer.'],
];
sql += `insert into public.reviews (book_id, reviewer_name, rating, review_text, approval_status, is_sample) values\n` +
  sampleReviews.map(([s, r, t]) => `(${esc(ids.book[s])}, 'Sample Reviewer', ${r}, ${esc(t)}, 'approved', true)`).join(',\n') + ';\n\n';
demo.reviews = sampleReviews.map(([s, r, t], i) => ({ id: `r${i}`, book_id: ids.book[s], reviewer_name: 'Sample Reviewer', rating: r, review_text: t, approval_status: 'approved', is_sample: true, created_at: new Date(now - i * 86400000).toISOString() }));

// sample orders for analytics (flagged)
const paid = books.filter((b) => b.price > 0);
const orderLines = [];
for (let i = 0; i < 18; i++) {
  const b = paid[(i * 7) % paid.length];
  const unit = b.sale ?? b.price;
  const created = new Date(now - ((i * 37) % 29) * 86400000 - i * 3600000).toISOString();
  const oid = uuid('f0000000');
  orderLines.push(`insert into public.orders (id, order_number, customer_email, customer_name, subtotal, discount, total, currency, payment_provider, payment_status, payment_reference, is_sample, created_at)
  values (${esc(oid)}, ${esc('SAMPLE-' + String(1001 + i))}, ${esc(`sample.customer${i + 1}@example.com`)}, ${esc('Sample Customer ' + (i + 1))}, ${num(unit)}, 0, ${num(unit)}, 'USD', 'sample', 'paid', ${esc('sample-ref-' + (i + 1))}, true, ${esc(created)});
insert into public.order_items (order_id, book_id, product_title_snapshot, unit_price, quantity) values (${esc(oid)}, ${esc(ids.book[b.slug])}, ${esc(b.title)}, ${num(unit)}, 1);`);
}
sql += `-- Sample orders (is_sample = true) so analytics charts render in development\n` + orderLines.join('\n') + '\n\n';

// coupons
sql += `insert into public.coupons (code, description, discount_type, discount_value, show_on_site, active) values
('WELCOME10', 'Sample promo: 10% off your first book (create the matching offer code in Gumroad).', 'percent', 10, true, true);\n\n`;

// banners
sql += `insert into public.banners (title, subtitle, image, link_url, link_label, placement, display_order) values
('Bundle & Save up to 35%', 'Hand-picked collections for every age — one checkout, lots of stories.', '/images/site/og-default.jpg', '/bundles', 'Shop Bundles', 'home_promo', 0);\n\n`;

// settings
const settings = {
  announcement: { enabled: true, text: '✨ New: free storybooks for every age — download instantly!', link_label: 'Browse free books', link_url: '/free-books' },
  hero: {
    eyebrow: 'Welcome to', headline: 'StoryNest Books', subheadline: 'A World of Stories for Everyone',
    body: 'Discover a magical collection of original storybooks — from enchanting bedtime tales to thrilling adventures, heartwarming romance, chilling horror and beyond.',
    cta_label: 'Explore Books', cta_url: '/books', secondary_cta_label: 'Free Books', secondary_cta_url: '/free-books', image: '/images/site/hero.jpg',
  },
  sections: {
    featured: { enabled: true, title: 'Featured Books' }, bestsellers: { enabled: true, title: 'Best Sellers' },
    new_releases: { enabled: true, title: 'New Releases' }, genres: { enabled: true, title: 'Browse by Genre' },
    free: { enabled: true, title: 'Free Storybook Collection' }, bundles: { enabled: true, title: 'Special Book Bundles' },
    why: { enabled: true, title: 'Why Choose StoryNest Books?' }, testimonials: { enabled: true, title: 'What Readers Say' },
    newsletter: { enabled: true, title: 'Join the StoryNest Community', text: 'Get new releases, special offers and exclusive free stories straight to your inbox.' },
  },
  why_choose: [
    { icon: 'download', title: 'Instant Download', text: 'Get your book seconds after checkout.' },
    { icon: 'tablet', title: 'Read Anywhere', text: 'PDF & EPUB for phones, tablets and e-readers.' },
    { icon: 'gem', title: 'Premium Quality', text: 'Original, carefully edited stories.' },
    { icon: 'library', title: 'Multiple Genres', text: 'From fairy tales to thrillers.' },
    { icon: 'users', title: 'For All Ages', text: 'Little readers to grown-ups.' },
  ],
  store: {
    contact_email: 'hello@storynestbooks.com', gumroad_store_url: 'https://storynestbooks.gumroad.com',
    open_in_new_tab: true, direct_checkout: true, currency: 'USD',
    social: { instagram: 'https://instagram.com/', tiktok: 'https://tiktok.com/', pinterest: 'https://pinterest.com/', facebook: 'https://facebook.com/', youtube: 'https://youtube.com/' },
  },
};
sql += `insert into public.site_settings (key, value) values\n` +
  Object.entries(settings).map(([k, v]) => `(${esc(k)}, ${esc(JSON.stringify(v))}::jsonb)`).join(',\n') + ';\n';
demo.settings = settings;
demo.coupons = [{ id: 'cp1', code: 'WELCOME10', description: 'Sample promo: 10% off your first book.', discount_type: 'percent', discount_value: 10, show_on_site: true, active: true, expiry_date: null }];
demo.banners = [{ id: 'bn1', title: 'Bundle & Save up to 35%', subtitle: 'Hand-picked collections for every age — one checkout, lots of stories.', image: '/images/site/og-default.jpg', link_url: '/bundles', link_label: 'Shop Bundles', placement: 'home_promo', active: true, display_order: 0 }];

out('supabase/seed.sql', sql);
out('src/data/demo-catalog.json', JSON.stringify(demo));
console.log(`Seed built: ${books.length} books, ${bundles.length} bundles, ${pvRows.length} previews.`);
if (!existsSync(join(root, 'public/images/site/hero.jpg'))) console.warn('Warning: hero image missing');
