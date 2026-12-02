import { Link } from 'react-router';
import { Sparkles, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useCatalog } from '../lib/CatalogContext';

export function AnnouncementBar() {
  const { catalog } = useCatalog();
  const [copied, setCopied] = useState(false);
  const ann = catalog.settings.announcement;

  if (!ann?.enabled || !ann.text) return null;

  const handleCopy = () => {
    if (!ann.code) return;
    navigator.clipboard?.writeText(ann.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-navy text-cream text-xs sm:text-sm py-2 px-4 border-b border-gold/25">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center">
        <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />
        <span>{ann.text}</span>
        {ann.code && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-full bg-gold/20 border border-gold/50 px-2.5 py-0.5 text-xs font-semibold text-gold hover:bg-gold hover:text-navy transition cursor-pointer"
            title="Copy Gumroad promo code"
          >
            {ann.code}
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          </button>
        )}
        {ann.link && (
          <Link
            to={ann.link}
            className="underline decoration-gold/60 underline-offset-2 text-gold hover:text-white font-medium ml-1"
          >
            Shop now →
          </Link>
        )}
      </div>
    </div>
  );
}
