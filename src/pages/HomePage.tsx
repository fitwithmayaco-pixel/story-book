import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  BookOpen,
  Gem,
  Layers,
  Users,
  Sparkles,
  Gift,
} from 'lucide-react';
import { useCatalog } from '../lib/CatalogContext';
import { useSEO } from '../lib/seo';
import { isFreeBook } from '../lib/catalog';
import { supabase } from '../lib/supabase';
import { BookCard } from '../components/BookCard';
import { Book3D } from '../components/Book3D';
import { SamplePreviewModal } from '../components/SamplePreviewModal';
import { FreeReaderModal } from '../components/FreeReaderModal';
import type { Book } from '../lib/types';

function FlourishHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-7 animate-fade-up">
      <svg className="w-7 sm:w-9 h-4 text-gold shrink-0" viewBox="0 0 40 16" fill="currentColor">
        <path d="M38 8C28 8 22 2 12 2C6 2 2 5 0 8C4 8 8 10 14 10C22 10 28 8 38 8Z" opacity="0.9" />
      </svg>
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy text-center">
        {title}
      </h2>
      <svg className="w-7 sm:w-9 h-4 text-gold shrink-0 scale-x-[-1]" viewBox="0 0 40 16" fill="currentColor">
        <path d="M38 8C28 8 22 2 12 2C6 2 2 5 0 8C4 8 8 10 14 10C22 10 28 8 38 8Z" opacity="0.9" />
      </svg>
    </div>
  );
}

const COLLECTION_TILES = [
  { title: "Children's Stories", sub: 'Ages 3–8', to: '/category/little-readers', image: '/images/site/slider-kids-forest.jpg' },
  { title: 'Sci-Fi & Space', sub: 'Cosmic', to: '/genre/science-fiction', image: '/images/site/slider-scifi-adventure.jpg' },
  { title: 'Mystery & Gothic', sub: 'Thrillers', to: '/genre/mystery-thriller', image: '/images/site/slider-mystery-gothic.jpg' },
  { title: 'Romance Stories', sub: 'Heartfelt', to: '/genre/romance', image: '/images/covers/whispers-of-love.jpg' },
  { title: 'Adventure Stories', sub: 'Quests', to: '/genre/adventure', image: '/images/covers/the-map-of-whispering-isles.jpg' },
  { title: 'Horror Stories', sub: 'Chilling', to: '/genre/horror', image: '/images/covers/the-haunted-mansion-on-raven-hill.jpg' },
  { title: 'Fantasy Stories', sub: 'Magical', to: '/genre/fantasy', image: '/images/covers/the-dragons-realm.jpg' },
  { title: 'Teen Stories', sub: 'Ages 13–17', to: '/category/teen-stories', image: '/images/covers/ashes-of-the-ember-crown.jpg' },
  { title: 'Free E-Books', sub: 'Always Free', to: '/free-books', image: '/images/covers/pip-the-brave-little-hedgehog.jpg' },
  { title: 'And More', sub: 'All Books', to: '/books', image: '/images/covers/the-lunchbox-club.jpg' },
];

export function HomePage() {
  const { catalog } = useCatalog();
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const [freeReaderBook, setFreeReaderBook] = useState<Book | null>(null);
  const [heroIdx, setHeroIdx] = useState(0);
  const [collectionPaused, setCollectionPaused] = useState(false);
  const [carouselOffset, setCarouselOffset] = useState(0);
  const collectionRef = useRef<HTMLDivElement>(null);

  const [nlEmail, setNlEmail] = useState('');
  const [nlState, setNlState] = useState<'idle' | 'saving' | 'ok' | 'err'>('idle');
  const [nlMsg, setNlMsg] = useState('');

  const hero = catalog.settings.hero || {
    eyebrow: 'Welcome to',
    headline: 'StoryNest Books',
    subheadline:
      'Discover a magical collection of storybooks, from enchanting children’s tales to thrilling adventures, heartwarming romance, chilling horror, and beyond.',
    cta_label: 'Explore Books',
    cta_url: '/books',
    image: '/images/site/hero.jpg',
  };

  // 4 Widescreen Hero Slides including all uploaded scenes + 3D Floating Book Trios
  const heroSlides = [
    {
      eyebrow: hero.eyebrow || 'Welcome to',
      title: hero.headline || 'StoryNest Books',
      tagline: 'A World of Stories for Everyone',
      desc: hero.subheadline,
      ctaLabel: hero.cta_label || 'Explore Books',
      ctaUrl: hero.cta_url || '/books',
      bgImage: hero.image || '/images/site/hero.jpg',
      dark: false,
      books: [
        '/images/covers/the-little-fox-and-the-moonlit-meadow.jpg',
        '/images/covers/the-dragons-realm.jpg',
        '/images/covers/whispers-of-love.jpg',
      ],
    },
    {
      eyebrow: 'Little Readers • Ages 3–8',
      title: 'Woodland & Treehouse Bedtime Tales',
      tagline: 'Warm Lanterns, Gentle Friends & Magic',
      desc: 'Cosy read-alouds with sleepy foxes, brave hedgehogs, owls and treehouse adventures — including Always-Free e-books.',
      ctaLabel: 'Browse Little Readers',
      ctaUrl: '/category/little-readers',
      bgImage: '/images/site/slider-kids-forest.jpg',
      dark: false,
      books: [
        '/images/covers/pip-the-brave-little-hedgehog.jpg',
        '/images/covers/the-little-fox-and-the-moonlit-meadow.jpg',
        '/images/site/cat-little-readers.jpg',
      ],
    },
    {
      eyebrow: 'Young Explorers & Sci-Fi • Ages 9–17',
      title: 'Starlight Horizons & Brave Quests',
      tagline: 'Explore New Worlds Beyond the Stars',
      desc: 'Voyage across glowing space cities, crystal portals and uncharted whispering islands in PDF & EPUB.',
      ctaLabel: 'Explore Sci-Fi & Adventure',
      ctaUrl: '/category/young-explorers',
      bgImage: '/images/site/slider-scifi-adventure.jpg',
      dark: true,
      books: [
        '/images/covers/the-map-of-whispering-isles.jpg',
        '/images/covers/keepers-of-the-crystal-gate.jpg',
        '/images/covers/ashes-of-the-ember-crown.jpg',
      ],
    },
    {
      eyebrow: 'Adult Library • Mystery & Gothic',
      title: 'Moonlit Mansions & Midnight Clues',
      tagline: 'Thrillers, Gothic Horror & Noir Mysteries',
      desc: 'Step into rain-soaked streets, wax-sealed letters and haunted manor houses — instant download via Gumroad.',
      ctaLabel: 'Explore Adult Library',
      ctaUrl: '/category/adult-library',
      bgImage: '/images/site/slider-mystery-gothic.jpg',
      dark: true,
      books: [
        '/images/covers/whispers-of-love.jpg',
        '/images/covers/the-haunted-mansion-on-raven-hill.jpg',
        '/images/covers/the-dragons-realm.jpg',
      ],
    },
  ];

  useSEO({
    title: 'StoryNest Books — Every Age. Every Imagination. Every Story.',
    description:
      'Discover, preview and download original digital storybooks in PDF and EPUB formats for children, teenagers and adults.',
    image: '/images/site/og-default.jpg',
  });

  const featuredOrBest = catalog.books.filter((b) => b.is_featured || b.is_bestseller);
  const featuredPool = featuredOrBest.length > 0 ? featuredOrBest : catalog.books;
  const visibleFeatured = Array.from({ length: Math.min(4, featuredPool.length) }).map(
    (_, idx) => featuredPool[(carouselOffset + idx) % featuredPool.length],
  );
  const freeBooks = catalog.books.filter((b) => isFreeBook(b));

  // Auto-play Hero Slider (every 4.5s)
  useEffect(() => {
    const id = setInterval(() => {
      setHeroIdx((i) => (i + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(id);
  }, [heroSlides.length]);

  // Auto-play Story Collection Horizontal Slider (every 3s)
  useEffect(() => {
    if (collectionPaused) return;
    const id = setInterval(() => {
      const el = collectionRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 16;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 220, behavior: 'smooth' });
      }
    }, 3000);
    return () => clearInterval(id);
  }, [collectionPaused]);

  // Auto-play Featured Books Slider (every 4s)
  useEffect(() => {
    if (featuredPool.length <= 1) return;
    const id = setInterval(() => {
      setCarouselOffset((o) => (o + 1) % featuredPool.length);
    }, 4000);
    return () => clearInterval(id);
  }, [featuredPool.length]);

  const scrollCollection = (dir: -1 | 1) => {
    if (!collectionRef.current) return;
    collectionRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const handleNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    if (!nlEmail.trim()) return;
    setNlState('saving');
    if (!supabase) {
      setNlState('ok');
      setNlMsg('Subscribed! (Demo mode)');
      setNlEmail('');
      return;
    }
    const { error } = await supabase.rpc('subscribe_newsletter', {
      p_email: nlEmail.trim(),
      p_source: 'homepage',
    });
    if (error) {
      setNlState('err');
      setNlMsg(error.message);
    } else {
      setNlState('ok');
      setNlMsg('You are in! Watch your inbox for new releases and free stories.');
      setNlEmail('');
    }
  };

  const activeSlide = heroSlides[heroIdx];
  const isDarkSlide = activeSlide.dark;

  return (
    <div className="bg-[#FAF6FE] overflow-x-hidden">
      {/* 1. Hero Banner Slider with LARGE 3D Floating Book Trio */}
      <section className="relative overflow-hidden bg-[#EFE6FA] border-b border-lavender/35">
        {heroSlides.map((slide, idx) => (
          <div
            key={slide.title}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === heroIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.bgImage}
              alt={slide.title}
              className="w-full h-full object-cover object-center animate-zoom-slow"
            />
            <div
              className={`absolute inset-0 ${
                slide.dark
                  ? 'bg-gradient-to-r from-[#1E0834]/95 via-[#3B155F]/82 to-[#240B3D]/45'
                  : 'bg-gradient-to-r from-[#FBF8FF]/96 via-[#F5EDFD]/88 lg:via-[#F5EDFD]/68 to-transparent'
              }`}
            />
          </div>
        ))}

        {/* Floating magical sparkles */}
        <Sparkles className="hidden md:block absolute top-10 right-[45%] w-5 h-5 text-gold animate-twinkle pointer-events-none" />
        <Sparkles className="hidden md:block absolute bottom-16 right-[14%] w-4 h-4 text-lavender animate-float-slow pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div key={heroIdx} className="lg:col-span-5 space-y-3 animate-fade-up">
              <p
                className={`font-serif font-semibold text-sm sm:text-base uppercase tracking-wider ${
                  isDarkSlide ? 'text-gold' : 'text-plum'
                }`}
              >
                {activeSlide.eyebrow}
              </p>
              <h1
                className={`font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold leading-tight tracking-tight ${
                  isDarkSlide ? 'text-white' : 'text-navy'
                }`}
              >
                {activeSlide.title}
              </h1>
              <p
                className={`font-serif italic text-lg sm:text-2xl font-semibold ${
                  isDarkSlide ? 'text-gold/95' : 'text-plum'
                }`}
              >
                {activeSlide.tagline}
              </p>
              <p
                className={`text-sm sm:text-base leading-relaxed pt-1 max-w-lg ${
                  isDarkSlide ? 'text-cream/90' : 'text-navy/85'
                }`}
              >
                {activeSlide.desc}
              </p>
              <div className="pt-4 flex flex-wrap gap-3">
                <Link
                  to={activeSlide.ctaUrl}
                  className="btn-shine group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F6D38E] via-[#E8B85C] to-[#DFA344] hover:shadow-[0_12px_28px_-5px_rgba(223,163,68,0.7)] hover:-translate-y-0.5 text-navy font-semibold px-7 py-3.5 text-sm shadow-lg border border-gold-dark/30 transition-all duration-200"
                >
                  {activeSlide.ctaLabel}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/free-books"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-3.5 text-sm shadow-md transition"
                >
                  <Gift className="w-4 h-4" /> Free E-Books
                </Link>
              </div>
            </div>

            {/* Right LARGE 3D Floating Book Showcase */}
            <div
              key={`3d-${heroIdx}`}
              className="lg:col-span-7 flex items-center justify-center py-2 animate-fade-up"
            >
              <div className="relative flex items-center justify-center w-full max-w-2xl h-80 sm:h-[410px] lg:h-[440px]">
                {/* Back Left 3D Book */}
                <div className="w-32 sm:w-44 lg:w-48 -mr-8 sm:-mr-10 mt-8 opacity-95 -rotate-6 scale-90 transition-transform duration-500 hover:scale-95">
                  <Book3D src={activeSlide.books[0]} alt="Storybook cover" />
                </div>

                {/* Center Hero 3D Book (Large) */}
                <div className="w-44 sm:w-60 lg:w-64 z-20 animate-float-slow">
                  <Book3D src={activeSlide.books[1]} alt="Featured storybook cover" />
                </div>

                {/* Back Right 3D Book */}
                <div className="w-32 sm:w-44 lg:w-48 -ml-8 sm:-ml-10 mt-8 opacity-95 rotate-6 scale-90 transition-transform duration-500 hover:scale-95">
                  <Book3D src={activeSlide.books[2]} alt="Storybook cover" />
                </div>
              </div>
            </div>
          </div>

          {/* Hero Slider Controls */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === heroIdx
                      ? 'w-9 bg-gradient-to-r from-gold to-plum'
                      : isDarkSlide
                        ? 'w-2.5 bg-white/35 hover:bg-white/65'
                        : 'w-2.5 bg-navy/25 hover:bg-navy/50'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHeroIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length)}
                aria-label="Previous hero slide"
                className="w-9 h-9 rounded-full bg-white/90 hover:bg-navy hover:text-white text-navy border border-lavender/50 flex items-center justify-center shadow-md transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((i) => (i + 1) % heroSlides.length)}
                aria-label="Next hero slide"
                className="w-9 h-9 rounded-full bg-white/90 hover:bg-navy hover:text-white text-navy border border-lavender/50 flex items-center justify-center shadow-md transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Explore Our Story Collection (Auto-Sliding 3D Tile Slider) */}
      <section
        className="py-10 sm:py-12 bg-white relative"
        onMouseEnter={() => setCollectionPaused(true)}
        onMouseLeave={() => setCollectionPaused(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FlourishHeading title="Explore Our Story Collection" />

          <div className="relative flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollCollection(-1)}
              aria-label="Scroll collections left"
              className="hidden sm:flex w-10 h-10 rounded-full bg-cream-light hover:bg-navy hover:text-white text-navy border border-lavender/50 items-center justify-center shadow-sm shrink-0 cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={collectionRef}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar py-3 px-1 flex-1"
              style={{ perspective: '900px' }}
            >
              {COLLECTION_TILES.map((tile, i) => (
                <Link
                  key={tile.title}
                  to={tile.to}
                  style={{ animationDelay: `${i * 55}ms` }}
                  className="group relative snap-start shrink-0 w-36 sm:w-44 aspect-[4/4.3] rounded-2xl overflow-hidden bg-navy shadow-[0_14px_28px_-10px_rgba(36,11,61,0.45)] hover:shadow-[0_22px_38px_-10px_rgba(88,34,142,0.55)] hover:-translate-y-2 hover:scale-[1.03] transition-all duration-300 border-2 border-lavender/40 hover:border-gold animate-fade-up"
                >
                  <img
                    src={tile.image}
                    alt={tile.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#240B3D] via-[#240B3D]/35 to-transparent" />
                  <div className="absolute top-2.5 right-2.5">
                    <span className="rounded-full bg-black/45 backdrop-blur-xs border border-gold/40 px-2 py-0.5 text-[10px] font-semibold text-gold">
                      {tile.sub}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-3 text-center">
                    <span className="font-serif text-xs sm:text-sm font-bold text-white leading-tight block group-hover:text-gold transition-colors">
                      {tile.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollCollection(1)}
              aria-label="Scroll collections right"
              className="hidden sm:flex w-10 h-10 rounded-full bg-cream-light hover:bg-navy hover:text-white text-navy border border-lavender/50 items-center justify-center shadow-sm shrink-0 cursor-pointer transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Featured Books Auto-Playing 3D Carousel Slider */}
      <section className="relative py-12 sm:py-14 overflow-hidden bg-[#EDE2FA]">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/site/hero.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-[#F2E9FC]/75 to-white/95" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div>
            <FlourishHeading title="Featured Books" />
            <div className="flex justify-center sm:justify-end -mt-3 sm:-mt-4 mb-6">
              <Link
                to="/books"
                className="btn-shine group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-navy to-plum hover:shadow-md hover:-translate-y-0.5 text-white px-5 py-2 text-xs font-semibold shadow-sm transition-all"
              >
                View All Books <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {visibleFeatured.length === 0 ? (
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl border border-lavender/45 p-8 sm:p-10 text-center max-w-xl mx-auto shadow-md animate-fade-up">
              <p className="font-serif text-xl font-bold text-navy">Your Shelf Is Ready</p>
              <p className="text-sm text-navy/70 mt-1.5">
                Upload your first storybook thumbnail &amp; Gumroad link (or Free E-Book) from Admin → Manage Books and it will appear right here as a 3D hardcover card.
              </p>
              <Link
                to="/admin/books"
                className="btn-shine inline-block mt-5 rounded-full bg-gradient-to-r from-navy to-plum text-cream px-6 py-2.5 text-xs font-semibold shadow hover:shadow-lg transition"
              >
                Go to Manage Books →
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselOffset((o) => (o - 1 + featuredPool.length) % Math.max(1, featuredPool.length))
                  }
                  aria-label="Previous featured books"
                  className="flex w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-navy hover:bg-plum hover:scale-110 text-white items-center justify-center shadow-lg shrink-0 cursor-pointer transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div
                  key={carouselOffset}
                  className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5 flex-1 animate-fade-up"
                >
                  {visibleFeatured.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      source="home_featured"
                      onPreview={setPreviewBook}
                      onReadFree={setFreeReaderBook}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCarouselOffset((o) => (o + 1) % Math.max(1, featuredPool.length))
                  }
                  aria-label="Next featured books"
                  className="flex w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-navy hover:bg-plum hover:scale-110 text-white items-center justify-center shadow-lg shrink-0 cursor-pointer transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {featuredPool.length > 1 && (
                <div className="flex justify-center gap-1.5">
                  {Array.from({ length: Math.min(6, featuredPool.length) }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCarouselOffset(idx)}
                      aria-label={`Featured slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        carouselOffset % Math.min(6, featuredPool.length) === idx
                          ? 'w-7 bg-navy'
                          : 'w-2 bg-navy/25 hover:bg-navy/50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Free E-Books Always Free Collection (shown automatically when free books exist) */}
      {freeBooks.length > 0 && (
        <section className="py-12 bg-gradient-to-b from-emerald-50/70 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <Gift className="w-3.5 h-3.5" /> Always Free to Read
              </span>
            </div>
            <FlourishHeading title="Free E-Books Collection" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {freeBooks.slice(0, 4).map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  source="home_free"
                  onPreview={setPreviewBook}
                  onReadFree={setFreeReaderBook}
                />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/free-books"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-xs font-semibold shadow transition"
              >
                Explore All Free Books <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 4. Why Choose StoryNest Books? */}
      <section className="relative py-12 sm:py-14 overflow-hidden bg-[#F5EEFD]">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/site/hero.jpg"
            alt=""
            className="w-full h-full object-cover object-bottom opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-[#F4ECFC]/80 to-white/95" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FlourishHeading title="Why Choose StoryNest Books?" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {[
              { icon: Download, title: 'Instant Download' },
              { icon: BookOpen, title: 'Read Anytime Anywhere' },
              { icon: Gem, title: 'Premium Quality' },
              { icon: Layers, title: 'Multiple Genres' },
              { icon: Users, title: 'For All Age Groups' },
            ].map((item, i) => (
              <div
                key={item.title}
                style={{ animationDelay: `${i * 70}ms` }}
                className="group rounded-2xl bg-white/90 backdrop-blur-xs border border-lavender/45 p-5 text-center flex flex-col items-center shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 animate-fade-up"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6A28A8] to-[#3B155F] group-hover:scale-110 group-hover:rotate-6 text-white flex items-center justify-center mb-3 shadow-md transition-transform duration-300">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-sm sm:text-base text-navy leading-snug">
                  {item.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Join the StoryNest Community */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2D0E4B] via-[#4D1E7C] to-[#361258] text-white px-6 py-7 sm:px-10 sm:py-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 border border-gold/30">
            <img
              src="/images/site/og-default.jpg"
              alt=""
              className="absolute left-0 top-0 h-full w-64 object-cover opacity-35 pointer-events-none"
            />
            <div className="absolute left-0 top-0 h-full w-64 bg-gradient-to-r from-transparent to-[#3D1665] pointer-events-none" />

            <div className="relative flex items-center gap-4 text-center sm:text-left">
              <img
                src="/images/site/og-default.jpg"
                alt="StoryNest Community"
                className="hidden sm:block w-16 h-16 rounded-2xl object-cover border border-gold/40 shadow-md shrink-0 animate-float-slow"
              />
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
                  Join the StoryNest Community
                </h2>
                <p className="text-xs sm:text-sm text-cream/90 mt-0.5">
                  Get new book releases, special offers and exclusive stories straight to your inbox!
                </p>
              </div>
            </div>

            <form onSubmit={handleNewsletter} className="relative w-full lg:w-auto flex-1 max-w-md">
              <div className="flex bg-white rounded-full p-1 shadow-inner">
                <input
                  type="email"
                  required
                  value={nlEmail}
                  onChange={(e) => setNlEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="flex-1 bg-transparent text-navy px-4 py-2 text-sm placeholder:text-navy/45 focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={nlState === 'saving'}
                  className="btn-shine rounded-full bg-gradient-to-r from-[#F6D38E] to-[#DFA344] hover:brightness-105 text-navy font-semibold px-5 sm:px-6 py-2 text-sm transition cursor-pointer shrink-0 shadow"
                >
                  {nlState === 'saving' ? '...' : 'Subscribe'}
                </button>
              </div>
              {nlMsg && (
                <p className={`text-xs mt-2 text-center lg:text-left ${nlState === 'err' ? 'text-rose-200' : 'text-gold'}`}>
                  {nlMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      <SamplePreviewModal book={previewBook} onClose={() => setPreviewBook(null)} />
      <FreeReaderModal book={freeReaderBook} onClose={() => setFreeReaderBook(null)} />
    </div>
  );
}
