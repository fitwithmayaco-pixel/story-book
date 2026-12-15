-- =====================================================================
-- StoryNest Books — AUTH & UNCONFIRMED USERS FIX
-- Safe: koi data delete nahi hoga.
-- Supabase SQL Editor mein paste karke Run karo.
-- =====================================================================

-- 1) Allow logged-in users to create their own missing profile row (customer role only)
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles
  for insert to authenticated
  with check (id = auth.uid() and role = 'customer');

-- 2) Confirm all pending/unconfirmed accounts stuck waiting for confirmation email
update auth.users
set email_confirmed_at = now()
where email_confirmed_at is null;

-- 3) Ensure every auth user has a matching profile row
insert into public.profiles (id, full_name, email)
select id, coalesce(raw_user_meta_data->>'full_name', ''), email
from auth.users
on conflict (id) do nothing;

-- 4) Check users + confirmation + roles
select u.email, u.email_confirmed_at, p.role
from auth.users u
left join public.profiles p on p.id = u.id
order by u.created_at desc;
