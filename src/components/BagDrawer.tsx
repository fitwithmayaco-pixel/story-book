import { X, Trash2, ExternalLink, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router';
import { useBag } from '../lib/bag';
import { useCatalog } from '../lib/CatalogContext';
import { effectivePrice, formatPrice, trackAndOpenGumroad } from '../lib/catalog';

export function BagDrawer() {
  const { bookIds, isOpen, close, remove, clear } = useBag();
  const { catalog } = useCatalog();

  if (!isOpen) return null;

  const items = bookIds
    .map((id) => catalog.books.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const total = items.reduce((sum, b) => sum + effectivePrice(b), 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-dark/60 backdrop-blur-xs">
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-slide-in-right"
        role="dialog"
        aria-modal="true"
        aria-label="Your Reading Bag"
      >
        <div className="px-6 py-4 bg-navy text-cream flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-gold" />
            <h2 className="font-serif text-lg font-semibold">
              Reading Bag ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close bag"
            className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-12 h-12 text-navy/25 mx-auto mb-3" />
              <p className="font-serif text-lg text-navy font-semibold">
                Your reading bag is empty
              </p>
              <p className="text-sm text-navy/65 mt-1">
                Save books here or click Buy Now on any story to purchase directly on Gumroad.
              </p>
              <Link
                to="/books"
                onClick={close}
                className="inline-block mt-5 rounded-xl bg-navy text-cream px-5 py-2.5 text-sm font-semibold hover:bg-navy-dark transition"
              >
                Browse All Books
              </Link>
            </div>
          ) : (
            <>
              <p className="text-xs text-navy/70 bg-cream-light border border-gold/30 rounded-xl p-3">
                Checkout is powered by <strong>Gumroad</strong> for instant global payment &amp; secure PDF/EPUB delivery. Open each book below to complete your purchase.
              </p>
              {items.map((book) => (
                <div
                  key={book.id}
                  className="flex gap-3 p-3 rounded-2xl border border-navy/10 bg-white"
                >
                  <img
                    src={book.cover_image || '/images/site/og-default.jpg'}
                    alt={book.title}
                    className="w-16 h-24 object-cover rounded-xl shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/book/${book.slug}`}
                      onClick={close}
                      className="font-serif font-semibold text-sm text-navy hover:text-lavender-dark line-clamp-2"
                    >
                      {book.title}
                    </Link>
                    <p className="text-xs text-navy/60 mt-0.5">{formatPrice(effectivePrice(book))}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          trackAndOpenGumroad({
                            bookId: book.id,
                            gumroadUrl: book.gumroad_url,
                            source: 'bag_drawer',
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-navy text-cream px-3 py-1.5 text-xs font-semibold hover:bg-navy-dark cursor-pointer"
                      >
                        Buy on Gumroad
                        <ExternalLink className="w-3 h-3 text-gold" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(book.id)}
                        aria-label={`Remove ${book.title}`}
                        className="p-1.5 text-navy/45 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-navy/10 bg-cream-light space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-navy/75">Estimated total</span>
              <span className="text-lg font-bold text-navy">{formatPrice(total)}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={clear}
                className="px-4 py-2.5 rounded-xl border border-navy/20 text-xs font-semibold text-navy hover:bg-white cursor-pointer"
              >
                Clear Bag
              </button>
              <Link
                to="/bundles"
                onClick={close}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-gold hover:bg-gold-dark text-navy text-xs font-semibold transition"
              >
                Save with Bundles →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
