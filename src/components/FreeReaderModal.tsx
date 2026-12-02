import { X, BookOpen, ExternalLink } from 'lucide-react';
import type { Book } from '../lib/types';

export function FreeReaderModal({
  book,
  onClose,
}: {
  book: Book | null;
  onClose: () => void;
}) {
  if (!book) return null;

  const storyText = book.free_content || book.synopsis || book.description || '';

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-dark/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Read ${book.title}`}
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-emerald-300 animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#240B3D] to-[#4E1E7E] text-white">
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-5 h-5 text-gold shrink-0" />
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-emerald-500 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-0.5">
                Free E-Book
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold truncate">
                {book.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FBF7F1] space-y-6">
          <div className="max-w-xl mx-auto space-y-5">
            <div className="text-center border-b border-navy/10 pb-5">
              <h4 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
                {book.title}
              </h4>
              <p className="text-xs text-navy/60 mt-1">By {book.author_name}</p>
            </div>

            {storyText ? (
              <div className="text-base sm:text-lg text-navy/90 leading-relaxed whitespace-pre-line font-serif">
                {storyText}
              </div>
            ) : (
              <p className="text-center text-sm text-navy/70 py-8">
                Open the full free e-book file using the button below.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-navy/10 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-emerald-700">
            Always Free to Read &bull; StoryNest Books
          </span>
          <div className="flex items-center gap-2">
            {book.free_read_url && (
              <a
                href={book.free_read_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2 text-xs transition"
              >
                Open / Download PDF <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {book.gumroad_url && (
              <a
                href={book.gumroad_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-navy hover:bg-plum text-cream font-semibold px-5 py-2 text-xs transition"
              >
                Get Free on Gumroad <ExternalLink className="w-3.5 h-3.5 text-gold" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
