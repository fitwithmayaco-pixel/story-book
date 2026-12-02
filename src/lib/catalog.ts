import demoCatalog from '../data/demo-catalog.json';
import { supabase } from './supabase';
import type {
  AgeGroup,
  Banner,
  Book,
  BookPreview,
  Bundle,
  Category,
  Coupon,
  Genre,
  Review,
  SiteSettings,
  Testimonial,
} from './types';

export interface CatalogData {
  ageGroups: AgeGroup[];
  categories: Category[];
  genres: Genre[];
  categoryGenres: { category_id: string; genre_id: string }[];
  books: Book[];
  bookGenres: { book_id: string; genre_id: string }[];
  bookPreviews: BookPreview[];
  bundles: Bundle[];
  bundleBooks: { bundle_id: string; book_id: string }[];
  testimonials: Testimonial[];
  banners: Banner[];
  coupons: Coupon[];
  settings: SiteSettings;
  ratings: Record<string, { average_rating: number; review_count: number }>;
  source: 'supabase' | 'demo';
}

const DEFAULT_SETTINGS: SiteSettings = {
  announcement: {
    enabled: true,
    text: 'Welcome to StoryNest Books — Instant PDF & EPUB downloads via Gumroad. Use code WELCOME20 for 20% off!',
    link: '/books',
    code: 'WELCOME20',
  },
  hero: {
    eyebrow: 'Welcome to StoryNest Books',
    headline: 'A World of Stories for Everyone',
    subheadline:
      'Discover a magical collection of original digital storybooks — from cosy bedtime tales and thrilling adventures to heartwarming romance and gothic mystery.',
    cta_label: 'Explore Books',
    cta_url: '/books',
    secondary_label: 'Browse Free Books',
    secondary_url: '/free-books',
    image: '/images/site/hero.jpg',
  },
  store: {
    brand_name: 'StoryNest Books',
    tagline: 'Every Age. Every Imagination. Every Story.',
    gumroad_store_url: 'https://storynestbooks.gumroad.com',
    support_email: 'hello@storynestbooks.com',
  },
};

function buildDemoCatalog(): CatalogData {
  const raw = demoCatalog as Record<string, unknown>;
  const bookGenres = (raw.bookGenres as { book_id: string; genre_id: string }[]) || [];
  const bundleBooks = (raw.bundleBooks as { bundle_id: string; book_id: string }[]) || [];
  const rawBooks = (raw.books as Book[]) || [];
  const rawBundles = (raw.bundles as Bundle[]) || [];

  const genreMap = new Map<string, string[]>();
  for (const bg of bookGenres) {
    const arr = genreMap.get(bg.book_id) || [];
    arr.push(bg.genre_id);
    genreMap.set(bg.book_id, arr);
  }

  const bundleMap = new Map<string, string[]>();
  for (const bb of bundleBooks) {
    const arr = bundleMap.get(bb.bundle_id) || [];
    arr.push(bb.book_id);
    bundleMap.set(bb.bundle_id, arr);
  }

  const books = rawBooks.map((b) => ({
    ...b,
    genre_ids: genreMap.get(b.id) || [],
    average_rating: 4.8,
    review_count: 1,
  }));

  const bundles = rawBundles.map((b) => ({
    ...b,
    book_ids: bundleMap.get(b.id) || [],
  }));

  return {
    ageGroups: (raw.ageGroups as AgeGroup[]) || [],
    categories: (raw.categories as Category[]) || [],
    genres: (raw.genres as Genre[]) || [],
    categoryGenres: (raw.categoryGenres as { category_id: string; genre_id: string }[]) || [],
    books,
    bookGenres,
    bookPreviews: (raw.bookPreviews as BookPreview[]) || [],
    bundles,
    bundleBooks,
    testimonials: (raw.testimonials as Testimonial[]) || [],
    banners: (raw.banners as Banner[]) || [],
    coupons: (raw.coupons as Coupon[]) || [],
    settings: (raw.settings as SiteSettings) || DEFAULT_SETTINGS,
    ratings: {},
    source: 'demo',
  };
}

export const DEMO_CATALOG = buildDemoCatalog();

export async function fetchCatalog(): Promise<CatalogData> {
  if (!supabase) return DEMO_CATALOG;

  try {
    const [
      ageRes,
      catRes,
      genreRes,
      catGenreRes,
      bookRes,
      bookGenreRes,
      previewRes,
      bundleRes,
      bundleBookRes,
      testRes,
      bannerRes,
      couponRes,
      settingRes,
      ratingRes,
    ] = await Promise.all([
      supabase.from('age_groups').select('*').order('display_order'),
      supabase.from('categories').select('*').order('display_order'),
      supabase.from('genres').select('*').order('display_order'),
      supabase.from('category_genres').select('*'),
      supabase.from('books').select('*').eq('status', 'published').order('published_at', { ascending: false }),
      supabase.from('book_genres').select('*'),
      supabase.from('book_previews').select('*').order('display_order'),
      supabase.from('bundles').select('*').eq('status', 'published').order('display_order'),
      supabase.from('bundle_books').select('*'),
      supabase.from('testimonials').select('*').eq('active', true).order('display_order'),
      supabase.from('banners').select('*').eq('active', true).order('display_order'),
      supabase.from('coupons').select('*').eq('active', true).eq('show_on_site', true),
      supabase.from('site_settings').select('*'),
      supabase.from('book_ratings').select('*'),
    ]);

    if (bookRes.error || !bookRes.data) {
      return DEMO_CATALOG;
    }

    const ratings: Record<string, { average_rating: number; review_count: number }> = {};
    for (const r of (ratingRes.data || []) as { book_id: string; average_rating: number; review_count: number }[]) {
      ratings[r.book_id] = { average_rating: Number(r.average_rating), review_count: r.review_count };
    }

    const bookGenres = (bookGenreRes.data || []) as { book_id: string; genre_id: string }[];
    const genreMap = new Map<string, string[]>();
    for (const bg of bookGenres) {
      const arr = genreMap.get(bg.book_id) || [];
      arr.push(bg.genre_id);
      genreMap.set(bg.book_id, arr);
    }

    const bundleBooks = (bundleBookRes.data || []) as { bundle_id: string; book_id: string }[];
    const bundleMap = new Map<string, string[]>();
    for (const bb of bundleBooks) {
      const arr = bundleMap.get(bb.bundle_id) || [];
      arr.push(bb.book_id);
      bundleMap.set(bb.bundle_id, arr);
    }

    const settings: SiteSettings = { ...DEFAULT_SETTINGS };
    for (const row of (settingRes.data || []) as { key: string; value: unknown }[]) {
      (settings as Record<string, unknown>)[row.key] = row.value;
    }

    const books = (bookRes.data as Book[]).map((b) => ({
      ...b,
      price: Number(b.price),
      sale_price: b.sale_price !== null ? Number(b.sale_price) : null,
      genre_ids: genreMap.get(b.id) || [],
      average_rating: ratings[b.id]?.average_rating ?? null,
      review_count: ratings[b.id]?.review_count ?? 0,
    }));

    const bundles = ((bundleRes.data || []) as Bundle[]).map((b) => ({
      ...b,
      price: Number(b.price),
      sale_price: b.sale_price !== null ? Number(b.sale_price) : null,
      book_ids: bundleMap.get(b.id) || [],
    }));

    return {
      ageGroups: (ageRes.data || []) as AgeGroup[],
      categories: (catRes.data || []) as Category[],
      genres: (genreRes.data || []) as Genre[],
      categoryGenres: (catGenreRes.data || []) as { category_id: string; genre_id: string }[],
      books,
      bookGenres,
      bookPreviews: (previewRes.data || []) as BookPreview[],
      bundles,
      bundleBooks,
      testimonials: (testRes.data || []) as Testimonial[],
      banners: (bannerRes.data || []) as Banner[],
      coupons: (couponRes.data || []) as Coupon[],
      settings,
      ratings,
      source: 'supabase',
    };
  } catch {
    return DEMO_CATALOG;
  }
}

export async function fetchBookReviews(bookId: string): Promise<Review[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('reviews')
    .select('*')
    .eq('book_id', bookId)
    .order('created_at', { ascending: false });
  return (data || []) as Review[];
}

export function isFreeBook(item: { price: number; sale_price: number | null; is_free?: boolean }): boolean {
  return Boolean(item.is_free) || effectivePrice(item) <= 0;
}

export function formatPrice(amount: number | null | undefined): string {
  if (!amount || amount <= 0) return 'Free';
  return `$${Number(amount).toFixed(2)}`;
}

export function effectivePrice(item: { price: number; sale_price: number | null }): number {
  return item.sale_price !== null && item.sale_price < item.price ? item.sale_price : item.price;
}

export function trackAndOpenGumroad(params: {
  bookId?: string | null;
  bundleId?: string | null;
  gumroadUrl: string | null;
  source?: string;
}) {
  const url = params.gumroadUrl || 'https://storynestbooks.gumroad.com';
  if (supabase && (params.bookId || params.bundleId)) {
    void supabase.rpc('track_click', {
      p_book_id: params.bookId ?? null,
      p_bundle_id: params.bundleId ?? null,
      p_source: params.source ?? 'website',
    });
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
