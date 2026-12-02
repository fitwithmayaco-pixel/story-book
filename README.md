# StoryNest Books

**Tagline:** Every Age. Every Imagination. Every Story.  
**Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Supabase (PostgreSQL, Auth, Storage, RLS) + Gumroad Checkout

---

## 1. Architecture Overview

- **Storefront (React SPA):** Showcases the 30-book launch catalog (and any books added via Admin), age collections (`Little Readers`, `Young Explorers`, `Teen Stories`, `Adult Library`), 22 genres, sample page previews, search/filtering, wishlists, and customer reviews.
- **Gumroad Checkout:** Every book and bundle links directly to its Gumroad product URL (`gumroad_url`) for global payments and automatic PDF/EPUB delivery. Outbound clicks are tracked via `public.track_click`.
- **Supabase Backend:**
  - Schema: [`supabase/migrations/20261201000000_initial_schema.sql`](supabase/migrations/20261201000000_initial_schema.sql)
  - Sample seed data: [`supabase/seed.sql`](supabase/seed.sql) (all sample books/orders/reviews are flagged `is_sample = true`)
  - Demo fallback: If `.env` is not yet configured, the storefront gracefully loads from `src/data/demo-catalog.json` so you can preview the entire UI immediately.

---

## 2. Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   node scripts/build-sitemap.mjs
   npm run build
   ```

---

## 3. Supabase Cloud Setup & Admin Access

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard and run:
   - `supabase/migrations/20261201000000_initial_schema.sql`
   - `supabase/seed.sql` (optional, loads the 30 sample books, categories, genres, bundles, and sample orders)
3. **Create your Admin account:**
   - Sign up normally on `/signup` in your app.
   - In Supabase SQL Editor, promote your user to `admin`:
     ```sql
     update public.profiles
     set role = 'admin'
     where email = 'your-email@example.com';
     ```
   - Refresh the app — the **Admin** button will appear in the header and `/admin` will unlock all 12 management pages.

---

## 4. Connecting Your Real Gumroad Products

1. Create your products on [gumroad.com](https://gumroad.com) and upload your PDF/EPUB files there.
2. Log in to `/admin/books` and edit each book's **Gumroad Product URL** (`https://yourstore.gumroad.com/l/...`), cover image, price, and status.
3. All "Buy Now" and "Get Free" buttons on the storefront will immediately redirect customers to your Gumroad checkout pages.

---

## 5. Deployment (Vercel / Netlify)

1. Push this repository to GitHub.
2. Import the project in **Vercel** or **Netlify**:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting environment variables.
4. For SPA routing, ensure rewrites fall back to `/index.html`.
