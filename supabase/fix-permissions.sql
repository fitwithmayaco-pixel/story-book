-- =====================================================================
-- StoryNest Books — SAFE PERMISSION & PROFILE FIX (data delete nahi karega)
-- Agar "permission denied for table ..." ya "Admin Access Required" aa raha hai,
-- to sirf ye SQL Supabase SQL Editor mein paste karke Run karo.
-- =====================================================================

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

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;

-- Pehle se bane auth users ke profiles bana do (agar missing hon)
insert into public.profiles (id, full_name, email)
select id, coalesce(raw_user_meta_data->>'full_name', ''), email
from auth.users
on conflict (id) do nothing;

-- Check: niche apna email aur role = 'admin' verify karo
select id, email, role from public.profiles;
