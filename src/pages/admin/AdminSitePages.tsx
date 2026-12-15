import { useEffect, useState, type FormEvent } from 'react';
import { Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCatalog } from '../../lib/CatalogContext';
import { useSEO } from '../../lib/seo';
import type { NewsletterSubscriber } from '../../lib/types';
import { AdminLayout } from './AdminLayout';

export function AdminHomepagePage() {
  useSEO({ title: 'Homepage Management' });
  const { catalog, refresh } = useCatalog();
  const [headline, setHeadline] = useState(catalog.settings.hero?.headline || 'StoryNest Books');
  const [subheadline, setSubheadline] = useState(catalog.settings.hero?.subheadline || '');
  const [ctaLabel, setCtaLabel] = useState(catalog.settings.hero?.cta_label || 'Explore Books');
  const [image, setImage] = useState(catalog.settings.hero?.image || '/images/site/hero.jpg');
  const [msg, setMsg] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from('site_settings').upsert({
      key: 'hero',
      value: {
        ...catalog.settings.hero,
        headline,
        subheadline,
        cta_label: ctaLabel,
        image,
      },
    });
    if (error) setMsg(error.message);
    else {
      setMsg('Homepage hero updated!');
      await refresh();
    }
  };

  return (
    <AdminLayout title="Homepage Management" subtitle="Customize your hero banner headline, copy and artwork">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white rounded-3xl border border-lavender/40 p-6 space-y-4 shadow-xs">
          <h2 className="font-serif text-xl font-bold text-navy">Hero Banner Settings</h2>
          <div>
            <label className="block text-xs font-semibold text-navy/70 mb-1">Headline</label>
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/70 mb-1">Subheadline</label>
            <textarea
              rows={3}
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy/70 mb-1">CTA Button Label</label>
              <input
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy/70 mb-1">Hero Image Path / URL</label>
              <input
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] text-white px-7 py-2.5 text-sm font-semibold cursor-pointer shadow"
          >
            Save Homepage
          </button>
          {msg && <p className="text-xs text-emerald-700 font-semibold">{msg}</p>}
        </form>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-lavender/40 p-5 shadow-xs space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-navy/55">Hero Artwork Preview</p>
          <div className="rounded-2xl overflow-hidden border border-lavender/35 aspect-[16/9] bg-cream-light">
            <img src={image} alt="Hero preview" className="w-full h-full object-cover" />
          </div>
          <p className="font-serif text-lg font-bold text-navy">{headline}</p>
          <p className="text-xs text-navy/70">{subheadline}</p>
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminSubscribersPage() {
  useSEO({ title: 'Newsletter Subscribers' });
  const [subs, setSubs] = useState<NewsletterSubscriber[]>([]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setSubs((data as NewsletterSubscriber[]) || []));
  }, []);

  const exportCsv = () => {
    const rows = ['email,status,source,created_at', ...subs.map((s) => `${s.email},${s.subscription_status},${s.source || ''},${s.created_at}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'storynest-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout title="Newsletter Subscribers" subtitle="Export and manage your StoryNest reader list">
      <div className="mb-4 flex justify-between items-center">
        <p className="text-sm text-navy/70">{subs.length} total subscribers</p>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-full bg-navy text-cream px-5 py-2 text-xs font-semibold cursor-pointer shadow"
        >
          <Download className="w-4 h-4 text-gold" /> Export CSV
        </button>
      </div>
      <div className="bg-white rounded-3xl border border-lavender/35 divide-y divide-navy/10 shadow-xs">
        {subs.length === 0 ? (
          <p className="p-6 text-sm text-navy/60">No newsletter subscribers yet.</p>
        ) : (
          subs.map((s) => (
            <div key={s.id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-navy">{s.email}</p>
                <p className="text-xs text-navy/55">Source: {s.source || 'website'}</p>
              </div>
              <span className="text-xs capitalize px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                {s.subscription_status}
              </span>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminSettingsPage() {
  useSEO({ title: 'Website Settings' });
  const { catalog, refresh } = useCatalog();
  const [annText, setAnnText] = useState(catalog.settings.announcement?.text || '');
  const [annCode, setAnnCode] = useState(catalog.settings.announcement?.code || '');
  const [annEnabled, setAnnEnabled] = useState(catalog.settings.announcement?.enabled ?? true);
  const [gumroadUrl, setGumroadUrl] = useState(catalog.settings.store?.gumroad_store_url || 'https://storynestbooks.gumroad.com');
  const [supportEmail, setSupportEmail] = useState(catalog.settings.store?.support_email || 'hello@storynestbooks.com');
  const [socialInstagram, setSocialInstagram] = useState(catalog.settings.store?.social_instagram || 'https://www.instagram.com/storynestbookco');
  const [socialFacebook, setSocialFacebook] = useState(catalog.settings.store?.social_facebook || 'https://www.facebook.com/storynestbookco');
  const [socialTiktok, setSocialTiktok] = useState(catalog.settings.store?.social_tiktok || 'https://www.tiktok.com/@storynestbook');
  const [socialYoutube, setSocialYoutube] = useState(catalog.settings.store?.social_youtube || 'https://www.youtube.com/@StoryNestBook');
  const [msg, setMsg] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    await supabase.from('site_settings').upsert([
      {
        key: 'announcement',
        value: { enabled: annEnabled, text: annText, code: annCode, link: '/books' },
      },
      {
        key: 'store',
        value: {
          ...catalog.settings.store,
          gumroad_store_url: gumroadUrl,
          support_email: supportEmail,
          social_instagram: socialInstagram,
          social_facebook: socialFacebook,
          social_tiktok: socialTiktok,
          social_youtube: socialYoutube,
        },
      },
    ]);
    setMsg('Website settings saved!');
    await refresh();
  };

  return (
    <AdminLayout title="Website Settings" subtitle="Configure announcement bar, Gumroad storefront URL and support email">
      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-lavender/40 p-6 space-y-4 max-w-2xl shadow-xs">
        <h2 className="font-serif text-xl font-bold text-navy">Announcement Bar &amp; Store</h2>
        <label className="flex items-center gap-2 text-sm text-navy cursor-pointer">
          <input type="checkbox" checked={annEnabled} onChange={(e) => setAnnEnabled(e.target.checked)} />
          Show announcement bar at top of storefront
        </label>
        <div>
          <label className="block text-xs font-semibold text-navy/70 mb-1">Announcement Text</label>
          <input
            value={annText}
            onChange={(e) => setAnnText(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy/70 mb-1">Promo Code Badge</label>
          <input
            value={annCode}
            onChange={(e) => setAnnCode(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy/70 mb-1">Gumroad Storefront URL</label>
          <input
            type="url"
            value={gumroadUrl}
            onChange={(e) => setGumroadUrl(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy/70 mb-1">Support Email</label>
          <input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-navy/70 mb-1">Instagram URL</label>
            <input
              type="url"
              value={socialInstagram}
              onChange={(e) => setSocialInstagram(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/70 mb-1">Facebook URL</label>
            <input
              type="url"
              value={socialFacebook}
              onChange={(e) => setSocialFacebook(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/70 mb-1">TikTok URL</label>
            <input
              type="url"
              value={socialTiktok}
              onChange={(e) => setSocialTiktok(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/70 mb-1">YouTube URL</label>
            <input
              type="url"
              value={socialYoutube}
              onChange={(e) => setSocialYoutube(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] text-white px-7 py-2.5 text-sm font-semibold cursor-pointer shadow"
        >
          Save Settings
        </button>
        {msg && <p className="text-xs text-emerald-700 font-semibold">{msg}</p>}
      </form>
    </AdminLayout>
  );
}
