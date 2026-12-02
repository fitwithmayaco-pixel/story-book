import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import {
  Users,
  BookOpen,
  MousePointerClick,
  Plus,
  FolderTree,
  Tags,
  Sparkles,
  ArrowRight,
  Globe,
  Share2,
  Copy,
  Check,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatPrice } from '../../lib/catalog';
import { useCatalog } from '../../lib/CatalogContext';
import { useSEO } from '../../lib/seo';
import type { DashboardStats, Order, Profile } from '../../lib/types';
import { AdminLayout } from './AdminLayout';

export function AdminDashboardPage() {
  useSEO({ title: 'Admin Dashboard' });
  const { catalog } = useCatalog();
  const [includeSample, setIncludeSample] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .rpc('admin_dashboard_stats', { p_include_sample: includeSample })
      .then(async ({ data, error }) => {
        if (!error && data) {
          setStats(data as DashboardStats);
          return;
        }
        const [booksRes, custRes, subRes] = await Promise.all([
          supabase!.from('books').select('id', { count: 'exact', head: true }).eq('status', 'published'),
          supabase!.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
          supabase!.from('newsletter_subscribers').select('id', { count: 'exact', head: true }),
        ]);
        setStats({
          total_revenue: 0,
          total_orders: 0,
          total_customers: custRes.count ?? 0,
          published_books: booksRes.count ?? 0,
          sample_orders: 0,
          subscribers: subRes.count ?? 0,
          pending_reviews: 0,
          clicks_30d: 0,
          sales_over_time: [],
          revenue_by_category: [],
          bestselling_books: [],
          top_clicked: [],
        });
      });

    let q = supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(6);
    if (!includeSample) q = q.eq('is_sample', false);
    q.then(({ data, error }) => {
      if (!error && data) setRecentOrders(data as Order[]);
    });
  }, [includeSample]);

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Manage your StoryNest catalog, categories, Gumroad links and subscribers"
    >
      {/* Quick Actions Banner */}
      <div className="mb-6 rounded-3xl bg-gradient-to-r from-[#2D0E4B] via-[#4D1E7C] to-[#361258] text-white p-6 shadow-xl border border-gold/25 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gold">
            <Sparkles className="w-3.5 h-3.5" /> StoryNest Studio
          </span>
          <h2 className="font-serif text-2xl font-bold mt-1">
            Publish Thumbnails &amp; Gumroad Links
          </h2>
          <p className="text-xs sm:text-sm text-cream/80 mt-1 max-w-xl">
            Add your books with cover thumbnails and Gumroad URLs — they appear live on your storefront immediately.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/admin/books"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F6D38E] to-[#DFA344] text-navy font-semibold px-5 py-2.5 text-xs shadow hover:brightness-105 transition"
          >
            <Plus className="w-4 h-4" /> Add New Book
          </Link>
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold px-4 py-2.5 text-xs transition"
          >
            <FolderTree className="w-4 h-4 text-gold" /> Categories
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard
          label="Published Books"
          value={String(stats?.published_books ?? catalog.books.length)}
          icon={BookOpen}
          accent="from-[#5B218C] to-[#3B155F]"
        />
        <KpiCard
          label="Categories"
          value={String(catalog.categories.length)}
          icon={FolderTree}
          accent="from-[#7C3AED] to-[#5B21B6]"
        />
        <KpiCard
          label="Genres"
          value={String(catalog.genres.length)}
          icon={Tags}
          accent="from-[#D97706] to-[#B45309]"
        />
        <KpiCard
          label="Subscribers"
          value={String(stats?.subscribers ?? 0)}
          icon={Users}
          accent="from-[#059669] to-[#047857]"
        />
      </div>

      {/* Quick Links Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          {
            title: 'Manage Books',
            desc: 'Upload cover thumbnails, set prices & Gumroad URLs.',
            to: '/admin/books',
            icon: BookOpen,
          },
          {
            title: 'Manage Categories & Genres',
            desc: 'Add new age collections and story genres without code.',
            to: '/admin/categories',
            icon: FolderTree,
          },
          {
            title: 'Customize Homepage',
            desc: 'Edit hero headline, subheadline, CTA & site settings.',
            to: '/admin/homepage',
            icon: Sparkles,
          },
        ].map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className="group bg-white rounded-2xl border border-lavender/40 p-5 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-cream-light text-plum flex items-center justify-center mb-3 group-hover:bg-navy group-hover:text-gold transition-colors">
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy">{card.title}</h3>
              <p className="text-xs text-navy/65 mt-1">{card.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-plum mt-4 group-hover:translate-x-1 transition-transform">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        ))}
      </div>

      {/* Sales / Revenue Charts */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-lavender/35 p-4">
        <div className="text-xs text-navy/75">
          <strong>Sales &amp; Gumroad Sync:</strong> Revenue ({formatPrice(stats?.total_revenue ?? 0)}) &bull; Paid Orders ({stats?.total_orders ?? 0}) &bull; Customers ({stats?.total_customers ?? 0})
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
          <input
            type="checkbox"
            checked={includeSample}
            onChange={(e) => setIncludeSample(e.target.checked)}
          />
          Include sample orders
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">Sales Over Time (30 Days)</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.sales_over_time || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe6fa" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#3B155F" fill="#B8A5D6" fillOpacity={0.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">Revenue by Category</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.revenue_by_category || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe6fa" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#E8B85C" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders & Bestsellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-navy/60">No orders recorded here yet — purchases happen on Gumroad.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm border-b border-navy/10 pb-2.5">
                  <div>
                    <p className="font-semibold text-navy">{o.order_number}</p>
                    <p className="text-xs text-navy/60">{o.customer_email}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-navy">{formatPrice(o.total)}</p>
                    <p className="text-[11px] capitalize text-emerald-700">{o.payment_status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">Bestselling Books</h2>
          {(stats?.bestselling_books || []).length === 0 ? (
            <p className="text-sm text-navy/60">Sales rankings will appear once Gumroad orders sync.</p>
          ) : (
            <div className="space-y-3">
              {stats!.bestselling_books.map((b) => (
                <div key={b.book_id} className="flex items-center justify-between text-sm border-b border-navy/10 pb-2.5">
                  <div>
                    <p className="font-semibold text-navy">{b.title}</p>
                    <p className="text-xs text-navy/60">{b.units} units</p>
                  </div>
                  <p className="font-bold text-navy">{formatPrice(b.revenue)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

interface VisitorStats {
  total_visits: number;
  by_country: { country_code: string; country_name: string; visits: number }[];
  by_source: { source: string; visits: number }[];
  by_device: { device: string; visits: number }[];
  recent_visits: {
    id: number;
    landing_path: string;
    traffic_source: string;
    country_code: string;
    country_name: string;
    city: string | null;
    device_type: string;
    utm_campaign: string | null;
    created_at: string;
  }[];
}

export function AdminAnalyticsPage() {
  useSEO({ title: 'Admin Analytics' });
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [visitors, setVisitors] = useState<VisitorStats | null>(null);
  const [needSql, setNeedSql] = useState(false);
  const [copiedSource, setCopiedSource] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.rpc('admin_dashboard_stats', { p_include_sample: true }).then(({ data, error }) => {
      if (!error && data) setStats(data as DashboardStats);
    });
    supabase.rpc('admin_visitor_stats', { p_days: 30 }).then(({ data, error }) => {
      if (error) setNeedSql(true);
      else if (data) setVisitors(data as VisitorStats);
    });
  }, []);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://storynestbooks.com';
  const socialLinks = [
    { name: 'Instagram', param: 'instagram' },
    { name: 'Facebook', param: 'facebook' },
    { name: 'YouTube', param: 'youtube' },
    { name: 'TikTok', param: 'tiktok' },
    { name: 'Pinterest', param: 'pinterest' },
  ];

  const copyUtm = (param: string) => {
    navigator.clipboard?.writeText(`${origin}/?utm_source=${param}&utm_medium=social`);
    setCopiedSource(param);
    setTimeout(() => setCopiedSource(''), 2000);
  };

  return (
    <AdminLayout
      title="Visitor Country & Social Analytics"
      subtitle="See which countries (UK, US, PK...) and social platforms (Instagram, Facebook, YouTube) bring visitors"
    >
      {needSql && (
        <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
          <strong>Setup needed:</strong> Run <code>supabase/add-visitor-analytics.sql</code> in Supabase SQL Editor to start recording visitor countries &amp; social media sources.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard label="Visitors (30d)" value={String(visitors?.total_visits ?? 0)} icon={Users} accent="from-[#5B218C] to-[#3B155F]" />
        <KpiCard label="Countries Reached" value={String(visitors?.by_country.length ?? 0)} icon={Globe} accent="from-[#2563EB] to-[#1D4ED8]" />
        <KpiCard label="Traffic Sources" value={String(visitors?.by_source.length ?? 0)} icon={Share2} accent="from-[#059669] to-[#047857]" />
        <KpiCard label="Gumroad Clicks (30d)" value={String(stats?.clicks_30d ?? 0)} icon={MousePointerClick} accent="from-[#D97706] to-[#B45309]" />
      </div>

      {/* Country & Social Media Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">
            Visitors by Country (UK, US, etc.)
          </h2>
          {(visitors?.by_country || []).length === 0 ? (
            <p className="text-sm text-navy/60">No country visits logged yet.</p>
          ) : (
            <div className="space-y-3">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={visitors!.by_country.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#efe6fa" />
                    <XAxis dataKey="country_code" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="visits" fill="#58228E" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="divide-y divide-navy/10">
                {visitors!.by_country.map((c) => (
                  <div key={c.country_code} className="py-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-navy">
                      {c.country_name} <span className="text-xs text-navy/50">({c.country_code})</span>
                    </span>
                    <span className="font-bold text-plum">{c.visits}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">
            Social Media &amp; Traffic Sources
          </h2>
          {(visitors?.by_source || []).length === 0 ? (
            <p className="text-sm text-navy/60">No traffic sources logged yet.</p>
          ) : (
            <div className="space-y-3">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={visitors!.by_source}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#efe6fa" />
                    <XAxis dataKey="source" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="visits" fill="#E8B85C" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="divide-y divide-navy/10">
                {visitors!.by_source.map((s) => (
                  <div key={s.source} className="py-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-navy">{s.source}</span>
                    <span className="font-bold text-plum">{s.visits}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Social Bio UTM Link Builder */}
      <div className="bg-white rounded-3xl border border-lavender/35 p-6 shadow-xs mb-8">
        <h2 className="font-serif text-lg font-bold text-navy mb-1">
          Social Media Tracking Links (100% Accurate Attribution)
        </h2>
        <p className="text-xs text-navy/65 mb-4">
          Instagram/TikTok/Facebook apps kabhi-kabhi referrer hide kar dete hain. Apne bio aur posts mein ye tracking links lagayein taaki exact pata chale visitor kahan se aaya:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {socialLinks.map((s) => (
            <div key={s.param} className="rounded-2xl bg-cream-light border border-lavender/35 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-navy">{s.name}</p>
                <p className="text-[11px] text-navy/60 truncate">?utm_source={s.param}&amp;utm_medium=social</p>
              </div>
              <button
                type="button"
                onClick={() => copyUtm(s.param)}
                className="inline-flex items-center gap-1 rounded-full bg-navy text-gold px-3 py-1.5 text-xs font-semibold cursor-pointer shrink-0"
              >
                {copiedSource === s.param ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSource === s.param ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Visitors Table */}
      <div className="bg-white rounded-3xl border border-lavender/35 overflow-x-auto shadow-xs">
        <div className="p-5 border-b border-navy/10">
          <h2 className="font-serif text-lg font-bold text-navy">Recent Visitors</h2>
        </div>
        {(visitors?.recent_visits || []).length === 0 ? (
          <p className="p-6 text-sm text-navy/60">No visits logged yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-light text-xs uppercase text-navy/65">
              <tr>
                <th className="p-4">Country</th>
                <th className="p-4">Social / Source</th>
                <th className="p-4">Page</th>
                <th className="p-4">Device</th>
                <th className="p-4">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              {visitors!.recent_visits.map((v) => (
                <tr key={v.id} className="hover:bg-cream-light/40">
                  <td className="p-4 font-medium text-navy">
                    {v.country_name}
                    {v.city ? <span className="text-xs text-navy/55"> • {v.city}</span> : null}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-lavender/25 text-navy">
                      {v.traffic_source}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-navy/75 truncate max-w-[200px]">{v.landing_path}</td>
                  <td className="p-4 text-xs capitalize text-navy/70">{v.device_type}</td>
                  <td className="p-4 text-xs text-navy/60">{new Date(v.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminOrdersPage() {
  useSEO({ title: 'Manage Orders' });
  const [orders, setOrders] = useState<Order[]>([]);
  const [info, setInfo] = useState('');

  const load = () => {
    if (!supabase) return;
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setInfo('Orders table is not enabled in Simple Setup yet (purchases are handled directly on Gumroad).');
        else setOrders((data as Order[]) || []);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: Order['payment_status']) => {
    if (!supabase) return;
    await supabase.from('orders').update({ payment_status: status }).eq('id', id);
    load();
  };

  return (
    <AdminLayout title="Manage Orders" subtitle="Orders synced from Gumroad">
      {info ? (
        <div className="bg-white rounded-3xl border border-lavender/35 p-8 text-center text-sm text-navy/75">
          {info}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-lavender/35 p-8 text-center text-sm text-navy/75">
          No orders recorded yet.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-lavender/35 overflow-x-auto shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-light text-xs uppercase text-navy/65">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream-light/40">
                  <td className="p-4">
                    <div className="font-semibold text-navy">{o.order_number}</div>
                    <div className="text-xs text-navy/55">{o.payment_reference}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-navy">{o.customer_name || '—'}</div>
                    <div className="text-xs text-navy/60">{o.customer_email}</div>
                  </td>
                  <td className="p-4 text-xs text-navy/80">
                    {(o.order_items || []).map((i) => i.product_title_snapshot).join(', ')}
                  </td>
                  <td className="p-4 font-bold text-navy">{formatPrice(o.total)}</td>
                  <td className="p-4">
                    <select
                      value={o.payment_status}
                      onChange={(e) => void updateStatus(o.id, e.target.value as Order['payment_status'])}
                      className="rounded-xl border border-navy/20 px-2.5 py-1.5 text-xs bg-white"
                    >
                      {['pending', 'paid', 'refunded', 'partially_refunded', 'failed', 'disputed'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}

export function AdminCustomersPage() {
  useSEO({ title: 'Manage Customers' });
  const [profiles, setProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setProfiles((data as Profile[]) || []));
  }, []);

  return (
    <AdminLayout title="Manage Customers" subtitle="Registered accounts and admin roles">
      <div className="bg-white rounded-3xl border border-lavender/35 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-light text-xs uppercase text-navy/65">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Newsletter</th>
              <th className="p-4">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10">
            {profiles.map((p) => (
              <tr key={p.id} className="hover:bg-cream-light/40">
                <td className="p-4 font-medium text-navy">{p.full_name || '—'}</td>
                <td className="p-4 text-navy/80">{p.email}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${p.role === 'admin' ? 'bg-navy text-gold' : 'bg-cream-light text-navy'}`}>
                    {p.role}
                  </span>
                </td>
                <td className="p-4 text-xs">{p.newsletter_opt_in ? 'Subscribed' : 'No'}</td>
                <td className="p-4 text-xs text-navy/60">{new Date(p.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-lavender/35 p-5 shadow-xs hover:shadow-md transition flex items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-navy/60">{label}</p>
        <p className="text-2xl sm:text-3xl font-bold text-navy mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shadow-md shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
