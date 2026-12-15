-- =====================================================================
-- StoryNest Books — SIMPLE SETUP (sirf zaroori tables, koi sample books nahi)
-- Supabase SQL Editor mein ek baar paste karke Run karo.
-- Products Gumroad par hain; yahan sirf thumbnail + Gumroad link store hota hai.
-- =====================================================================

create extension if not exists "citext";

-- ---------- Clean start (pehle ki adhuri/purani setup hata deta hai, dobara run karna safe hai) ----------
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_email_change on auth.users;
drop view if exists public.book_ratings;
drop table if exists
  public.admin_audit_log, public.book_clicks, public.downloads, public.order_items, public.orders,
  public.bundle_books, public.bundles, public.reviews, public.coupons, public.wishlists,
  public.book_previews, public.book_genres, public.category_genres, public.books,
  public.categories, public.genres, public.age_groups, public.testimonials, public.banners,
  public.newsletter_subscribers, public.contact_messages, public.site_settings, public.profiles
  cascade;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.handle_user_email_change() cascade;
drop function if exists public.protect_profile_columns() cascade;
drop function if exists public.link_orders_to_profile() cascade;
drop function if exists public.reviews_force_moderation() cascade;
drop function if exists public.books_set_published_at() cascade;
drop function if exists public.audit_admin_change() cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.subscribe_newsletter(text, text);
drop function if exists public.submit_contact_message(text, text, text, text);
drop function if exists public.track_click(uuid, uuid, text);
drop function if exists public.admin_dashboard_stats(boolean);
drop policy if exists "public media read" on storage.objects;
drop policy if exists "admin media write" on storage.objects;
drop policy if exists "admin media update" on storage.objects;
drop policy if exists "admin media delete" on storage.objects;
drop policy if exists "admin private files read" on storage.objects;
drop policy if exists "covers public read" on storage.objects;
drop policy if exists "covers admin insert" on storage.objects;
drop policy if exists "covers admin update" on storage.objects;
drop policy if exists "covers admin delete" on storage.objects;

-- ---------- Helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- Profiles (login users) ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email citext not null,
  role text not null default 'customer' check (role in ('customer','admin')),
  newsletter_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, newsletter_opt_in)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email,
          coalesce((new.raw_user_meta_data->>'newsletter_opt_in')::boolean, false))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Customer apna role/email khud change nahi kar sakta
create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if current_user in ('authenticated','anon') and not public.is_admin() then
    new.role := old.role; new.email := old.email;
  end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------- Age groups, categories, genres ----------
create table public.age_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  minimum_age int not null,
  maximum_age int,
  display_order int not null default 0
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text,
  description text,
  age_group_id uuid references public.age_groups(id) on delete set null,
  image text,
  display_order int not null default 0,
  is_active boolean not null default true
);

create table public.genres (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image text,
  display_order int not null default 0,
  show_on_homepage boolean not null default false
);

create table public.category_genres (
  category_id uuid not null references public.categories(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (category_id, genre_id)
);

-- ---------- Books (thumbnail + Gumroad link) ----------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  author_name text not null default 'StoryNest Originals',
  description text,
  synopsis text,
  cover_image text,                    -- thumbnail URL
  gumroad_url text,                    -- Gumroad product link
  price numeric(10,2) not null default 0,
  sale_price numeric(10,2),
  currency text not null default 'USD',
  page_count int,
  language text not null default 'English',
  has_pdf boolean not null default true,
  has_epub boolean not null default true,
  age_group_id uuid references public.age_groups(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  whats_included text[] not null default '{}',
  status text not null default 'published' check (status in ('draft','published','archived')),
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_free boolean not null default false,
  free_read_url text,
  free_content text,
  is_sample boolean not null default false,
  seo_title text,
  meta_description text,
  og_image text,
  click_count int not null default 0,
  published_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_status_idx on public.books(status);
create index books_category_idx on public.books(category_id);
create trigger books_updated before update on public.books
  for each row execute function public.set_updated_at();

create table public.book_genres (
  book_id uuid not null references public.books(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (book_id, genre_id)
);

create table public.book_previews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  image_path text not null,
  caption text,
  display_order int not null default 0
);

-- ---------- Wishlist, newsletter, contact, site settings ----------
create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  subscription_status text not null default 'subscribed',
  source text,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email citext not null,
  subject text,
  message text not null,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Public forms (RPC) ----------
create or replace function public.subscribe_newsletter(p_email text, p_source text default 'website')
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Invalid email address'; end if;
  insert into public.newsletter_subscribers (email, source)
  values (lower(trim(p_email)), left(p_source, 50))
  on conflict (email) do update set subscription_status = 'subscribed';
end $$;

create or replace function public.submit_contact_message(p_name text, p_email text, p_subject text, p_message text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Invalid email address'; end if;
  insert into public.contact_messages (name, email, subject, message)
  values (trim(p_name), lower(trim(p_email)), trim(p_subject), trim(p_message));
end $$;

grant execute on function public.subscribe_newsletter(text, text) to anon, authenticated;
grant execute on function public.submit_contact_message(text, text, text, text) to anon, authenticated;

-- ---------- Security (RLS) ----------
alter table public.profiles enable row level security;
alter table public.age_groups enable row level security;
alter table public.categories enable row level security;
alter table public.genres enable row level security;
alter table public.category_genres enable row level security;
alter table public.books enable row level security;
alter table public.book_genres enable row level security;
alter table public.book_previews enable row level security;
alter table public.wishlists enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

create policy "profiles read own" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles insert own" on public.profiles for insert to authenticated
  with check (id = auth.uid() and role = 'customer');
create policy "profiles update own" on public.profiles for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Sab log padh sakte hain, sirf admin likh sakta hai
create policy "age_groups read" on public.age_groups for select using (true);
create policy "age_groups admin" on public.age_groups for all using (public.is_admin()) with check (public.is_admin());
create policy "categories read" on public.categories for select using (is_active or public.is_admin());
create policy "categories admin" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "genres read" on public.genres for select using (true);
create policy "genres admin" on public.genres for all using (public.is_admin()) with check (public.is_admin());
create policy "category_genres read" on public.category_genres for select using (true);
create policy "category_genres admin" on public.category_genres for all using (public.is_admin()) with check (public.is_admin());
create policy "books read" on public.books for select using (status = 'published' or public.is_admin());
create policy "books admin" on public.books for all using (public.is_admin()) with check (public.is_admin());
create policy "book_genres read" on public.book_genres for select using (true);
create policy "book_genres admin" on public.book_genres for all using (public.is_admin()) with check (public.is_admin());
create policy "book_previews read" on public.book_previews for select using (true);
create policy "book_previews admin" on public.book_previews for all using (public.is_admin()) with check (public.is_admin());
create policy "site_settings read" on public.site_settings for select using (true);
create policy "site_settings admin" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

create policy "wishlists own" on public.wishlists for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "newsletter admin" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());
create policy "contact admin" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Thumbnail storage (public bucket) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-covers', 'book-covers', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "covers public read" on storage.objects for select using (bucket_id = 'book-covers');
create policy "covers admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'book-covers' and public.is_admin());
create policy "covers admin update" on storage.objects for update to authenticated
  using (bucket_id = 'book-covers' and public.is_admin());
create policy "covers admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'book-covers' and public.is_admin());

-- ---------- Starter categories (4 age groups + genres) ----------
insert into public.age_groups (name, slug, minimum_age, maximum_age, display_order) values
  ('Ages 3–8', 'ages-3-8', 3, 8, 0),
  ('Ages 9–12', 'ages-9-12', 9, 12, 1),
  ('Ages 13–17', 'ages-13-17', 13, 17, 2),
  ('Ages 18+', 'ages-18-plus', 18, null, 3);

insert into public.categories (name, slug, tagline, age_group_id, display_order)
select v.name, v.slug, v.tagline, a.id, v.ord
from (values
  ('Little Readers', 'little-readers', 'Gentle tales for tiny dreamers', 'ages-3-8', 0),
  ('Young Explorers', 'young-explorers', 'Maps, mysteries and brave new worlds', 'ages-9-12', 1),
  ('Teen Stories', 'teen-stories', 'Bold voices, big feelings', 'ages-13-17', 2),
  ('Adult Library', 'adult-library', 'Stories to get lost in', 'ages-18-plus', 3)
) as v(name, slug, tagline, age_slug, ord)
join public.age_groups a on a.slug = v.age_slug;

insert into public.genres (name, slug, display_order, show_on_homepage) values
  ('Bedtime Stories','bedtime-stories',0,true), ('Animal Adventures','animal-adventures',1,false),
  ('Fairy Tales','fairy-tales',2,true), ('Moral Stories','moral-stories',3,false),
  ('Educational Stories','educational-stories',4,false), ('Picture Books','picture-books',5,false),
  ('Adventure','adventure',6,true), ('Fantasy','fantasy',7,true), ('Mystery','mystery',8,false),
  ('Friendship','friendship',9,false), ('Science Fiction','science-fiction',10,false),
  ('School Stories','school-stories',11,false), ('Young Adult Fantasy','young-adult-fantasy',12,false),
  ('Romance','romance',13,true), ('Mystery & Suspense','mystery-suspense',14,false),
  ('Coming of Age','coming-of-age',15,true), ('Inspirational Fiction','inspirational-fiction',16,false),
  ('Mystery & Thriller','mystery-thriller',17,true), ('Horror','horror',18,true),
  ('Historical Fiction','historical-fiction',19,false), ('Literary Fiction','literary-fiction',20,false),
  ('Personal Growth Stories','personal-growth-stories',21,false);

-- ---------- Permissions for Supabase API (anon & authenticated) ----------
grant usage on schema public to anon, authenticated;
grant select on
  public.age_groups,
  public.categories,
  public.genres,
  public.category_genres,
  public.books,
  public.book_genres,
  public.book_previews,
  public.site_settings
to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------- Pehle se bane users ke profiles banao (signup tables se pehle hua ho to) ----------
insert into public.profiles (id, full_name, email)
select id, coalesce(raw_user_meta_data->>'full_name', ''), email from auth.users
on conflict (id) do nothing;
