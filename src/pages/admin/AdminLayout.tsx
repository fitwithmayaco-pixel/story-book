import { useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  Tags,
  Receipt,
  Users,
  TicketPercent,
  MessageSquare,
  Sparkles,
  Mail,
  BarChart3,
  Settings,
  ArrowLeft,
  RefreshCw,
  Menu,
  X,
  Plus,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { Logo } from '../../components/Logo';

const NAV_GROUPS = [
  {
    heading: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    heading: 'Catalog',
    items: [
      { to: '/admin/books', label: 'Manage Books', icon: BookOpen },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree },
      { to: '/admin/genres', label: 'Genres', icon: Tags },
    ],
  },
  {
    heading: 'Engagement',
    items: [
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/subscribers', label: 'Subscribers', icon: Mail },
      { to: '/admin/orders', label: 'Orders', icon: Receipt },
      { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
      { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
    ],
  },
  {
    heading: 'Storefront',
    items: [
      { to: '/admin/homepage', label: 'Homepage', icon: Sparkles },
      { to: '/admin/settings', label: 'Website Settings', icon: Settings },
    ],
  },
];

export function AdminLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { user, profile, profileError, isAdmin, loading, refreshProfile, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6FE] flex items-center justify-center">
        <div className="text-center space-y-2 animate-fade-up">
          <div className="w-10 h-10 rounded-full border-3 border-lavender border-t-navy animate-spin mx-auto" />
          <p className="text-sm font-medium text-navy/70">Checking admin access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF6FE] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-lavender/40 shadow-xl p-8 text-center space-y-4 animate-fade-up">
          <h1 className="font-serif text-3xl font-bold text-navy">Admin Access Required</h1>
          <p className="text-sm text-navy/70">
            Your account ({user.email}) does not currently show administrator privileges
            {profile ? ` (current role: "${profile.role}")` : ' (profile row not loaded)'}.
          </p>
          {profileError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800 text-left">
              <strong>Database Error:</strong> {profileError}
              <p className="mt-1">
                Run <code>supabase/fix-permissions.sql</code> in Supabase SQL Editor, then click Refresh Access below.
              </p>
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy px-5 py-2.5 text-sm font-semibold shadow cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Refresh Access
            </button>
            <Link
              to="/"
              className="inline-block rounded-full bg-navy text-cream px-5 py-2.5 text-sm font-semibold"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/admin" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5">
          <Logo variant="dark" className="h-11 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-cream/80 hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="p-3.5 flex-1 overflow-y-auto space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-gold/75">
              {group.heading}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy font-semibold shadow-md translate-x-0.5'
                        : 'text-cream/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Admin Profile Card */}
      <div className="p-4 border-t border-white/10 bg-black/15 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold to-gold-dark text-navy font-bold text-sm flex items-center justify-center shrink-0">
            {(profile?.full_name || user.email || 'A').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {profile?.full_name || 'Administrator'}
            </p>
            <p className="text-[11px] text-cream/65 truncate">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-gold hover:text-white font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Storefront
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1 text-xs text-cream/70 hover:text-rose-300 cursor-pointer transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF6FE] via-[#F4ECFC] to-[#FAF6FE] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 bg-gradient-to-b from-[#240B3D] via-[#351357] to-[#210939] text-cream shrink-0 sticky top-0 h-screen shadow-2xl">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-dark/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-gradient-to-b from-[#240B3D] via-[#351357] to-[#210939] text-cream h-full shadow-2xl animate-slide-in-left">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Glass Bar */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-lavender/35 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-cream-light text-navy hover:bg-lavender/25 cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-navy truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-navy/60 truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/admin/books"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] hover:shadow-md text-white px-3.5 sm:px-4 py-2 text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5 text-gold" />
              <span className="hidden sm:inline">Add Book</span>
            </Link>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-cream-light hover:bg-lavender/25 border border-lavender/40 text-navy px-3.5 py-2 text-xs font-semibold transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Site</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto animate-fade-up">
          {children}
        </main>
      </div>
    </div>
  );
}
