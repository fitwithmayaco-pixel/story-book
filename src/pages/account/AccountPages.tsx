import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import {
  User,
  BookOpen,
  Receipt,
  Heart,
  Star,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useCatalog } from '../../lib/CatalogContext';
import { useWishlist } from '../../lib/wishlist';
import { useSEO } from '../../lib/seo';
import { supabase } from '../../lib/supabase';
import { formatPrice, trackAndOpenGumroad } from '../../lib/catalog';
import { BookCard } from '../../components/BookCard';
import type { Order, Review } from '../../lib/types';

export function AccountLayout({ children }: { children: ReactNode }) {
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="py-24 text-center text-sm text-navy/60">Loading account...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const links = [
    { to: '/account', label: 'Account Settings', icon: User },
    { to: '/account/library', label: 'My Library', icon: BookOpen },
    { to: '/account/orders', label: 'My Orders', icon: Receipt },
    { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
    { to: '/account/reviews', label: 'My Reviews', icon: Star },
  ];

  return (
    <div className="bg-cream-light/50 min-h-[75vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-navy">
              Welcome, {profile?.full_name || user.email}
            </h1>
            <p className="text-xs text-navy/65 mt-0.5">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-navy/20 bg-white px-4 py-2 text-xs font-semibold text-navy hover:bg-cream cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3">
            <nav className="bg-white rounded-2xl border border-navy/10 p-2 space-y-1">
              {links.map((l) => {
                const active = location.pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-navy text-gold font-semibold'
                        : 'text-navy hover:bg-cream-light'
                    }`}
                  >
                    <l.icon className="w-4 h-4" />
                    {l.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
          <div className="lg:col-span-9">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AccountPage() {
  useSEO({ title: 'My Account' });
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [newsletter, setNewsletter] = useState(Boolean(profile?.newsletter_opt_in));
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setNewsletter(Boolean(profile?.newsletter_opt_in));
  }, [profile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), newsletter_opt_in: newsletter })
      .eq('id', user.id);
    if (!error) {
      await refreshProfile();
      setMsg('Profile updated.');
    } else {
      setMsg(error.message);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !newPassword) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setPwMsg(error.message);
    else {
      setPwMsg('Password updated successfully.');
      setNewPassword('');
    }
  };

  return (
    <AccountLayout>
      <div className="space-y-6">
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-navy/10 p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-navy">Profile &amp; Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy/70 mb-1.5">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy/70 mb-1.5">Email</label>
              <input
                type="email"
                disabled
                value={profile?.email || user?.email || ''}
                className="w-full rounded-xl border border-navy/10 bg-cream-light/60 px-3.5 py-2.5 text-sm text-navy/70"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-navy/80 cursor-pointer">
            <input
              type="checkbox"
              checked={newsletter}
              onChange={(e) => setNewsletter(e.target.checked)}
            />
            Receive new book releases and seasonal Gumroad offers
          </label>
          <button
            type="submit"
            className="rounded-xl bg-navy text-cream font-semibold px-5 py-2.5 text-sm cursor-pointer"
          >
            Save Changes
          </button>
          {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        </form>

        <form onSubmit={handlePasswordChange} className="bg-white rounded-3xl border border-navy/10 p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-navy">Change Password</h2>
          <div className="max-w-sm">
            <label className="block text-xs font-semibold text-navy/70 mb-1.5">New Password</label>
            <input
              type="password"
              minLength={8}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl border border-navy text-navy font-semibold px-5 py-2.5 text-sm hover:bg-cream-light cursor-pointer"
          >
            Update Password
          </button>
          {pwMsg && <p className="text-xs text-emerald-700">{pwMsg}</p>}
        </form>
      </div>
    </AccountLayout>
  );
}

export function LibraryPage() {
  useSEO({ title: 'My Library' });
  const { user } = useAuth();
  const { catalog } = useCatalog();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('payment_status', 'paid')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data as Order[]) || []);
        setLoading(false);
      });
  }, [user]);

  const purchasedItems = orders.flatMap((o) =>
    (o.order_items || []).map((item) => ({
      ...item,
      orderDate: o.created_at,
      book: catalog.books.find((b) => b.id === item.book_id) || null,
    })),
  );

  return (
    <AccountLayout>
      <div className="bg-white rounded-3xl border border-navy/10 p-6">
        <h2 className="font-serif text-2xl font-bold text-navy mb-2">My Library</h2>
        <p className="text-xs text-navy/65 mb-6">
          Books purchased with your email on Gumroad appear here automatically when synced, or download anytime from your Gumroad Library.
        </p>

        {loading ? (
          <p className="text-sm text-navy/60">Loading library...</p>
        ) : purchasedItems.length === 0 ? (
          <div className="text-center py-10 bg-cream-light/60 rounded-2xl">
            <p className="font-serif text-lg font-semibold text-navy">No purchased books linked yet</p>
            <p className="text-xs text-navy/65 mt-1 max-w-md mx-auto">
              Already bought on Gumroad? Use your Gumroad receipt email or visit your Gumroad Library to download your PDF &amp; EPUB files.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link to="/books" className="rounded-xl bg-navy text-cream px-5 py-2.5 text-xs font-semibold">
                Browse Books
              </Link>
              <a
                href="https://app.gumroad.com/library"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold text-navy px-5 py-2.5 text-xs font-semibold"
              >
                Open Gumroad Library <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {purchasedItems.map((item) => (
              <div key={item.id} className="flex gap-4 p-4 rounded-2xl border border-navy/10">
                <img
                  src={item.book?.cover_image || '/images/site/og-default.jpg'}
                  alt={item.product_title_snapshot}
                  className="w-16 h-24 object-cover rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif font-bold text-sm text-navy truncate">
                    {item.product_title_snapshot}
                  </h3>
                  <p className="text-xs text-navy/60 mt-0.5">
                    Purchased {new Date(item.orderDate).toLocaleDateString()}
                  </p>
                  <p className="text-[11px] font-semibold text-navy/70 mt-1">PDF &amp; EPUB</p>
                  <button
                    type="button"
                    onClick={() =>
                      trackAndOpenGumroad({
                        bookId: item.book_id,
                        gumroadUrl: item.book?.gumroad_url || 'https://app.gumroad.com/library',
                        source: 'customer_library',
                      })
                    }
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-navy text-cream px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Access on Gumroad <ExternalLink className="w-3 h-3 text-gold" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}

export function OrdersPage() {
  useSEO({ title: 'My Orders' });
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data as Order[]) || []);
        setLoading(false);
      });
  }, [user]);

  return (
    <AccountLayout>
      <div className="bg-white rounded-3xl border border-navy/10 p-6">
        <h2 className="font-serif text-2xl font-bold text-navy mb-4">My Orders</h2>
        {loading ? (
          <p className="text-sm text-navy/60">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-navy/70">You don’t have any orders recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-navy/10 p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-navy">{o.order_number}</p>
                  <p className="text-xs text-navy/60">
                    {new Date(o.created_at).toLocaleDateString()} •{' '}
                    {(o.order_items || []).map((i) => i.product_title_snapshot).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 text-xs font-semibold capitalize">
                    {o.payment_status}
                  </span>
                  <span className="font-bold text-navy text-sm">{formatPrice(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}

export function WishlistPage({ insideAccount = false }: { insideAccount?: boolean }) {
  useSEO({ title: 'Wishlist' });
  const { bookIds } = useWishlist();
  const { catalog } = useCatalog();
  const savedBooks = catalog.books.filter((b) => bookIds.includes(b.id));

  const content = (
    <div className="bg-white rounded-3xl border border-navy/10 p-6">
      <h2 className="font-serif text-2xl font-bold text-navy mb-4">
        Saved Wishlist ({savedBooks.length})
      </h2>
      {savedBooks.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-sm text-navy/70">Your wishlist is empty. Tap the heart on any book to save it for later.</p>
          <Link to="/books" className="inline-block mt-4 rounded-xl bg-navy text-cream px-5 py-2.5 text-xs font-semibold">
            Explore Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
          {savedBooks.map((b) => (
            <BookCard key={b.id} book={b} source="wishlist" />
          ))}
        </div>
      )}
    </div>
  );

  if (insideAccount) return <AccountLayout>{content}</AccountLayout>;
  return (
    <div className="bg-cream-light/50 min-h-[70vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{content}</div>
    </div>
  );
}

export function MyReviewsPage() {
  useSEO({ title: 'My Reviews' });
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    if (!supabase || !user) return;
    supabase
      .from('reviews')
      .select('*, book:books(title, slug)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setReviews((data as Review[]) || []));
  }, [user]);

  return (
    <AccountLayout>
      <div className="bg-white rounded-3xl border border-navy/10 p-6">
        <h2 className="font-serif text-2xl font-bold text-navy mb-4">My Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-navy/70">You haven’t written any reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-navy/10 p-4">
                <div className="flex items-center justify-between">
                  <Link to={`/book/${r.book?.slug || ''}`} className="font-serif font-semibold text-navy hover:underline">
                    {r.book?.title || 'Book'}
                  </Link>
                  <span className="text-xs capitalize px-2.5 py-0.5 rounded-full bg-cream text-navy/75">
                    {r.approval_status}
                  </span>
                </div>
                <p className="text-sm text-navy/80 mt-2">{r.review_text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
