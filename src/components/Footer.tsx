import { Link } from 'react-router';
import { Logo } from './Logo';

export function Footer() {
  const year = 2026;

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
            <div className="flex items-center gap-2.5">
              {[
                { label: 'YouTube', bg: 'bg-red-600', text: 'YT', href: 'https://youtube.com' },
                { label: 'Instagram', bg: 'bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600', text: 'IG', href: 'https://instagram.com' },
                { label: 'Facebook', bg: 'bg-blue-600', text: 'f', href: 'https://facebook.com' },
                { label: 'TikTok', bg: 'bg-black border border-white/25', text: 'TT', href: 'https://tiktok.com' },
                { label: 'Pinterest', bg: 'bg-rose-600', text: 'P', href: 'https://pinterest.com' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className={`w-8 h-8 rounded-full ${s.bg} text-white text-[11px] font-bold flex items-center justify-center shadow hover:scale-110 transition`}
                >
                  {s.text}
                </a>
              ))}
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
