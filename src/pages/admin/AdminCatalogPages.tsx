import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Upload, Check, X, Search, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCatalog } from '../../lib/CatalogContext';
import { useSEO } from '../../lib/seo';
import { formatPrice, isFreeBook } from '../../lib/catalog';
import type { Book, Category, Coupon, Genre, Review } from '../../lib/types';
import { AdminLayout } from './AdminLayout';

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function AdminBooksPage() {
  useSEO({ title: 'Manage Books' });
  const { catalog, refresh } = useCatalog();
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<Book> | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');

  const loadBooks = async () => {
    if (!supabase) {
      setBooks(catalog.books);
      return;
    }
    const { data } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });
    setBooks((data as Book[]) || []);
  };

  useEffect(() => {
    void loadBooks();
  }, []);

  const openNew = () => {
    setEditing({
      title: '',
      slug: '',
      subtitle: '',
      author_name: 'StoryNest Originals',
      description: '',
      synopsis: '',
      cover_image: '/images/site/og-default.jpg',
      gumroad_url: 'https://storynestbooks.gumroad.com/l/',
      price: 4.99,
      sale_price: null,
      is_free: false,
      free_read_url: '',
      free_content: '',
      page_count: 32,
      language: 'English',
      has_pdf: true,
      has_epub: true,
      status: 'published',
      is_featured: true,
      is_bestseller: false,
      category_id: catalog.categories[0]?.id || null,
      age_group_id: catalog.ageGroups[0]?.id || null,
      whats_included: ['Complete ebook (PDF + EPUB)'],
    });
    setSelectedGenres([]);
    setMsg('');
    setOkMsg('');
  };

  const openEdit = async (b: Book) => {
    setEditing({ ...b, is_free: isFreeBook(b) });
    setMsg('');
    setOkMsg('');
    if (supabase) {
      const { data } = await supabase.from('book_genres').select('genre_id').eq('book_id', b.id);
      setSelectedGenres((data || []).map((r: { genre_id: string }) => r.genre_id));
    }
  };

  const handleCoverUpload = async (file: File) => {
    if (!supabase || !editing) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMsg('Cover must be JPG, PNG or WebP.');
      return;
    }
    setUploading(true);
    setMsg('');
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ''))}.${ext}`;
    const { error } = await supabase.storage.from('book-covers').upload(path, file, { upsert: true });
    setUploading(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    const { data } = supabase.storage.from('book-covers').getPublicUrl(path);
    setEditing({ ...editing, cover_image: data.publicUrl });
  };

  const handleFreePdfUpload = async (file: File) => {
    if (!supabase || !editing) return;
    if (!['application/pdf', 'application/epub+zip'].includes(file.type)) {
      setMsg('Free e-book file must be PDF or EPUB.');
      return;
    }
    setUploading(true);
    setMsg('');
    const ext = file.name.split('.').pop() || 'pdf';
    const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ''))}.${ext}`;
    const { error } = await supabase.storage.from('free-ebooks').upload(path, file, { upsert: true });
    setUploading(false);
    if (error) {
      setMsg(`${error.message} (Run supabase/add-free-books.sql in SQL Editor or paste a PDF/story link below.)`);
      return;
    }
    const { data } = supabase.storage.from('free-ebooks').getPublicUrl(path);
    setEditing({ ...editing, free_read_url: data.publicUrl });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing) return;
    setSaving(true);
    setMsg('');

    const freeMode = Boolean(editing.is_free);
    const basePayload = {
      title: editing.title,
      slug: editing.slug || slugify(editing.title || 'book'),
      subtitle: editing.subtitle || null,
      author_name: editing.author_name || 'StoryNest Originals',
      description: editing.description || null,
      synopsis: editing.synopsis || null,
      cover_image: editing.cover_image || null,
      gumroad_url: editing.gumroad_url?.trim() || null,
      price: freeMode ? 0 : Number(editing.price ?? 0),
      sale_price: freeMode ? null : editing.sale_price ? Number(editing.sale_price) : null,
      page_count: editing.page_count ? Number(editing.page_count) : null,
      language: editing.language || 'English',
      has_pdf: Boolean(editing.has_pdf),
      has_epub: Boolean(editing.has_epub),
      category_id: editing.category_id || null,
      age_group_id: editing.age_group_id || null,
      status: editing.status || 'published',
      is_featured: Boolean(editing.is_featured),
      is_bestseller: Boolean(editing.is_bestseller),
      whats_included: editing.whats_included || [],
    };
    const fullPayload = {
      ...basePayload,
      is_free: freeMode,
      free_read_url: freeMode ? editing.free_read_url?.trim() || null : null,
      free_content: freeMode ? editing.free_content?.trim() || null : null,
    };

    const saveAttempt = async (payloadToSave: Record<string, unknown>) => {
      if (editing.id) {
        const res = await supabase!.from('books').update(payloadToSave).eq('id', editing.id);
        return { error: res.error, id: editing.id };
      }
      const res = await supabase!.from('books').insert(payloadToSave).select('id').single();
      return { error: res.error, id: res.data?.id as string | undefined };
    };

    let result = await saveAttempt(fullPayload);
    let usedFallback = false;
    if (result.error && /is_free|free_read_url|free_content/i.test(result.error.message)) {
      usedFallback = true;
      result = await saveAttempt(basePayload);
    }

    const { error: err, id: bookId } = result;
    if (!err && bookId) {
      await supabase.from('book_genres').delete().eq('book_id', bookId);
      if (selectedGenres.length > 0) {
        await supabase.from('book_genres').insert(
          selectedGenres.map((gid) => ({ book_id: bookId, genre_id: gid })),
        );
      }
      setEditing(null);
      setOkMsg(
        usedFallback
          ? 'Book saved as Free! (Run supabase/add-free-books.sql in Supabase SQL Editor if you also want inline free story text / PDF storage.)'
          : 'Book saved! It is now live on your storefront.',
      );
      await loadBooks();
      await refresh();
    } else if (err) {
      setMsg(err.message);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!supabase || !confirm('Delete this book permanently?')) return;
    await supabase.from('books').delete().eq('id', id);
    await loadBooks();
    await refresh();
  };

  const filteredBooks = books.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      (b.author_name || '').toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      title="Manage Books"
      subtitle="Upload cover thumbnails and attach your Gumroad product URLs"
    >
      <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-navy/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter books..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-lavender/40 text-sm text-navy focus:outline-none focus:border-plum"
          />
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] hover:shadow-lg text-white px-6 py-2.5 text-sm font-semibold cursor-pointer transition"
        >
          <Plus className="w-4 h-4 text-gold" /> Add New Book
        </button>
      </div>

      {okMsg && (
        <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 text-sm font-medium animate-fade-up">
          {okMsg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl border border-lavender/50 p-6 sm:p-8 mb-8 shadow-xl animate-fade-up"
        >
          <div className="flex items-center justify-between border-b border-navy/10 pb-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-navy">
                {editing.id ? 'Edit Storybook' : 'Add New Storybook'}
              </h2>
              <p className="text-xs text-navy/60">
                Upload a thumbnail and paste your Gumroad product link
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-2 rounded-full hover:bg-cream-light text-navy/60 hover:text-navy cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Live Cover Preview Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="aspect-[2/3] max-w-[240px] mx-auto rounded-2xl overflow-hidden border-2 border-dashed border-lavender bg-cream-light relative shadow-md">
                {editing.cover_image ? (
                  <img
                    src={editing.cover_image}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-navy/40 p-4 text-center">
                    <ImageIcon className="w-10 h-10 mb-2" />
                    <span className="text-xs">Cover preview</span>
                  </div>
                )}
              </div>

              <label className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#F6D38E] to-[#DFA344] hover:brightness-105 text-navy font-semibold py-3 px-4 text-xs cursor-pointer shadow transition">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading Thumbnail...' : 'Upload Thumbnail (JPG / PNG / WebP)'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && void handleCoverUpload(e.target.files[0])}
                />
              </label>

              <div>
                <label className="block text-[11px] font-semibold text-navy/65 mb-1">
                  Or paste image URL
                </label>
                <input
                  value={editing.cover_image || ''}
                  onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                  className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Form Fields Column */}
            <div className="lg:col-span-8 space-y-4">
              {/* Book Type: Paid vs Always Free */}
              <div className="rounded-2xl bg-cream-light border border-lavender/45 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-navy">
                    Book Access Type
                  </p>
                  <p className="text-[11px] text-navy/65">
                    Free E-Books show a FREE tag with no price so visitors can read anytime.
                  </p>
                </div>
                <div className="inline-flex rounded-full bg-white p-1 border border-lavender/40">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, is_free: false, price: editing.price || 4.99 })}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      !editing.is_free ? 'bg-navy text-gold shadow' : 'text-navy/70 hover:text-navy'
                    }`}
                  >
                    Paid (Gumroad)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, is_free: true, price: 0, sale_price: null })}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      editing.is_free ? 'bg-emerald-600 text-white shadow' : 'text-navy/70 hover:text-navy'
                    }`}
                  >
                    Free E-Book (Always Free)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Book Title *">
                  <input
                    required
                    value={editing.title || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        title: e.target.value,
                        slug: editing.id ? editing.slug : slugify(e.target.value),
                      })
                    }
                    placeholder="e.g. The Little Fox"
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-plum"
                  />
                </Field>
                <Field label="URL Slug">
                  <input
                    required
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-plum"
                  />
                </Field>
                <Field label={editing.is_free ? 'Gumroad Free Link (optional)' : 'Gumroad Product Link (https://...) *'}>
                  <input
                    type="url"
                    required={!editing.is_free}
                    value={editing.gumroad_url || ''}
                    onChange={(e) => setEditing({ ...editing, gumroad_url: e.target.value })}
                    placeholder="https://yourstore.gumroad.com/l/book-slug"
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-plum"
                  />
                </Field>
                <Field label="Author Name">
                  <input
                    value={editing.author_name || ''}
                    onChange={(e) => setEditing({ ...editing, author_name: e.target.value })}
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-plum"
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={editing.category_id || ''}
                    onChange={(e) => setEditing({ ...editing, category_id: e.target.value || null })}
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm bg-white"
                  >
                    {catalog.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Age Group">
                  <select
                    value={editing.age_group_id || ''}
                    onChange={(e) => setEditing({ ...editing, age_group_id: e.target.value || null })}
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm bg-white"
                  >
                    {catalog.ageGroups.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </Field>
                {!editing.is_free && (
                  <>
                    <Field label="Price (USD) *">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={editing.price ?? 0}
                        onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                        className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
                      />
                    </Field>
                    <Field label="Sale Price (optional)">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editing.sale_price ?? ''}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            sale_price: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
                      />
                    </Field>
                  </>
                )}
                <Field label="Status">
                  <select
                    value={editing.status || 'published'}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as Book['status'] })}
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="archived">Archived</option>
                  </select>
                </Field>
                <Field label="Page Count">
                  <input
                    type="number"
                    min="1"
                    value={editing.page_count ?? ''}
                    onChange={(e) =>
                      setEditing({ ...editing, page_count: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
                  />
                </Field>
              </div>

              {editing.is_free && (
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Free E-Book Reading Options (Stored in Supabase)
                  </p>
                  <Field label="Free PDF / EPUB Link or Upload">
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={editing.free_read_url || ''}
                        onChange={(e) => setEditing({ ...editing, free_read_url: e.target.value })}
                        placeholder="https://... or upload PDF"
                        className="flex-1 min-w-[200px] rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
                      />
                      <label className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3.5 py-2 text-xs font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Upload PDF
                        <input
                          type="file"
                          accept=".pdf,.epub,application/pdf,application/epub+zip"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && void handleFreePdfUpload(e.target.files[0])}
                        />
                      </label>
                    </div>
                  </Field>
                  <Field label="Or Paste Full Free Story Text (Users can read directly on website)">
                    <textarea
                      rows={4}
                      value={editing.free_content || ''}
                      onChange={(e) => setEditing({ ...editing, free_content: e.target.value })}
                      placeholder="Write or paste the free storybook text here so readers can read it right in the browser..."
                      className="w-full rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm"
                    />
                  </Field>
                </div>
              )}

              <Field label="Short Description">
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
                />
              </Field>

              <Field label="Full Synopsis">
                <textarea
                  rows={3}
                  value={editing.synopsis || ''}
                  onChange={(e) => setEditing({ ...editing, synopsis: e.target.value })}
                  className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
                />
              </Field>

              <Field label="Genres">
                <div className="flex flex-wrap gap-2">
                  {catalog.genres.map((g) => {
                    const checked = selectedGenres.includes(g.id);
                    return (
                      <label
                        key={g.id}
                        className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer border transition ${
                          checked
                            ? 'bg-navy text-gold border-navy shadow-xs'
                            : 'bg-cream-light text-navy border-lavender/40 hover:border-plum'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={checked}
                          onChange={() =>
                            setSelectedGenres((prev) =>
                              checked ? prev.filter((id) => id !== g.id) : [...prev, g.id],
                            )
                          }
                        />
                        {g.name}
                      </label>
                    );
                  })}
                </div>
              </Field>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_featured)}
                    onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_bestseller)}
                    onChange={(e) => setEditing({ ...editing, is_bestseller: e.target.checked })}
                  />
                  Bestseller Ribbon
                </label>
              </div>

              {msg && <p className="text-xs text-rose-600 font-medium">{msg}</p>}

              <div className="flex justify-end gap-3 pt-3 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-5 py-2.5 rounded-full border border-navy/20 text-sm font-medium cursor-pointer hover:bg-cream-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] text-white text-sm font-semibold shadow-md hover:shadow-lg cursor-pointer transition"
                >
                  {saving ? 'Saving...' : 'Save & Publish Book'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Book List */}
      {filteredBooks.length === 0 ? (
        <div className="bg-white rounded-3xl border border-lavender/40 p-12 text-center shadow-xs">
          <p className="font-serif text-xl font-bold text-navy">No books uploaded yet</p>
          <p className="text-sm text-navy/65 mt-1">
            Click <strong>Add New Book</strong> above to upload your first cover thumbnail and Gumroad link.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBooks.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-lavender/40 p-4 shadow-xs hover:shadow-md transition flex gap-4"
            >
              <img
                src={b.cover_image || '/images/site/og-default.jpg'}
                alt={b.title}
                className="w-20 h-28 object-cover rounded-xl shrink-0 border border-lavender/30"
              />
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif font-bold text-base text-navy line-clamp-2 leading-snug">
                      {b.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                        b.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-cream text-navy/70'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  {isFreeBook(b) ? (
                    <span className="inline-block mt-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      FREE E-BOOK
                    </span>
                  ) : (
                    <p className="text-sm font-bold text-plum mt-1">{formatPrice(b.price)}</p>
                  )}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {b.is_featured && (
                      <span className="px-2 py-0.5 rounded-full bg-lavender/25 text-navy text-[10px] font-semibold">
                        Featured
                      </span>
                    )}
                    {b.is_bestseller && (
                      <span className="px-2 py-0.5 rounded-full bg-gold/40 text-navy text-[10px] font-semibold">
                        Bestseller
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-navy/10 mt-2">
                  {b.gumroad_url ? (
                    <a
                      href={b.gumroad_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-plum hover:underline"
                    >
                      Gumroad <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-navy/40">No link</span>
                  )}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void openEdit(b)}
                      className="p-2 rounded-lg text-navy/70 hover:bg-cream-light hover:text-navy cursor-pointer"
                      aria-label="Edit book"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(b.id)}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      aria-label="Delete book"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}

export function AdminCategoriesPage() {
  useSEO({ title: 'Manage Categories' });
  const { catalog, refresh } = useCatalog();
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [ageId, setAgeId] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    if (!supabase) return;
    supabase.from('categories').select('*').order('display_order').then(({ data }) => {
      setItems((data as Category[]) || []);
    });
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !name.trim()) return;
    setMsg('');
    const { error } = await supabase.from('categories').insert({
      name: name.trim(),
      slug: slugify(name),
      tagline: tagline.trim() || null,
      age_group_id: ageId || catalog.ageGroups[0]?.id || null,
      display_order: items.length,
    });
    if (error) {
      setMsg(error.message);
      return;
    }
    setName('');
    setTagline('');
    load();
    await refresh();
  };

  return (
    <AdminLayout title="Manage Categories" subtitle="Create and organize age-based storybook collections">
      <form onSubmit={handleAdd} className="bg-white rounded-3xl border border-lavender/40 p-5 mb-6 flex flex-wrap gap-3 shadow-xs">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name..."
          className="rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm flex-1 min-w-[180px]"
        />
        <input
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder="Tagline (optional)..."
          className="rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm flex-1 min-w-[200px]"
        />
        <select
          value={ageId}
          onChange={(e) => setAgeId(e.target.value)}
          aria-label="Age group"
          className="rounded-xl border border-navy/15 px-3 py-2.5 text-sm bg-white"
        >
          {catalog.ageGroups.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
        <button type="submit" className="rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer shadow">
          + Add Category
        </button>
        {msg && <p className="w-full text-xs text-rose-600">{msg}</p>}
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-lavender/35 p-4 flex items-center justify-between shadow-xs">
            <div>
              <p className="font-serif font-bold text-base text-navy">{c.name}</p>
              <p className="text-xs text-navy/60 mt-0.5">
                /{c.slug} &bull; {catalog.ageGroups.find((a) => a.id === c.age_group_id)?.name || 'No age group'}
                {c.tagline ? ` • ${c.tagline}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!supabase || !confirm('Delete category?')) return;
                await supabase.from('categories').delete().eq('id', c.id);
                load();
                await refresh();
              }}
              className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminGenresPage() {
  useSEO({ title: 'Manage Genres' });
  const { refresh } = useCatalog();
  const [items, setItems] = useState<Genre[]>([]);
  const [name, setName] = useState('');

  const load = () => {
    if (!supabase) return;
    supabase.from('genres').select('*').order('display_order').then(({ data }) => {
      setItems((data as Genre[]) || []);
    });
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !name.trim()) return;
    await supabase.from('genres').insert({
      name: name.trim(),
      slug: slugify(name),
      display_order: items.length,
    });
    setName('');
    load();
    await refresh();
  };

  return (
    <AdminLayout title="Manage Genres" subtitle="Add or toggle genres across your storefront">
      <form onSubmit={handleAdd} className="bg-white rounded-3xl border border-lavender/40 p-5 mb-6 flex flex-wrap gap-3 shadow-xs">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New genre name..."
          className="rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm flex-1 min-w-[200px]"
        />
        <button type="submit" className="rounded-full bg-gradient-to-r from-[#58228E] to-[#3B155F] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer shadow">
          + Add Genre
        </button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((g) => (
          <div key={g.id} className="bg-white rounded-2xl border border-lavender/35 p-4 flex items-center justify-between gap-2 shadow-xs">
            <div className="min-w-0">
              <p className="font-semibold text-sm text-navy truncate">{g.name}</p>
              <p className="text-[11px] text-navy/55 truncate">/{g.slug}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <label className="text-[11px] flex items-center gap-1 cursor-pointer text-navy/75">
                <input
                  type="checkbox"
                  checked={g.show_on_homepage}
                  onChange={async (e) => {
                    if (!supabase) return;
                    await supabase.from('genres').update({ show_on_homepage: e.target.checked }).eq('id', g.id);
                    load();
                    await refresh();
                  }}
                />
                Home
              </label>
              <button
                type="button"
                onClick={async () => {
                  if (!supabase) return;
                  await supabase.from('genres').delete().eq('id', g.id);
                  load();
                  await refresh();
                }}
                className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminCouponsPage() {
  useSEO({ title: 'Manage Coupons' });
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [info, setInfo] = useState('');
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState(20);

  const load = () => {
    if (!supabase) return;
    supabase.from('coupons').select('*').order('created_at', { ascending: false }).then(({ data, error }) => {
      if (error) setInfo('Coupons table is not enabled in Simple Setup (create promo codes directly in Gumroad).');
      else setCoupons((data as Coupon[]) || []);
    });
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !code.trim()) return;
    await supabase.from('coupons').insert({
      code: code.trim().toUpperCase(),
      discount_type: type,
      discount_value: Number(value),
      show_on_site: true,
      active: true,
    });
    setCode('');
    load();
  };

  return (
    <AdminLayout title="Manage Gumroad Promo Coupons">
      {info ? (
        <div className="bg-white rounded-3xl border border-lavender/35 p-8 text-center text-sm text-navy/75">
          {info}
        </div>
      ) : (
        <>
          <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-lavender/35 p-5 mb-6 flex flex-wrap gap-3">
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="CODE (e.g. WELCOME20)"
              className="rounded-xl border border-navy/15 px-3.5 py-2 text-sm uppercase"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'percent' | 'fixed')}
              className="rounded-xl border border-navy/15 px-3 py-2 text-sm"
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed ($)</option>
            </select>
            <input
              type="number"
              min="1"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="rounded-xl border border-navy/15 px-3.5 py-2 text-sm w-28"
            />
            <button type="submit" className="rounded-full bg-navy text-cream px-5 py-2 text-sm font-semibold cursor-pointer">
              Add Coupon
            </button>
          </form>
          <div className="bg-white rounded-2xl border border-lavender/35 divide-y divide-navy/10">
            {coupons.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-navy">{c.code}</p>
                  <p className="text-xs text-navy/60">
                    {c.discount_type === 'percent' ? `${c.discount_value}% off` : `$${c.discount_value} off`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!supabase) return;
                    await supabase.from('coupons').update({ active: !c.active }).eq('id', c.id);
                    load();
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-cream text-navy/60'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export function AdminReviewsPage() {
  useSEO({ title: 'Manage Reviews' });
  const [reviews, setReviews] = useState<Review[]>([]);
  const [info, setInfo] = useState('');

  const load = () => {
    if (!supabase) return;
    supabase
      .from('reviews')
      .select('*, book:books(title, slug)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setInfo('Reviews table is not enabled in Simple Setup yet.');
        else setReviews((data as Review[]) || []);
      });
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id: string, status: Review['approval_status']) => {
    if (!supabase) return;
    await supabase.from('reviews').update({ approval_status: status }).eq('id', id);
    load();
  };

  return (
    <AdminLayout title="Manage Customer Reviews">
      {info ? (
        <div className="bg-white rounded-3xl border border-lavender/35 p-8 text-center text-sm text-navy/75">
          {info}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-lavender/35 p-8 text-center text-sm text-navy/75">
          No reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl border border-lavender/35 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-plum">{r.book?.title || 'Book'}</p>
                <p className="font-semibold text-sm text-navy">
                  {r.reviewer_name || 'Reader'} &bull; {r.rating}/5 stars
                </p>
                <p className="text-sm text-navy/80 mt-1">{r.review_text}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs capitalize px-2.5 py-1 rounded-full bg-cream text-navy">
                  {r.approval_status}
                </span>
                <button
                  type="button"
                  onClick={() => void setStatus(r.id, 'approved')}
                  className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  title="Approve"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void setStatus(r.id, 'rejected')}
                  className="p-2 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                  title="Reject"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-navy/70 mb-1">{label}</label>
      {children}
    </div>
  );
}
