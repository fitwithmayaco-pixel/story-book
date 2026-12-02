import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import {
  Search,
  Heart,
  User,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCatalog } from '../lib/CatalogContext';
import { useAuth } from '../lib/auth';
import { useWishlist } from '../lib/wishlist';
import { useBag } from '../lib/bag';
import { Logo } from './Logo';

export function Header() {
  const { catalog } = useCatalog();
  const { user, isAdmin } = useAuth();
  const { bookIds: wishlistIds } = useWishlist();
  const { bookIds: bagIds, open: openBag } = useBag();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/books?q=${encodeURIComponent(q)}` : '/books');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-lavender/35 shadow-sm transition-all">
      {/* Top Row: Logo, Tagline, Search, Account Icons */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-2">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <Link
            to="/"
            className="shrink-0 flex items-center group"
            aria-label="StoryNest Books Home"
          >
            <Logo
              variant="light"
              className="h-12 sm:h-16 w-auto transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Center Tagline */}
          <div className="hidden xl:flex items-center gap-2 text-sm font-serif italic text-navy/85">
            <Sparkles className="w-4 h-4 text-gold animate-twinkle" />
            <span>Every Age. Every Imagination. Every Story.</span>
            <Sparkles className="w-4 h-4 text-gold animate-twinkle" />
          </div>

          {/* Search + Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative group">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search books, genres, or topics..."
                className="w-56 lg:w-72 pl-4 pr-11 py-2 rounded-full bg-[#FAF6FE] border border-lavender/50 text-xs text-navy placeholder:text-navy/45 shadow-inner focus:outline-none focus:border-plum focus:bg-white focus:ring-2 focus:ring-lavender/40 transition-all"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1 w-8 h-8 rounded-full bg-gradient-to-br from-plum to-navy hover:scale-105 text-white flex items-center justify-center shadow transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-navy to-plum text-gold px-3.5 py-1.5 text-xs font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <Link
              to="/wishlist"
              className="relative flex flex-col items-center p-1.5 rounded-xl text-navy hover:text-plum hover:bg-cream-light transition"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              <span className="hidden sm:block text-[10px] font-medium mt-0.5">Wishlist</span>
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/account' : '/login'}
              className="flex flex-col items-center p-1.5 rounded-xl text-navy hover:text-plum hover:bg-cream-light transition"
              aria-label={user ? 'My Account' : 'Log In'}
            >
              <User className="w-5 h-5" />
              <span className="hidden sm:block text-[10px] font-medium mt-0.5">
                {user ? 'Account' : 'Login'}
              </span>
            </Link>

            <button
              type="button"
              onClick={openBag}
              className="relative flex flex-col items-center p-1.5 rounded-xl text-navy hover:text-plum hover:bg-cream-light transition cursor-pointer"
              aria-label="Reading Bag"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden sm:block text-[10px] font-medium mt-0.5">Bag</span>
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gradient-to-r from-gold to-gold-dark text-navy text-[10px] font-bold flex items-center justify-center shadow">
                {bagIds.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl bg-cream-light hover:bg-lavender/25 text-navy cursor-pointer transition"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Second Row: Royal Purple Pill Navigation */}
        <nav className="hidden lg:flex justify-center pb-1.5 pt-1">
          <div className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#361258] via-[#562288] to-[#361258] px-3 py-1.5 shadow-lg border border-gold/25">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#F6D38E] via-[#E8B85C] to-[#DFA344] text-navy shadow-md scale-[1.02]'
                    : 'text-white/95 hover:text-gold hover:bg-white/10'
                }`
              }
            >
              Home
            </NavLink>

            {/* Shop Dropdown */}
            <div className="relative group">
              <NavLink
                to="/books"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy font-semibold shadow-md'
                      : 'text-white/95 hover:text-gold hover:bg-white/10'
                  }`
                }
              >
                Shop <ChevronDown className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-200" />
              </NavLink>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute left-0 top-full pt-2 w-64 z-50">
                <div className="bg-white rounded-2xl shadow-2xl border border-lavender/35 p-2">
                  <Link
                    to="/books"
                    className="block px-3.5 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-cream-light transition"
                  >
                    All Books
                  </Link>
                  {catalog.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="block px-3.5 py-2 rounded-xl hover:bg-cream-light transition"
                    >
                      <div className="text-sm font-semibold text-navy">{cat.name}</div>
                      {cat.tagline && (
                        <div className="text-xs text-navy/60">{cat.tagline}</div>
                      )}
                    </Link>
                  ))}
                  <div className="border-t border-navy/10 my-1.5" />
                  <Link to="/bestsellers" className="block px-3.5 py-1.5 rounded-xl text-sm text-navy hover:bg-cream-light transition">
                    Best Sellers
                  </Link>
                  <Link to="/new-releases" className="block px-3.5 py-1.5 rounded-xl text-sm text-navy hover:bg-cream-light transition">
                    New Releases
                  </Link>
                  <Link to="/free-books" className="block px-3.5 py-1.5 rounded-xl text-sm text-emerald-700 font-semibold hover:bg-cream-light transition">
                    Free Books
                  </Link>
                </div>
              </div>
            </div>

            {/* Genres Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-sm font-medium text-white/95 hover:text-gold hover:bg-white/10 transition-all duration-200 cursor-pointer"
              >
                Genres <ChevronDown className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-200" />
              </button>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute left-0 top-full pt-2 w-[420px] z-50">
                <div className="bg-white rounded-2xl shadow-2xl border border-lavender/35 p-3 grid grid-cols-2 gap-1">
                  {catalog.genres.slice(0, 16).map((g) => (
                    <Link
                      key={g.id}
                      to={`/genre/${g.slug}`}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium text-navy hover:bg-cream-light transition"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <NavLink
              to="/bundles"
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy font-semibold shadow-md'
                    : 'text-white/95 hover:text-gold hover:bg-white/10'
                }`
              }
            >
              Bundles
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy font-semibold shadow-md'
                    : 'text-white/95 hover:text-gold hover:bg-white/10'
                }`
              }
            >
              About Us
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy font-semibold shadow-md'
                    : 'text-white/95 hover:text-gold hover:bg-white/10'
                }`
              }
            >
              Contact
            </NavLink>
          </div>
        </nav>
      </div>

      {/* Smooth Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-lavender/30 bg-white/95 backdrop-blur-lg px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto animate-fade-up">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books, genres, authors..."
              className="w-full pl-4 pr-11 py-2.5 rounded-full bg-cream-light border border-lavender/45 text-sm text-navy focus:outline-none focus:border-plum"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1.5 w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2.5 text-sm font-medium">
            <Link to="/books" onClick={() => setMobileOpen(false)} className="p-3 rounded-2xl bg-cream-light text-navy font-semibold text-center">
              All Books
            </Link>
            <Link to="/bundles" onClick={() => setMobileOpen(false)} className="p-3 rounded-2xl bg-cream-light text-navy font-semibold text-center">
              Bundles
            </Link>
            <Link to="/bestsellers" onClick={() => setMobileOpen(false)} className="p-3 rounded-2xl bg-cream-light text-navy font-semibold text-center">
              Best Sellers
            </Link>
            <Link to="/free-books" onClick={() => setMobileOpen(false)} className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 font-semibold text-center">
              Free Books
            </Link>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-navy/50 mb-2">
              Browse by Age
            </p>
            <div className="grid grid-cols-2 gap-2">
              {catalog.categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl bg-[#FAF6FE] border border-lavender/30 hover:bg-cream-light text-xs font-semibold text-navy"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-navy/10 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex gap-4">
              <Link to="/about" onClick={() => setMobileOpen(false)} className="text-navy/80">About</Link>
              <Link to="/contact" onClick={() => setMobileOpen(false)} className="text-navy/80">Contact</Link>
              <Link to="/faq" onClick={() => setMobileOpen(false)} className="text-navy/80">FAQ</Link>
            </div>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-navy text-gold px-3.5 py-1.5 text-xs font-semibold"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
