import { X, ChevronLeft, ChevronRight, ExternalLink, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { useCatalog } from '../lib/CatalogContext';
import { effectivePrice, formatPrice, trackAndOpenGumroad } from '../lib/catalog';
import type { Book } from '../lib/types';

export function SamplePreviewModal({
  book,
  onClose,
}: {
  book: Book | null;
  onClose: () => void;
}) {
  const { catalog } = useCatalog();
  const [pageIdx, setPageIdx] = useState(0);

  if (!book) return null;

  const previews = catalog.bookPreviews
    .filter((p) => p.book_id === book.id)
    .sort((a, b) => a.display_order - b.display_order);

  const pages = previews.length > 0
    ? previews
    : [
        {
          id: 'fallback-cover',
          book_id: book.id,
          image_path: book.cover_image || '/images/site/og-default.jpg',
          caption: 'Cover Preview',
          display_order: 0,
        },
      ];

  const current = pages[Math.min(pageIdx, pages.length - 1)];
  const isFree = effectivePrice(book) <= 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-dark/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Sample preview for ${book.title}`}
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-gold/30">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-navy text-cream">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-gold shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-gold uppercase tracking-wider font-semibold">
                Sample Preview
              </p>
              <h3 className="font-serif text-lg font-semibold truncate">
                {book.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 rounded-full hover:bg-white/10 text-cream transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewer */}
        <div className="flex-1 overflow-y-auto p-6 bg-cream-light flex flex-col items-center">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-lg border border-navy/10 overflow-hidden">
            <img
              src={current.image_path}
              alt={current.caption || book.title}
              className="w-full h-auto object-contain"
            />
          </div>

          <div className="flex items-center gap-4 mt-4">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
              className="p-2 rounded-full bg-white border border-navy/15 text-navy disabled:opacity-40 hover:bg-cream transition cursor-pointer"
              aria-label="Previous sample page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-navy">
              {current.caption || `Page ${pageIdx + 1}`} ({pageIdx + 1} of {pages.length})
            </span>
            <button
              type="button"
              disabled={pageIdx >= pages.length - 1}
              onClick={() => setPageIdx((i) => Math.min(pages.length - 1, i + 1))}
              className="p-2 rounded-full bg-white border border-navy/15 text-navy disabled:opacity-40 hover:bg-cream transition cursor-pointer"
              aria-label="Next sample page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 bg-white border-t border-navy/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-navy/75">
            Full {book.page_count ? `${book.page_count}-page ` : ''}edition in{' '}
            <span className="font-semibold text-navy">PDF & EPUB</span>
          </div>
          <button
            type="button"
            onClick={() =>
              trackAndOpenGumroad({
                bookId: book.id,
                gumroadUrl: book.gumroad_url,
                source: 'preview_modal',
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-gold hover:bg-gold-dark text-navy font-semibold px-5 py-2.5 text-sm transition cursor-pointer"
          >
            {isFree
              ? 'Get Free on Gumroad'
              : `Buy Full Book (${formatPrice(effectivePrice(book))})`}
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
