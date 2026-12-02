import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import {
  ExternalLink,
  Eye,
  Heart,
  ShoppingBag,
  CheckCircle2,
  Star,
  BookOpen,
  Globe,
  FileText,
  Sparkles,
  Share2,
} from 'lucide-react';
import { useCatalog } from '../lib/CatalogContext';
import { useAuth } from '../lib/auth';
import { useWishlist } from '../lib/wishlist';
import { useBag } from '../lib/bag';
import { useSEO } from '../lib/seo';
import {
  effectivePrice,
  fetchBookReviews,
  formatPrice,
  isFreeBook,
  trackAndOpenGumroad,
} from '../lib/catalog';
import { supabase } from '../lib/supabase';
import { BookCard } from '../components/BookCard';
import { SamplePreviewModal } from '../components/SamplePreviewModal';
import { FreeReaderModal } from '../components/FreeReaderModal';
import type { Book, Review } from '../lib/types';

export function BookDetailPage() {
  const { slug } = useParams();
  const { catalog } = useCatalog();
  const { user } = useAuth();
  const { has: inWishlist, toggle: toggleWishlist } = useWishlist();
  const { add: addToBag } = useBag();

  const book = catalog.books.find((b) => b.slug === slug);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [freeReaderOpen, setFreeReaderOpen] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const category = catalog.categories.find((c) => c.id === book?.category_id);
  const ageGroup = catalog.ageGroups.find((a) => a.id === book?.age_group_id);
  const bookGenres = catalog.genres.filter((g) => book?.genre_ids?.includes(g.id));

  const structuredData = useMemo(() => {
    if (!book) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: book.title,
      author: { '@type': 'Person', name: book.author_name },
      inLanguage: book.language,
      numberOfPages: book.page_count || undefined,
      description: book.meta_description || book.description,
      image: book.og_image || book.cover_image,
      offers: {
        '@type': 'Offer',
        price: effectivePrice(book),
        priceCurrency: book.currency || 'USD',
        availability: 'https://schema.org/InStock',
        url: book.gumroad_url || window.location.href,
      },
    };
  }, [book]);

  useSEO({
    title: book ? book.seo_title || `${book.title} — StoryNest Books` : 'Book Not Found',
    description: book?.meta_description || book?.description || undefined,
    image: book?.og_image || book?.cover_image || undefined,
    type: 'book',
    structuredData,
  });

  useEffect(() => {
    if (!book) return;
    fetchBookReviews(book.id).then(setReviews);
  }, [book]);

  if (!book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-bold text-navy">Book Not Found</h1>
        <p className="text-sm text-navy/70 mt-2">
          We couldn’t find that storybook. It may have been moved or archived.
        </p>
        <Link
          to="/books"
          className="inline-block mt-6 rounded-xl bg-navy text-cream px-6 py-3 text-sm font-semibold"
        >
          Browse All Books
        </Link>
      </div>
    );
  }

  const price = effectivePrice(book);
  const isFree = isFreeBook(book);
  const onSale = !isFree && book.sale_price !== null && book.sale_price < book.price;
  const wished = inWishlist(book.id);

  const relatedBooks = catalog.books
    .filter((b) => b.id !== book.id && b.category_id === book.category_id)
    .slice(0, 4);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setSubmitting(true);
    setReviewMsg('');
    const { error } = await supabase.from('reviews').insert({
      book_id: book.id,
      user_id: user.id,
      rating,
      review_text: reviewText.trim(),
    });
    setSubmitting(false);
    if (error) {
      setReviewMsg(error.message);
    } else {
      setReviewMsg('Thank you! Your review has been submitted for moderation.');
      setReviewText('');
      fetchBookReviews(book.id).then(setReviews);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="bg-white">
      {/* Breadcrumb */}
      <div className="bg-cream-light border-b border-navy/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-navy/70 flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:underline">Home</Link>
          <span>/</span>
          {category && (
            <>
              <Link to={`/category/${category.slug}`} className="hover:underline">
                {category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-navy font-medium truncate">{book.title}</span>
        </div>
      </div>

      {/* Product Main */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Cover & Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="aspect-[2/3] max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl border border-navy/10 bg-cream-light relative">
              <img
                src={book.cover_image || '/images/site/og-default.jpg'}
                alt={book.title}
                className="w-full h-full object-cover"
              />
              {book.is_bestseller && (
                <span className="absolute top-4 left-4 rounded-full bg-gold text-navy px-3.5 py-1 text-xs font-bold shadow">
                  Bestseller
                </span>
              )}
            </div>
            <div className="max-w-md mx-auto flex gap-3">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-navy text-navy hover:bg-cream-light font-semibold py-3 text-sm transition cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Preview Sample Pages
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-navy/20 text-navy hover:bg-cream-light px-4 py-3 text-sm font-medium cursor-pointer"
                title="Share book link"
              >
                <Share2 className="w-4 h-4" />
                {copiedLink ? 'Copied' : 'Share'}
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {ageGroup && (
                  <span className="rounded-full bg-navy text-gold px-3 py-1 text-xs font-semibold">
                    {ageGroup.name}
                  </span>
                )}
                {bookGenres.map((g) => (
                  <Link
                    key={g.id}
                    to={`/genre/${g.slug}`}
                    className="rounded-full bg-lavender/20 text-navy hover:bg-lavender/35 px-3 py-1 text-xs font-medium transition"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-navy leading-tight">
                {book.title}
              </h1>
              {book.subtitle && (
                <p className="text-lg text-navy/70 mt-1 font-serif italic">
                  {book.subtitle}
                </p>
              )}
              <p className="text-sm text-navy/75 mt-2">
                By <span className="font-semibold text-navy">{book.author_name}</span>
              </p>
            </div>

            {/* Price (or Always Free Tag) & Rating */}
            <div className="flex flex-wrap items-center gap-6 py-4 border-y border-navy/10">
              {isFree ? (
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-1.5 text-sm font-bold uppercase tracking-wider shadow-sm">
                    FREE E-BOOK
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    Always Free to Read
                  </span>
                </div>
              ) : (
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-navy">{formatPrice(price)}</span>
                  {onSale && (
                    <span className="text-base text-navy/45 line-through">
                      {formatPrice(book.price)}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1.5 text-sm text-navy/80">
                <Star className="w-4 h-4 text-gold fill-gold" />
                <span className="font-semibold">
                  {book.average_rating ? book.average_rating.toFixed(1) : '5.0'}
                </span>
                <span className="text-navy/55">
                  ({reviews.length || book.review_count || 1} reviews)
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-base text-navy/85 leading-relaxed">
              {book.description}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap gap-3">
              {isFree ? (
                <button
                  type="button"
                  onClick={() => {
                    if (book.free_read_url && !book.free_content) {
                      window.open(book.free_read_url, '_blank', 'noopener,noreferrer');
                    } else if (book.free_content || !book.gumroad_url) {
                      setFreeReaderOpen(true);
                    } else {
                      trackAndOpenGumroad({
                        bookId: book.id,
                        gumroadUrl: book.gumroad_url,
                        source: 'book_detail_free',
                      });
                    }
                  }}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-105 text-white font-semibold px-8 py-4 text-base shadow-lg transition cursor-pointer"
                >
                  <BookOpen className="w-5 h-5" />
                  Read Free Now
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    trackAndOpenGumroad({
                      bookId: book.id,
                      gumroadUrl: book.gumroad_url,
                      source: 'book_detail_buy',
                    })
                  }
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-2xl bg-navy hover:bg-navy-dark text-cream font-semibold px-8 py-4 text-base shadow-lg transition cursor-pointer"
                >
                  Buy Now on Gumroad
                  <ExternalLink className="w-4 h-4 text-gold" />
                </button>
              )}

              {!isFree && (
                <button
                  type="button"
                  onClick={() => addToBag(book.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gold hover:bg-gold-dark text-navy font-semibold px-6 py-4 text-sm transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Save to Bag
                </button>
              )}

              <button
                type="button"
                onClick={() => void toggleWishlist(book.id)}
                aria-label="Toggle wishlist"
                className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-5 py-4 text-sm font-semibold transition cursor-pointer ${
                  wished
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-navy/20 text-navy hover:bg-cream-light'
                }`}
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
                {wished ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <p className="text-xs text-navy/60">
              Clicking <strong>Buy Now</strong> redirects securely to Gumroad for instant global checkout &amp; automatic PDF/EPUB download.
            </p>

            {/* Metadata grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-2xl bg-cream-light p-3.5 border border-navy/10">
                <div className="flex items-center gap-1.5 text-xs text-navy/60">
                  <FileText className="w-3.5 h-3.5" /> Formats
                </div>
                <p className="text-sm font-semibold text-navy mt-1">
                  {[book.has_pdf && 'PDF', book.has_epub && 'EPUB'].filter(Boolean).join(' & ')}
                </p>
              </div>
              <div className="rounded-2xl bg-cream-light p-3.5 border border-navy/10">
                <div className="flex items-center gap-1.5 text-xs text-navy/60">
                  <BookOpen className="w-3.5 h-3.5" /> Length
                </div>
                <p className="text-sm font-semibold text-navy mt-1">
                  {book.page_count ? `${book.page_count} pages` : 'Digital Edition'}
                </p>
              </div>
              <div className="rounded-2xl bg-cream-light p-3.5 border border-navy/10">
                <div className="flex items-center gap-1.5 text-xs text-navy/60">
                  <Globe className="w-3.5 h-3.5" /> Language
                </div>
                <p className="text-sm font-semibold text-navy mt-1">{book.language}</p>
              </div>
              <div className="rounded-2xl bg-cream-light p-3.5 border border-navy/10">
                <div className="flex items-center gap-1.5 text-xs text-navy/60">
                  <Sparkles className="w-3.5 h-3.5" /> Age Range
                </div>
                <p className="text-sm font-semibold text-navy mt-1">
                  {ageGroup?.name || 'All Ages'}
                </p>
              </div>
            </div>

            {/* Synopsis */}
            {book.synopsis && (
              <div className="pt-4">
                <h2 className="font-serif text-xl font-bold text-navy mb-2">Synopsis</h2>
                <p className="text-sm sm:text-base text-navy/80 leading-relaxed whitespace-pre-line">
                  {book.synopsis}
                </p>
              </div>
            )}

            {/* What's Included */}
            {book.whats_included?.length > 0 && (
              <div className="rounded-2xl bg-cream-light border border-gold/30 p-5">
                <h2 className="font-serif text-lg font-bold text-navy mb-3">
                  What’s Included
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {book.whats_included.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-navy/85">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-cream-light/70 border-t border-navy/10 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
                Customer Reviews
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-navy/70 bg-white rounded-2xl p-6 border border-navy/10">
                  No approved reviews yet. Be the first reader to share your thoughts!
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-2xl p-5 border border-navy/10 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-navy">
                            {rev.reviewer_name || 'StoryNest Reader'}
                          </span>
                          {rev.is_sample && (
                            <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-cream text-navy/60">
                              Sample
                            </span>
                          )}
                        </div>
                        <div className="flex gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 text-gold fill-gold" />
                          ))}
                        </div>
                      </div>
                      {rev.review_text && (
                        <p className="text-sm text-navy/80 leading-relaxed">
                          {rev.review_text}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Write a Review */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 border border-navy/10 shadow-xs">
                <h3 className="font-serif text-xl font-bold text-navy mb-2">
                  Write a Review
                </h3>
                {!user ? (
                  <p className="text-sm text-navy/70">
                    <Link to="/login" className="text-lavender-dark font-semibold underline">
                      Sign in
                    </Link>{' '}
                    to leave a rating and review for this book.
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-navy/70 mb-1.5">
                        Your Rating
                      </label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRating(n)}
                            className="p-1 cursor-pointer"
                            aria-label={`${n} stars`}
                          >
                            <Star
                              className={`w-6 h-6 ${
                                n <= rating ? 'text-gold fill-gold' : 'text-navy/20'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-navy/70 mb-1.5">
                        Your Review
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Share what you loved about this story..."
                        className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-lavender-dark"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-navy hover:bg-navy-dark text-cream font-semibold py-2.5 text-sm transition cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                    {reviewMsg && (
                      <p className="text-xs text-emerald-700">{reviewMsg}</p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section className="py-14 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy mb-8">
              Related Books
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {relatedBooks.map((b) => (
                <BookCard
                  key={b.id}
                  book={b}
                  source="related_books"
                  onPreview={(target) => setPreviewTarget(target)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <SamplePreviewModal
        book={previewOpen ? book : previewTarget}
        onClose={() => {
          setPreviewOpen(false);
          setPreviewTarget(null);
        }}
      />
      <FreeReaderModal
        book={freeReaderOpen ? book : null}
        onClose={() => setFreeReaderOpen(false)}
      />
    </div>
  );
}
