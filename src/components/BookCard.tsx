import { Heart, ShoppingCart, Star, Eye, BookOpen } from 'lucide-react';
import { Link } from 'react-router';
import { effectivePrice, formatPrice, isFreeBook, trackAndOpenGumroad } from '../lib/catalog';
import { useWishlist } from '../lib/wishlist';
import type { Book } from '../lib/types';
import { Book3D } from './Book3D';

export function BookCard({
  book,
  source = 'card',
  onPreview,
  onReadFree,
}: {
  book: Book;
  source?: string;
  onPreview?: (book: Book) => void;
  onReadFree?: (book: Book) => void;
}) {
  const { has, toggle } = useWishlist();
  const wished = has(book.id);
  const price = effectivePrice(book);
  const isFree = isFreeBook(book);
  const onSale = !isFree && book.sale_price !== null && book.sale_price < book.price;

  const handleAction = () => {
    if (isFree) {
      if (book.free_read_url && !book.free_content) {
        window.open(book.free_read_url, '_blank', 'noopener,noreferrer');
        return;
      }
      if (onReadFree && (book.free_content || book.free_read_url || !book.gumroad_url)) {
        onReadFree(book);
        return;
      }
    }
    trackAndOpenGumroad({
      bookId: book.id,
      gumroadUrl: book.gumroad_url,
      source,
    });
  };

  return (
    <article className="group flex flex-col bg-white/95 backdrop-blur-xs rounded-3xl border border-lavender/45 shadow-sm hover:shadow-[0_22px_45px_-14px_rgba(59,21,95,0.32)] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden">
      {/* 3D Book Stage */}
      <div className="relative pt-6 pb-5 px-5 sm:px-6 bg-gradient-to-b from-[#FAF6FE] via-[#F2E9FC] to-white overflow-hidden">
        <Link to={`/book/${book.slug}`} className="block max-w-[185px] mx-auto">
          <Book3D
            src={book.cover_image || '/images/site/og-default.jpg'}
            alt={book.title}
          />
        </Link>

        {/* Ribbon Badges */}
        <div className="absolute top-3 left-0 flex flex-col gap-1.5 pointer-events-none z-10">
          {isFree && (
            <span className="inline-flex items-center px-3.5 py-1 rounded-r-full text-[11px] font-bold uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md">
              FREE
            </span>
          )}
          {book.is_bestseller && (
            <span className="inline-flex items-center px-3 py-1 rounded-r-full text-[11px] font-bold bg-gradient-to-r from-[#D92D58] to-[#B41E45] text-white shadow-md">
              Bestseller
            </span>
          )}
          {onSale && (
            <span className="inline-flex items-center px-3 py-1 rounded-r-full text-[11px] font-bold bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] text-white shadow-md">
              Sale
            </span>
          )}
        </div>

        {/* Wishlist & Quick Preview */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={() => void toggle(book.id)}
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md backdrop-blur-sm transition-transform hover:scale-110 cursor-pointer ${
              wished
                ? 'bg-rose-500 text-white'
                : 'bg-white/95 text-navy hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
          </button>
          {onPreview && (
            <button
              type="button"
              onClick={() => onPreview(book)}
              aria-label="Preview sample pages"
              className="w-8 h-8 rounded-full bg-white/95 text-navy hover:bg-white flex items-center justify-center shadow-md backdrop-blur-sm transition-transform hover:scale-110 cursor-pointer"
              title="Preview sample pages"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 flex flex-col flex-1">
        <Link
          to={`/book/${book.slug}`}
          className="font-serif font-bold text-sm sm:text-base text-navy group-hover:text-plum line-clamp-2 leading-snug transition-colors"
        >
          {book.title}
        </Link>

        {/* Price OR Always Free Tag + Action Button */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div>
            {isFree ? (
              <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                Free E-Book
              </span>
            ) : (
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold text-navy">{formatPrice(price)}</span>
                {onSale && (
                  <span className="text-xs text-navy/45 line-through">
                    {formatPrice(book.price)}
                  </span>
                )}
              </div>
            )}
            <div className="flex items-center gap-0.5 mt-1 text-[11px] text-navy/70">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="w-3 h-3 text-gold fill-gold" />
              ))}
              <span className="ml-1">({book.review_count || 12})</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAction}
            title={isFree ? 'Read Free E-Book' : 'Buy on Gumroad'}
            aria-label={isFree ? `Read ${book.title} free` : `Buy ${book.title} on Gumroad`}
            className={`btn-shine w-10 h-10 rounded-full hover:scale-110 text-white flex items-center justify-center shadow-md transition-all duration-200 cursor-pointer shrink-0 ${
              isFree
                ? 'bg-gradient-to-br from-emerald-500 to-teal-700'
                : 'bg-gradient-to-br from-[#6A28A8] to-[#3B155F]'
            }`}
          >
            {isFree ? <BookOpen className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </article>
  );
}
