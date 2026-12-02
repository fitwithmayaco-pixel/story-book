import { PGlite } from '@electric-sql/pglite';
import { citext } from '@electric-sql/pglite/contrib/citext';
import fs from 'node:fs';

const db = new PGlite({ extensions: { citext } });
await db.exec(`
create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
create schema storage; create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
do $$ begin create role anon; create role authenticated; exception when others then null; end $$;
`);
for (const file of [
  'supabase/simple-setup.sql',
  'supabase/add-free-books.sql',
  'supabase/add-visitor-analytics.sql',
  'supabase/seed-related-books.sql',
]) {
  await db.exec(fs.readFileSync(file, 'utf8'));
  console.log('OK', file);
}
const r = await db.query('select (select count(*) from books) books, (select count(*) from books where is_free) free_books, (select count(*) from categories) c, (select count(*) from genres) g');
console.log(r.rows[0]);
