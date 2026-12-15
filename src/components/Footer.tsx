import { Link } from 'react-router';
import { useCatalog } from '../lib/CatalogContext';
import { Logo } from './Logo';

export function Footer() {
  const { catalog } = useCatalog();
  const store = catalog.settings.store;
  const year = 2026;

  const instagramUrl = store?.social_instagram || 'https://www.instagram.com/storynestbookco';
  const facebookUrl = store?.social_facebook || 'https://www.facebook.com/storynestbookco';
  const tiktokUrl = store?.social_tiktok || 'https://www.tiktok.com/@storynestbook';
  const youtubeUrl = store?.social_youtube || 'https://www.youtube.com/@StoryNestBook';

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-[#351357] via-[#270D42] to-[#1D0833] text-cream/90 border-t border-gold/25">
      {/* Subtle Glowing Lantern & Books Backdrop on Right (matching mockup) */}
      <img
        src="/images/site/hero.jpg"
        alt=""
        className="hidden lg:block absolute right-0 bottom-0 h-full w-96 object-cover object-right-bottom opacity-30 pointer-events-none"
      />
      <div className="hidden lg:block absolute right-0 bottom-0 h-full w-96 bg-gradient-to-r from-[#270D42] via-[#270D42]/65 to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 items-start">
          {/* Brand */}
          <div className="space-y-3">
            <Logo variant="dark" className="h-20 w-auto" />
            <p className="font-serif italic text-xs text-gold">
              Every Age. Every Imagination. Every Story.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-1.5 text-sm text-cream/85">
              <li><Link to="/" className="hover:text-gold transition">▸ Home</Link></li>
              <li><Link to="/books" className="hover:text-gold transition">▸ Shop</Link></li>
              <li><Link to="/bestsellers" className="hover:text-gold transition">▸ Best Sellers</Link></li>
              <li><Link to="/bundles" className="hover:text-gold transition">▸ Bundles</Link></li>
              <li><Link to="/about" className="hover:text-gold transition">▸ About Us</Link></li>
              <li><Link to="/contact" className="hover:text-gold transition">▸ Contact</Link></li>
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-3">Genres</h3>
            <ul className="space-y-1.5 text-sm text-cream/85">
              <li><Link to="/category/little-readers" className="hover:text-gold transition">▸ Children&apos;s Stories</Link></li>
              <li><Link to="/genre/romance" className="hover:text-gold transition">▸ Romance Stories</Link></li>
              <li><Link to="/genre/adventure" className="hover:text-gold transition">▸ Adventure Stories</Link></li>
              <li><Link to="/genre/horror" className="hover:text-gold transition">▸ Horror Stories</Link></li>
              <li><Link to="/genre/fantasy" className="hover:text-gold transition">▸ Fantasy Stories</Link></li>
              <li><Link to="/genre/mystery-thriller" className="hover:text-gold transition">▸ Mystery Stories</Link></li>
              <li><Link to="/books" className="hover:text-gold transition">▸ And More</Link></li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-3">Information</h3>
            <ul className="space-y-1.5 text-sm text-cream/85">
              <li><Link to="/faq" className="hover:text-gold transition">▸ FAQs</Link></li>
              <li><Link to="/faq" className="hover:text-gold transition">▸ Instant Delivery</Link></li>
              <li><Link to="/refund-policy" className="hover:text-gold transition">▸ Refund Policy</Link></li>
              <li><Link to="/terms" className="hover:text-gold transition">▸ Terms &amp; Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-gold transition">▸ Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Follow Us */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-3">Follow Us</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {/* YouTube */}
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StoryNest Books on YouTube"
                title="YouTube — @StoryNestBook"
                className="w-9 h-9 rounded-full bg-[#FF0000] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StoryNest Books on Instagram"
                title="Instagram — @storynestbookco"
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StoryNest Books on Facebook"
                title="Facebook — storynestbookco"
                className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* TikTok */}
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StoryNest Books on TikTok"
                title="TikTok — @storynestbook"
                className="w-9 h-9 rounded-full bg-[#010101] border border-white/25 text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
            <p className="text-xs text-cream/70 mt-4">
              Instant PDF &amp; EPUB delivery powered by Gumroad.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-cream/15 text-center text-xs text-cream/75">
          © {year} StoryNest Books. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
