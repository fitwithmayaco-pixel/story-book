-- =====================================================================
-- StoryNest Books — initial schema
-- Storefront catalog + Gumroad-based checkout (sales recorded via Gumroad Ping)
-- =====================================================================

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Profiles & roles
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email citext not null,
  role text not null default 'customer' check (role in ('customer','admin')),
  newsletter_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_email_key on public.profiles(email);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create a profile automatically for every new auth user
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, newsletter_opt_in)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    coalesce((new.raw_user_meta_data->>'newsletter_opt_in')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profile email in sync when the auth email changes
create or replace function public.handle_user_email_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = new.email where id = new.id;
  end if;
  return new;
end $$;
create trigger on_auth_user_email_change after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- Customers may never change their own role / email directly
create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if current_user in ('authenticated','anon') and not public.is_admin() then
    new.role := old.role;
    new.email := old.email;
  end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- Taxonomy
-- ---------------------------------------------------------------------
create table public.age_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  minimum_age int not null check (minimum_age >= 0),
  maximum_age int check (maximum_age is null or maximum_age >= minimum_age),
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  tagline text,
  description text,
  age_group_id uuid references public.age_groups(id) on delete set null,
  image text,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger categories_updated before update on public.categories
  for each row execute function public.set_updated_at();

create table public.genres (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image text,
  display_order int not null default 0,
  show_on_homepage boolean not null default false,
  created_at timestamptz not null default now()
);

-- Which genres appear under which category (navigation / filters)
create table public.category_genres (
  category_id uuid not null references public.categories(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (category_id, genre_id)
);

-- ---------------------------------------------------------------------
-- Books
-- ---------------------------------------------------------------------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  subtitle text,
  author_name text not null default 'StoryNest Originals',
  description text,
  synopsis text,
  cover_image text,
  -- Future: self-hosted delivery (private bucket "book-files"). Not used while Gumroad delivers files.
  pdf_storage_path text,
  epub_storage_path text,
  has_pdf boolean not null default true,
  has_epub boolean not null default true,
  age_group_id uuid references public.age_groups(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  language text not null default 'English',
  page_count int check (page_count is null or page_count > 0),
  price numeric(10,2) not null default 0 check (price >= 0),
  sale_price numeric(10,2) check (sale_price is null or (sale_price >= 0 and sale_price < price)),
  currency text not null default 'USD',
  -- Gumroad checkout
  gumroad_url text check (gumroad_url is null or gumroad_url ~* '^https://'),
  gumroad_product_id text,
  whats_included text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_sample boolean not null default false,
  seo_title text,
  meta_description text,
  og_image text,
  click_count int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_status_idx on public.books(status);
create index books_category_idx on public.books(category_id);
create index books_age_group_idx on public.books(age_group_id);
create index books_published_at_idx on public.books(published_at desc);
create index books_featured_idx on public.books(is_featured) where is_featured;
create index books_bestseller_idx on public.books(is_bestseller) where is_bestseller;
create index books_search_idx on public.books
  using gin (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(author_name,'') || ' ' || coalesce(subtitle,'')));
create trigger books_updated before update on public.books
  for each row execute function public.set_updated_at();

create or replace function public.books_set_published_at()
returns trigger language plpgsql as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;
create trigger books_published_at before insert or update on public.books
  for each row execute function public.books_set_published_at();

create table public.book_genres (
  book_id uuid not null references public.books(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (book_id, genre_id)
);
create index book_genres_genre_idx on public.book_genres(genre_id);

create table public.book_previews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  image_path text not null,
  caption text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
create index book_previews_book_idx on public.book_previews(book_id, display_order);

-- ---------------------------------------------------------------------
-- Bundles
-- ---------------------------------------------------------------------
create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  description text,
  cover_image text,
  price numeric(10,2) not null default 0 check (price >= 0),
  sale_price numeric(10,2) check (sale_price is null or (sale_price >= 0 and sale_price < price)),
  currency text not null default 'USD',
  gumroad_url text check (gumroad_url is null or gumroad_url ~* '^https://'),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  is_sample boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger bundles_updated before update on public.bundles
  for each row execute function public.set_updated_at();

create table public.bundle_books (
  bundle_id uuid not null references public.bundles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  primary key (bundle_id, book_id)
);

-- ---------------------------------------------------------------------
-- Orders (recorded from verified Gumroad sales)
-- ---------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  order_number text not null unique,
  customer_email citext not null,
  customer_name text,
  subtotal numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  currency text not null default 'USD',
  payment_provider text not null default 'gumroad',
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','refunded','partially_refunded','failed','disputed')),
  payment_reference text not null,
  coupon_code text,
  is_sample boolean not null default false,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (payment_provider, payment_reference)   -- idempotency for duplicate webhooks
);
create index orders_user_idx on public.orders(user_id);
create index orders_email_idx on public.orders(customer_email);
create index orders_created_idx on public.orders(created_at desc);
create trigger orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  bundle_id uuid references public.bundles(id) on delete set null,
  product_title_snapshot text not null,
  unit_price numeric(10,2) not null default 0,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz not null default now()
);
create index order_items_order_idx on public.order_items(order_id);
create index order_items_book_idx on public.order_items(book_id);

-- Future self-hosted delivery tracking
create table public.downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  file_format text not null check (file_format in ('pdf','epub')),
  download_count int not null default 0,
  last_downloaded_at timestamptz,
  unique (user_id, order_item_id, file_format)
);

-- Link orders to an account by email when a user signs up later
create or replace function public.link_orders_to_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.orders set user_id = new.id
   where user_id is null and customer_email = new.email;
  return new;
end $$;
create trigger profiles_link_orders after insert on public.profiles
  for each row execute function public.link_orders_to_profile();

-- ---------------------------------------------------------------------
-- Wishlists & reviews
-- ---------------------------------------------------------------------
create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  reviewer_name text,
  rating int not null check (rating between 1 and 5),
  review_text text check (char_length(review_text) <= 2000),
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index reviews_user_book_key on public.reviews(user_id, book_id) where user_id is not null;
create index reviews_book_idx on public.reviews(book_id, approval_status);
create trigger reviews_updated before update on public.reviews
  for each row execute function public.set_updated_at();

-- Customers' reviews always go back to moderation; they cannot self-approve.
create or replace function public.reviews_force_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and current_user in ('authenticated','anon') then
    new.approval_status := 'pending';
    new.is_sample := false;
    new.user_id := auth.uid();
    select coalesce(nullif(full_name,''), split_part(email::text,'@',1)) into new.reviewer_name
      from public.profiles where id = auth.uid();
  end if;
  return new;
end $$;
create trigger reviews_moderation before insert or update on public.reviews
  for each row execute function public.reviews_force_moderation();

-- ---------------------------------------------------------------------
-- Coupons / promotions (Gumroad offer codes shown on the storefront)
-- ---------------------------------------------------------------------
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Za-z0-9_-]{3,40}$'),
  description text,
  discount_type text not null check (discount_type in ('percent','fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  expiry_date timestamptz,
  usage_limit int check (usage_limit is null or usage_limit > 0),
  times_used int not null default 0,
  show_on_site boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (discount_type <> 'percent' or discount_value <= 100)
);

-- ---------------------------------------------------------------------
-- Newsletter, contact, testimonials, banners, settings
-- ---------------------------------------------------------------------
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  subscription_status text not null default 'subscribed' check (subscription_status in ('subscribed','unsubscribed')),
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger newsletter_updated before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email citext not null,
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new','read','archived')),
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_location text,
  quote text not null,
  rating int not null default 5 check (rating between 1 and 5),
  is_sample boolean not null default false,
  active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image text,
  link_url text,
  link_label text,
  placement text not null default 'home_promo' check (placement in ('home_promo','home_secondary','shop_top')),
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Click tracking & audit log
-- ---------------------------------------------------------------------
create table public.book_clicks (
  id bigint generated always as identity primary key,
  book_id uuid references public.books(id) on delete cascade,
  bundle_id uuid references public.bundles(id) on delete cascade,
  source text,
  created_at timestamptz not null default now()
);
create index book_clicks_created_idx on public.book_clicks(created_at desc);

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index admin_audit_log_created_idx on public.admin_audit_log(created_at desc);

create or replace function public.audit_admin_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rec jsonb;
begin
  if auth.uid() is null or not public.is_admin() then
    return coalesce(new, old);
  end if;
  rec := to_jsonb(coalesce(new, old));
  insert into public.admin_audit_log (admin_id, action, entity, entity_id, details)
  values (
    auth.uid(), lower(tg_op), tg_table_name, rec->>'id',
    jsonb_build_object('title', coalesce(rec->>'title', rec->>'name', rec->>'code', rec->>'key', rec->>'email'))
  );
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['books','categories','genres','bundles','coupons','reviews','banners',
                           'testimonials','site_settings','orders','profiles','age_groups','newsletter_subscribers']
  loop
    execute format('create trigger %I_audit after insert or update or delete on public.%I
                    for each row execute function public.audit_admin_change()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Views & RPCs
-- ---------------------------------------------------------------------
create or replace view public.book_ratings with (security_invoker = true) as
  select book_id, round(avg(rating)::numeric, 1) as average_rating, count(*)::int as review_count
    from public.reviews where approval_status = 'approved'
   group by book_id;

-- Rate-limited newsletter subscription (anon-safe, no enumeration)
create or replace function public.subscribe_newsletter(p_email text, p_source text default 'website')
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_email is null or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(p_email) > 254 then
    raise exception 'Invalid email address';
  end if;
  if (select count(*) from public.newsletter_subscribers where created_at > now() - interval '1 minute') > 30 then
    raise exception 'Too many requests, please try again shortly';
  end if;
  insert into public.newsletter_subscribers (email, source)
  values (lower(trim(p_email)), left(p_source, 50))
  on conflict (email) do update set subscription_status = 'subscribed';
end $$;

-- Contact form with basic throttling
create or replace function public.submit_contact_message(p_name text, p_email text, p_subject text, p_message text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Invalid email address'; end if;
  if (select count(*) from public.contact_messages where email = p_email and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many messages, please try again later';
  end if;
  insert into public.contact_messages (name, email, subject, message)
  values (trim(p_name), lower(trim(p_email)), trim(p_subject), trim(p_message));
end $$;

-- Record an outbound click to Gumroad (popularity + analytics)
create or replace function public.track_click(p_book_id uuid default null, p_bundle_id uuid default null, p_source text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_book_id is null and p_bundle_id is null then return; end if;
  insert into public.book_clicks (book_id, bundle_id, source) values (p_book_id, p_bundle_id, left(p_source, 40));
  if p_book_id is not null then
    update public.books set click_count = click_count + 1 where id = p_book_id and status = 'published';
  end if;
end $$;

-- Admin dashboard stats
create or replace function public.admin_dashboard_stats(p_include_sample boolean default true)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin() then raise exception 'Forbidden'; end if;
  select jsonb_build_object(
    'total_revenue', coalesce((select sum(total) from orders where payment_status = 'paid' and (p_include_sample or not is_sample)), 0),
    'total_orders', (select count(*) from orders where payment_status = 'paid' and (p_include_sample or not is_sample)),
    'total_customers', (select count(*) from profiles where role = 'customer'),
    'published_books', (select count(*) from books where status = 'published'),
    'sample_orders', (select count(*) from orders where is_sample),
    'subscribers', (select count(*) from newsletter_subscribers where subscription_status = 'subscribed'),
    'pending_reviews', (select count(*) from reviews where approval_status = 'pending'),
    'clicks_30d', (select count(*) from book_clicks where created_at > now() - interval '30 days'),
    'sales_over_time', coalesce((
      select jsonb_agg(jsonb_build_object('date', d, 'revenue', rev, 'orders', cnt) order by d)
      from (
        select gs::date as d,
               coalesce(sum(o.total), 0) as rev,
               count(o.id) as cnt
          from generate_series(current_date - 29, current_date, interval '1 day') gs
          left join orders o on o.created_at::date = gs::date and o.payment_status = 'paid'
                             and (p_include_sample or not o.is_sample)
         group by gs
      ) s), '[]'::jsonb),
    'revenue_by_category', coalesce((
      select jsonb_agg(jsonb_build_object('category', name, 'revenue', rev) order by rev desc)
      from (
        select coalesce(c.name, 'Bundles / Other') as name, sum(oi.unit_price * oi.quantity) as rev
          from order_items oi
          join orders o on o.id = oi.order_id and o.payment_status = 'paid' and (p_include_sample or not o.is_sample)
          left join books b on b.id = oi.book_id
          left join categories c on c.id = b.category_id
         group by c.name
      ) r), '[]'::jsonb),
    'bestselling_books', coalesce((
      select jsonb_agg(jsonb_build_object('book_id', book_id, 'title', title, 'units', units, 'revenue', rev) order by units desc)
      from (
        select oi.book_id, max(oi.product_title_snapshot) as title, sum(oi.quantity) as units, sum(oi.unit_price * oi.quantity) as rev
          from order_items oi
          join orders o on o.id = oi.order_id and o.payment_status = 'paid' and (p_include_sample or not o.is_sample)
         where oi.book_id is not null
         group by oi.book_id
         order by units desc limit 5
      ) t), '[]'::jsonb),
    'top_clicked', coalesce((
      select jsonb_agg(jsonb_build_object('title', title, 'clicks', click_count) order by click_count desc)
      from (select title, click_count from books where click_count > 0 order by click_count desc limit 5) t), '[]'::jsonb)
  ) into result;
  return result;
end $$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.age_groups enable row level security;
alter table public.categories enable row level security;
alter table public.genres enable row level security;
alter table public.category_genres enable row level security;
alter table public.books enable row level security;
alter table public.book_genres enable row level security;
alter table public.book_previews enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_books enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.downloads enable row level security;
alter table public.wishlists enable row level security;
alter table public.reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;
alter table public.testimonials enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;
alter table public.book_clicks enable row level security;
alter table public.admin_audit_log enable row level security;

-- profiles
create policy "profiles: read own" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own" on public.profiles for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- public catalog (read), admin (write)
create policy "age_groups: public read" on public.age_groups for select using (true);
create policy "age_groups: admin write" on public.age_groups for all using (public.is_admin()) with check (public.is_admin());

create policy "categories: public read" on public.categories for select using (is_active or public.is_admin());
create policy "categories: admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "genres: public read" on public.genres for select using (true);
create policy "genres: admin write" on public.genres for all using (public.is_admin()) with check (public.is_admin());

create policy "category_genres: public read" on public.category_genres for select using (true);
create policy "category_genres: admin write" on public.category_genres for all using (public.is_admin()) with check (public.is_admin());

create policy "books: public read published" on public.books for select using (status = 'published' or public.is_admin());
create policy "books: admin write" on public.books for all using (public.is_admin()) with check (public.is_admin());

create policy "book_genres: public read" on public.book_genres for select using (true);
create policy "book_genres: admin write" on public.book_genres for all using (public.is_admin()) with check (public.is_admin());

create policy "book_previews: public read" on public.book_previews for select using (
  exists (select 1 from public.books b where b.id = book_id and (b.status = 'published' or public.is_admin())));
create policy "book_previews: admin write" on public.book_previews for all using (public.is_admin()) with check (public.is_admin());

create policy "bundles: public read published" on public.bundles for select using (status = 'published' or public.is_admin());
create policy "bundles: admin write" on public.bundles for all using (public.is_admin()) with check (public.is_admin());
create policy "bundle_books: public read" on public.bundle_books for select using (true);
create policy "bundle_books: admin write" on public.bundle_books for all using (public.is_admin()) with check (public.is_admin());

-- orders: customers see only their own; writes only via service role (Gumroad webhook) or admin
create policy "orders: read own" on public.orders for select using (
  user_id = auth.uid()
  or (auth.uid() is not null and customer_email = (select email from public.profiles where id = auth.uid()))
  or public.is_admin());
create policy "orders: admin update" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "orders: admin delete" on public.orders for delete using (public.is_admin());

create policy "order_items: read own" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id));  -- inherits orders RLS
create policy "order_items: admin write" on public.order_items for all using (public.is_admin()) with check (public.is_admin());

create policy "downloads: read own" on public.downloads for select using (user_id = auth.uid() or public.is_admin());

-- wishlists
create policy "wishlists: own" on public.wishlists for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "wishlists: admin read" on public.wishlists for select using (public.is_admin());

-- reviews
create policy "reviews: public read approved" on public.reviews for select
  using (approval_status = 'approved' or user_id = auth.uid() or public.is_admin());
create policy "reviews: insert own" on public.reviews for insert to authenticated with check (user_id = auth.uid());
create policy "reviews: update own" on public.reviews for update to authenticated
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "reviews: delete own" on public.reviews for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "reviews: admin insert" on public.reviews for insert to authenticated with check (public.is_admin());

-- coupons: public sees only active promos flagged for the site
create policy "coupons: public read promos" on public.coupons for select
  using ((active and show_on_site and (expiry_date is null or expiry_date > now())) or public.is_admin());
create policy "coupons: admin write" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- newsletter / contact: inserts via RPC only
create policy "newsletter: admin" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());
create policy "contact: admin" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

create policy "testimonials: public read" on public.testimonials for select using (active or public.is_admin());
create policy "testimonials: admin write" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());

create policy "banners: public read" on public.banners for select using (
  (active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.is_admin());
create policy "banners: admin write" on public.banners for all using (public.is_admin()) with check (public.is_admin());

create policy "site_settings: public read" on public.site_settings for select using (true);
create policy "site_settings: admin write" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

create policy "book_clicks: admin read" on public.book_clicks for select using (public.is_admin());
create policy "audit: admin read" on public.admin_audit_log for select using (public.is_admin());

-- Function privileges
revoke all on function public.admin_dashboard_stats(boolean) from public, anon;
grant execute on function public.admin_dashboard_stats(boolean) to authenticated;
grant execute on function public.subscribe_newsletter(text, text) to anon, authenticated;
grant execute on function public.submit_contact_message(text, text, text, text) to anon, authenticated;
grant execute on function public.track_click(uuid, uuid, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('book-covers',   'book-covers',   true,  5242880,  array['image/jpeg','image/png','image/webp']),
  ('book-previews', 'book-previews', true,  5242880,  array['image/jpeg','image/png','image/webp']),
  ('site-media',    'site-media',    true,  8388608,  array['image/jpeg','image/png','image/webp','image/svg+xml']),
  ('book-files',    'book-files',    false, 104857600, array['application/pdf','application/epub+zip'])
on conflict (id) do nothing;

create policy "public media read" on storage.objects for select
  using (bucket_id in ('book-covers','book-previews','site-media'));
create policy "admin media write" on storage.objects for insert to authenticated
  with check (bucket_id in ('book-covers','book-previews','site-media','book-files') and public.is_admin());
create policy "admin media update" on storage.objects for update to authenticated
  using (bucket_id in ('book-covers','book-previews','site-media','book-files') and public.is_admin());
create policy "admin media delete" on storage.objects for delete to authenticated
  using (bucket_id in ('book-covers','book-previews','site-media','book-files') and public.is_admin());
create policy "admin private files read" on storage.objects for select to authenticated
  using (bucket_id = 'book-files' and public.is_admin());
