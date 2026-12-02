-- =====================================================================
-- StoryNest Books — ADD FREE E-BOOKS SUPPORT (Safe, data delete nahi karega)
-- Supabase SQL Editor mein paste karke Run karo.
-- =====================================================================

alter table public.books
  add column if not exists is_free boolean not null default false,
  add column if not exists free_read_url text,
  add column if not exists free_content text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('free-ebooks', 'free-ebooks', true, 52428800, array['application/pdf','application/epub+zip'])
on conflict (id) do nothing;

drop policy if exists "free ebooks public read" on storage.objects;
drop policy if exists "free ebooks admin insert" on storage.objects;
drop policy if exists "free ebooks admin update" on storage.objects;
drop policy if exists "free ebooks admin delete" on storage.objects;

create policy "free ebooks public read" on storage.objects for select
  using (bucket_id = 'free-ebooks');
create policy "free ebooks admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'free-ebooks' and public.is_admin());
create policy "free ebooks admin update" on storage.objects for update to authenticated
  using (bucket_id = 'free-ebooks' and public.is_admin());
create policy "free ebooks admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'free-ebooks' and public.is_admin());
