import { useMemo, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useCatalog } from '../lib/CatalogContext';
import { useSEO } from '../lib/seo';
import { effectivePrice, isFreeBook } from '../lib/catalog';
import { BookCard } from '../components/BookCard';
import { SamplePreviewModal } from '../components/SamplePreviewModal';
import { FreeReaderModal } from '../components/FreeReaderModal';
import type { Book } from '../lib/types';

type ShopMode = 'all' | 'category' | 'genre' | 'bestsellers' | 'new' | 'free';

const PAGE_SIZE = 12;

export function ShopPage({ mode = 'all' }: { mode?: ShopMode }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { catalog } = useCatalog();
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const [freeBook, setFreeBook] = useState<Book | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = searchParams.get('q') || '';
  const selectedCat = searchParams.get('cat') || (mode === 'category' ? slug || '' : '');
  const selectedGenre = searchParams.get('genre') || (mode === 'genre' ? slug || '' : '');
  const selectedAge = searchParams.get('age') || '';
  const priceFilter = searchParams.get('price') || '';
  const sortBy = searchParams.get('sort') || (mode === 'bestsellers' ? 'popular' : 'newest');
  const page = Math.max(1, Number(searchParams.get('page') || '1'));

  const activeCategory = catalog.categories.find((c) => c.slug === (mode === 'category' ? slug : selectedCat));
  const activeGenre = catalog.genres.find((g) => g.slug === (mode === 'genre' ? slug : selectedGenre));

  const pageMeta = useMemo(() => {
    if (mode === 'category' && activeCategory) {
      return {
        title: activeCategory.name,
        subtitle: activeCategory.description || activeCategory.tagline || '',
      };
    }
    if (mode === 'genre' && activeGenre) {
      return {
        title: `${activeGenre.name} Books`,
        subtitle: `Explore original ${activeGenre.name.toLowerCase()} digital storybooks in PDF and EPUB.`,
      };
    }
    if (mode === 'bestsellers') {
      return {
        title: 'Best Sellers',
        subtitle: 'Our most-loved storybooks across every age group.',
      };
    }
    if (mode === 'new') {
      return {
        title: 'New Releases',
        subtitle: 'Freshly published digital storybooks ready for instant download.',
      };
    }
    if (mode === 'free') {
      return {
        title: 'Free Storybook Collection',
        subtitle: 'Download selected original StoryNest ebooks for free on Gumroad.',
      };
    }
    return {
      title: 'All Books',
      subtitle: 'Discover original digital storybooks in PDF and EPUB for every age and imagination.',
    };
  }, [mode, activeCategory, activeGenre]);

  useSEO({
    title: pageMeta.title,
    description: pageMeta.subtitle,
  });

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const catMap = new Map(catalog.categories.map((c) => [c.slug, c.id]));
    const ageMap = new Map(catalog.ageGroups.map((a) => [a.slug, a.id]));
    const genreMap = new Map(catalog.genres.map((g) => [g.slug, g.id]));

    let list = catalog.books.filter((b) => {
      if (mode === 'bestsellers' && !b.is_bestseller) return false;
      if (mode === 'free' && !isFreeBook(b)) return false;

      const catSlug = mode === 'category' ? slug || '' : selectedCat;
      if (catSlug && b.category_id !== catMap.get(catSlug)) return false;

      const genreSlug = mode === 'genre' ? slug || '' : selectedGenre;
      if (genreSlug) {
        const gId = genreMap.get(genreSlug);
        if (!gId || !b.genre_ids?.includes(gId)) return false;
      }

      if (selectedAge && b.age_group_id !== ageMap.get(selectedAge)) return false;

      const p = effectivePrice(b);
      if (priceFilter === 'free' && p > 0) return false;
      if (priceFilter === 'under5' && (p <= 0 || p >= 5)) return false;
      if (priceFilter === '5to10' && (p < 5 || p > 10)) return false;

      if (q) {
        const hay = `${b.title} ${b.subtitle || ''} ${b.author_name} ${b.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return effectivePrice(a) - effectivePrice(b);
      if (sortBy === 'price_desc') return effectivePrice(b) - effectivePrice(a);
      if (sortBy === 'popular') {
        const scoreA = (a.is_bestseller ? 1000 : 0) + a.click_count;
        const scoreB = (b.is_bestseller ? 1000 : 0) + b.click_count;
        return scoreB - scoreA;
      }
      return (b.published_at || '').localeCompare(a.published_at || '');
    });

    return list;
  }, [catalog, mode, slug, query, selectedCat, selectedGenre, selectedAge, priceFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="bg-cream-light/50 min-h-[70vh]">
      {/* Header Banner */}
      <div className="bg-navy text-cream py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-xs text-gold/85 mb-2 flex items-center gap-2">
            <Link to="/" className="hover:underline">Home</Link>
            <span>/</span>
            <span>{pageMeta.title}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            {pageMeta.title}
          </h1>
          {pageMeta.subtitle && (
            <p className="text-sm sm:text-base text-cream/80 mt-2 max-w-2xl">
              {pageMeta.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Sort Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-6">
          <div className="flex gap-2 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-navy/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Search by book title or author..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-navy/15 text-sm text-navy focus:outline-none focus:border-lavender-dark"
              />
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-navy/15 text-sm font-semibold text-navy cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3">
            <span className="text-xs text-navy/65">
              Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? 'book' : 'books'}
            </span>
            <select
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort books"
              className="rounded-xl bg-white border border-navy/15 px-3.5 py-2 text-sm text-navy focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popular">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block w-full lg:w-64 shrink-0 space-y-6`}>
            <div className="bg-white rounded-2xl border border-navy/10 p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif font-bold text-base text-navy">Filters</h2>
                {(query || selectedCat || selectedGenre || selectedAge || priceFilter) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs text-lavender-dark hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>

              {mode !== 'category' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-navy/60 mb-2">
                    Category
                  </label>
                  <select
                    value={selectedCat}
                    onChange={(e) => updateParam('cat', e.target.value)}
                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-sm text-navy bg-cream-light/50"
                  >
                    <option value="">All Categories</option>
                    {catalog.categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-navy/60 mb-2">
                  Age Group
                </label>
                <select
                  value={selectedAge}
                  onChange={(e) => updateParam('age', e.target.value)}
                  className="w-full rounded-xl border border-navy/15 px-3 py-2 text-sm text-navy bg-cream-light/50"
                >
                  <option value="">All Ages</option>
                  {catalog.ageGroups.map((a) => (
                    <option key={a.id} value={a.slug}>{a.name}</option>
                  ))}
                </select>
              </div>

              {mode !== 'genre' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-navy/60 mb-2">
                    Genre
                  </label>
                  <select
                    value={selectedGenre}
                    onChange={(e) => updateParam('genre', e.target.value)}
                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-sm text-navy bg-cream-light/50"
                  >
                    <option value="">All Genres</option>
                    {catalog.genres.map((g) => (
                      <option key={g.id} value={g.slug}>{g.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {mode !== 'free' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-navy/60 mb-2">
                    Price
                  </label>
                  <select
                    value={priceFilter}
                    onChange={(e) => updateParam('price', e.target.value)}
                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-sm text-navy bg-cream-light/50"
                  >
                    <option value="">Any Price</option>
                    <option value="free">Free Books Only</option>
                    <option value="under5">Under $5</option>
                    <option value="5to10">$5 – $10</option>
                  </select>
                </div>
              )}
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {paginated.length === 0 ? (
              <div className="bg-white rounded-3xl border border-navy/10 p-12 text-center">
                <p className="font-serif text-xl font-semibold text-navy">
                  No books match your filters
                </p>
                <p className="text-sm text-navy/65 mt-1">
                  Try clearing your search or choosing another category.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-xl bg-navy text-cream px-5 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
                  {paginated.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      source={`shop_${mode}`}
                      onPreview={setPreviewBook}
                      onReadFree={setFreeBook}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => updateParam('page', String(p))}
                          className={`w-10 h-10 rounded-xl text-sm font-semibold transition cursor-pointer ${
                            p === safePage
                              ? 'bg-navy text-gold'
                              : 'bg-white border border-navy/15 text-navy hover:bg-cream'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <SamplePreviewModal book={previewBook} onClose={() => setPreviewBook(null)} />
      <FreeReaderModal book={freeBook} onClose={() => setFreeBook(null)} />
    </div>
  );
}
