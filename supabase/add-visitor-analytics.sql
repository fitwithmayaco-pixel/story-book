-- =====================================================================
-- StoryNest Books — VISITOR COUNTRY & SOCIAL MEDIA ANALYTICS
-- Safe: data delete nahi karega. Supabase SQL Editor mein Run karo.
-- =====================================================================

create table if not exists public.visitor_events (
  id bigint generated always as identity primary key,
  session_id text not null,
  landing_path text not null default '/',
  traffic_source text not null default 'Direct',   -- Instagram, Facebook, YouTube, TikTok, Pinterest, Google, Direct, Other
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  country_code text not null default 'UNKNOWN',
  country_name text not null default 'Unknown',
  city text,
  device_type text not null default 'desktop',
  created_at timestamptz not null default now()
);

create index if not exists visitor_events_created_idx on public.visitor_events(created_at desc);
create index if not exists visitor_events_country_idx on public.visitor_events(country_code);
create index if not exists visitor_events_source_idx on public.visitor_events(traffic_source);

alter table public.visitor_events enable row level security;

drop policy if exists "visitor_events admin read" on public.visitor_events;
create policy "visitor_events admin read" on public.visitor_events
  for select using (public.is_admin());

grant select on public.visitor_events to authenticated;

create or replace function public.log_visit(
  p_session_id text,
  p_landing_path text default '/',
  p_traffic_source text default 'Direct',
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_referrer text default null,
  p_country_code text default 'UNKNOWN',
  p_country_name text default 'Unknown',
  p_city text default null,
  p_device_type text default 'desktop'
)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_session_id is null or length(p_session_id) < 4 then return; end if;
  -- Deduplicate within the same session (1 entry per session_id)
  if exists (select 1 from public.visitor_events where session_id = left(p_session_id, 64)) then
    return;
  end if;

  insert into public.visitor_events (
    session_id, landing_path, traffic_source, utm_source, utm_medium,
    utm_campaign, referrer, country_code, country_name, city, device_type
  ) values (
    left(p_session_id, 64),
    left(coalesce(p_landing_path, '/'), 200),
    left(coalesce(p_traffic_source, 'Direct'), 40),
    left(p_utm_source, 60),
    left(p_utm_medium, 60),
    left(p_utm_campaign, 80),
    left(p_referrer, 300),
    upper(left(coalesce(p_country_code, 'UNKNOWN'), 10)),
    left(coalesce(p_country_name, 'Unknown'), 80),
    left(p_city, 80),
    left(coalesce(p_device_type, 'desktop'), 20)
  );
end $$;

create or replace function public.admin_visitor_stats(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare res jsonb;
begin
  if not public.is_admin() then raise exception 'Forbidden'; end if;
  select jsonb_build_object(
    'total_visits', (select count(*) from public.visitor_events where created_at > now() - make_interval(days => p_days)),
    'by_country', coalesce((
      select jsonb_agg(jsonb_build_object('country_code', country_code, 'country_name', country_name, 'visits', cnt) order by cnt desc)
      from (
        select country_code, max(country_name) as country_name, count(*)::int as cnt
        from public.visitor_events
        where created_at > now() - make_interval(days => p_days)
        group by country_code
        order by cnt desc limit 15
      ) c
    ), '[]'::jsonb),
    'by_source', coalesce((
      select jsonb_agg(jsonb_build_object('source', traffic_source, 'visits', cnt) order by cnt desc)
      from (
        select traffic_source, count(*)::int as cnt
        from public.visitor_events
        where created_at > now() - make_interval(days => p_days)
        group by traffic_source
        order by cnt desc
      ) s
    ), '[]'::jsonb),
    'by_device', coalesce((
      select jsonb_agg(jsonb_build_object('device', device_type, 'visits', cnt) order by cnt desc)
      from (
        select device_type, count(*)::int as cnt
        from public.visitor_events
        where created_at > now() - make_interval(days => p_days)
        group by device_type
      ) d
    ), '[]'::jsonb),
    'recent_visits', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', id,
        'landing_path', landing_path,
        'traffic_source', traffic_source,
        'country_code', country_code,
        'country_name', country_name,
        'city', city,
        'device_type', device_type,
        'utm_campaign', utm_campaign,
        'created_at', created_at
      ) order by created_at desc)
      from (
        select * from public.visitor_events
        order by created_at desc limit 20
      ) r
    ), '[]'::jsonb)
  ) into res;
  return res;
end $$;

grant execute on function public.log_visit(text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;
revoke all on function public.admin_visitor_stats(int) from public, anon;
grant execute on function public.admin_visitor_stats(int) to authenticated;
