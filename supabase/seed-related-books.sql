-- =====================================================================
-- StoryNest Books — SEED 12 RELATED BOOKS (for your 3 slider categories)
-- Safe to run multiple times (uses ON CONFLICT DO UPDATE).
-- Includes paid Gumroad books + 2 Always-Free E-Books.
-- =====================================================================

alter table public.books
  add column if not exists is_free boolean not null default false,
  add column if not exists free_read_url text,
  add column if not exists free_content text;

do $$
declare
  age_kids uuid; age_mg uuid; age_teen uuid; age_adult uuid;
  cat_kids uuid; cat_mg uuid; cat_teen uuid; cat_adult uuid;
  b_id uuid;
begin
  select id into age_kids from public.age_groups where slug = 'ages-3-8' limit 1;
  select id into age_mg from public.age_groups where slug = 'ages-9-12' limit 1;
  select id into age_teen from public.age_groups where slug = 'ages-13-17' limit 1;
  select id into age_adult from public.age_groups where slug = 'ages-18-plus' limit 1;

  select id into cat_kids from public.categories where slug = 'little-readers' limit 1;
  select id into cat_mg from public.categories where slug = 'young-explorers' limit 1;
  select id into cat_teen from public.categories where slug = 'teen-stories' limit 1;
  select id into cat_adult from public.categories where slug = 'adult-library' limit 1;

  -- 1. Little Readers — The Little Fox and the Moonlit Meadow
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'the-little-fox-and-the-moonlit-meadow',
    'The Little Fox and the Moonlit Meadow',
    'A Bedtime Story',
    'StoryNest Originals',
    'Tumble the fox cub cannot fall asleep — so the moon invites him on a gentle walk through the meadow to say goodnight to every friend he meets.',
    'When the stars come out and Tumble’s eyes stay wide open, the round silver moon whispers an idea: why not say goodnight to the meadow? Together they tiptoe past sleepy bees, a yawning owl and a family of hedgehogs tucked beneath the clover.',
    '/images/covers/the-little-fox-and-the-moonlit-meadow.jpg',
    'https://storynestbooks.gumroad.com/l/the-little-fox-and-the-moonlit-meadow',
    4.99, null, 32, age_kids, cat_kids, 'published', true, true, false,
    array['Full illustrated storybook (PDF)', 'Reflowable EPUB for e-readers', 'Read-aloud friendly layout']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('bedtime-stories','animal-adventures') on conflict do nothing;

  -- 2. Little Readers — Pip the Brave Little Hedgehog
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'pip-the-brave-little-hedgehog',
    'Pip the Brave Little Hedgehog',
    'A Story About Courage',
    'StoryNest Originals',
    'Pip is the smallest hedgehog in Bramble Wood, but when the forest’s acorn store goes missing, she discovers that being brave doesn’t mean being big.',
    'Everyone in Bramble Wood says Pip is too small for adventures. But when the winter acorns disappear, Pip grabs her oak-leaf shield and sets off down the forest path.',
    '/images/covers/pip-the-brave-little-hedgehog.jpg',
    'https://storynestbooks.gumroad.com/l/pip-the-brave-little-hedgehog',
    4.99, 2.99, 28, age_kids, cat_kids, 'published', true, false, false,
    array['Full illustrated storybook (PDF)', 'Reflowable EPUB for e-readers']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('animal-adventures','moral-stories') on conflict do nothing;

  -- 3. Little Readers (FREE E-BOOK) — The Oak-Treehouse Lantern Club
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, free_content, whats_included
  ) values (
    'the-oak-treehouse-lantern-club',
    'The Oak-Treehouse Lantern Club',
    'Free Woodland Storybook',
    'StoryNest Originals',
    'High in the golden oak tree, four woodland friends gather beside a glowing lantern to read the most magical book in the forest. Always free to read!',
    'Every sunset, when the waterfall sparkles pink and gold, Barnaby Owl, Willow Fawn, Pipkin Fox and Daisy Bunny meet at the oak treehouse to share a brand-new story.',
    '/images/site/slider-kids-forest.jpg',
    null,
    0, null, 24, age_kids, cat_kids, 'published', true, false, true,
    E'Chapter 1: The Warm Lantern\n\nAt the edge of Whispering Valley stood an ancient oak tree whose branches held a cosy little treehouse with windows like honey. Every evening, as the sun dipped toward the castle on the hill, four best friends gathered on a tartan blanket beneath its leaves.\n\n“Tonight,” said Barnaby Owl from his favourite branch, “the golden book has a brand-new story waiting for us!”\n\nPipkin Fox tucked his paws close, Daisy Bunny turned the first glowing page, and little Bramble the Hedgehog leaned in to listen.\n\nAs the fireflies drifted upward like tiny stars, the woodland friends learned that the best adventures are always the ones shared together.',
    array['Always-free online reading', 'Woodland picture-book edition']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, is_free = true, price = 0, free_content = excluded.free_content, status = 'published'
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('bedtime-stories','animal-adventures','picture-books') on conflict do nothing;

  -- 4. Little Readers — The Sleepy Bunny's Starlight Blanket
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'the-sleepy-bunnys-starlight-blanket',
    'The Sleepy Bunny’s Starlight Blanket',
    'Cosy Bedtime Tale',
    'StoryNest Originals',
    'A gentle moonlit story about a little bunny and a fox cub who weave a blanket out of wildflowers and firefly glow.',
    'When a chilly breeze sweeps across Clover Meadow, little Bunny and her friend Fox curl up under the crescent moon to dream until dawn.',
    '/images/site/cat-little-readers.jpg',
    'https://storynestbooks.gumroad.com/l/the-sleepy-bunnys-starlight-blanket',
    3.99, null, 26, age_kids, cat_kids, 'published', false, false, false,
    array['Full illustrated storybook (PDF)', 'Reflowable EPUB']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published'
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('bedtime-stories','picture-books') on conflict do nothing;

  -- 5. Young Explorers — The Map of Whispering Isles
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'the-map-of-whispering-isles',
    'The Map of Whispering Isles',
    'Ocean Quest Novel',
    'StoryNest Originals',
    'When siblings Nia and Theo find a map that redraws itself, they set sail for islands that aren’t on any chart — and that might not want to be found.',
    'Summer at Grandpa’s harbour cottage becomes a high-seas race when twelve-year-old Nia discovers an enchanted sea chart in the attic.',
    '/images/covers/the-map-of-whispering-isles.jpg',
    'https://storynestbooks.gumroad.com/l/the-map-of-whispering-isles',
    5.99, null, 164, age_mg, cat_mg, 'published', true, true, false,
    array['Complete novel (PDF + EPUB)', 'Chapter reading guide']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('adventure','mystery') on conflict do nothing;

  -- 6. Young Explorers — Keepers of the Crystal Gate
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'keepers-of-the-crystal-gate',
    'Keepers of the Crystal Gate',
    'Portal Fantasy',
    'StoryNest Originals',
    'Three unlikely friends discover a glowing gateway in the woods behind their school — and learn they’ve been chosen to protect it.',
    'When a storm topples the oldest tree in Hollowmere Woods, Ari, Jun and Priya uncover a humming crystal portal leading to a sky with two moons.',
    '/images/covers/keepers-of-the-crystal-gate.jpg',
    'https://storynestbooks.gumroad.com/l/keepers-of-the-crystal-gate',
    5.99, null, 188, age_mg, cat_mg, 'published', true, false, false,
    array['Complete novel (PDF + EPUB)', 'Classroom discussion guide']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('fantasy','friendship') on conflict do nothing;

  -- 7. Young Explorers (Sci-Fi) — Starlight Horizon: The Cliffside Cadet
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'starlight-horizon-the-cliffside-cadet',
    'Starlight Horizon: The Cliffside Cadet',
    'Sci-Fi Space Adventure',
    'StoryNest Originals',
    'Sitting above the glowing domes of New Aethelgard, young astronaut Kira spots an unscheduled starship descending toward the purple nebula — carrying a secret older than the colony.',
    'Kira brought three ancient paper books to the edge of the canyon, never expecting to witness a rogue courier ship crash into the waterfall valley below.',
    '/images/site/slider-scifi-adventure.jpg',
    'https://storynestbooks.gumroad.com/l/starlight-horizon-the-cliffside-cadet',
    6.99, null, 210, age_mg, cat_mg, 'published', true, false, false,
    array['Complete sci-fi novel (PDF + EPUB)', 'World-building star map']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('science-fiction','adventure') on conflict do nothing;

  -- 8. Young Explorers (FREE E-BOOK) — Robo-Pal and the Starship Academy
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, free_content, whats_included
  ) values (
    'robo-pal-and-the-starship-academy',
    'Robo-Pal and the Starship Academy',
    'Free Sci-Fi Story',
    'StoryNest Originals',
    'Cadet Zara’s first year at Starship Academy starts with a surprise — her robot partner is a 200-year-old model that runs on jokes! Always free to read.',
    'While every cadet gets a sleek silver hover-bot, Zara is paired with BLIP — a round, rusty antique who happens to remember a forgotten star route.',
    '/images/covers/robo-pal-and-the-starship-academy.svg',
    null,
    0, null, 176, age_mg, cat_mg, 'published', false, false, true,
    E'Chapter 1: Meet BLIP\n\nEvery first-year cadet at Starship Academy got a robot partner. Mika got a silver one that folded into a hoverboard. Leo got one that spoke forty-two languages.\n\nZara got BLIP. BLIP was round, slightly dented, and smelled faintly of toasted marshmallows.\n\n“Greetings, Cadet!” BLIP beeped cheerfully as its blue eye blinked. “Why did the astronaut break up with the moon? No space!”\n\nZara sighed — she had no idea that this rusty joke-telling droid was about to save the entire station.',
    array['Always-free online reading', 'Sci-fi middle-grade story']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, is_free = true, price = 0, free_content = excluded.free_content, status = 'published'
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('science-fiction','friendship') on conflict do nothing;

  -- 9. Adult Library — The Haunted Mansion on Raven Hill
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'the-haunted-mansion-on-raven-hill',
    'The Haunted Mansion on Raven Hill',
    'Gothic Horror Novel',
    'StoryNest Originals',
    'A family inherits a crumbling mansion at a bargain price. The ravens on the roof know exactly why no one else would buy it.',
    'When architect Daniel Hale inherits Ravenscroft House, the clocks begin stopping at 3 a.m. and the east wing whispers secrets of the past.',
    '/images/covers/the-haunted-mansion-on-raven-hill.jpg',
    'https://storynestbooks.gumroad.com/l/the-haunted-mansion-on-raven-hill',
    8.99, null, 336, age_adult, cat_adult, 'published', true, true, false,
    array['Complete novel (PDF + EPUB)', 'Bonus author afterword']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('horror','mystery-thriller') on conflict do nothing;

  -- 10. Adult Library — The Rain-Soaked Casebook of Raven Manor
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'the-rain-soaked-casebook-of-raven-manor',
    'The Rain-Soaked Casebook of Raven Manor',
    'Mystery & Noir Thriller',
    'StoryNest Originals',
    'A red wax-sealed letter, a stopped pocket watch, and a map pinned with crimson thread point straight toward the illuminated manor across the stormy valley.',
    'Inspector Julian Cross thought the Raven Manor file had been closed twenty years ago — until tonight’s midnight envelope arrived on his rain-lit desk.',
    '/images/site/slider-mystery-gothic.jpg',
    'https://storynestbooks.gumroad.com/l/the-rain-soaked-casebook-of-raven-manor',
    7.99, null, 318, age_adult, cat_adult, 'published', true, true, false,
    array['Complete mystery thriller (PDF + EPUB)', 'Casebook clue appendix']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('mystery-thriller','horror') on conflict do nothing;

  -- 11. Adult Library — The Dragon's Realm
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'the-dragons-realm',
    'The Dragon’s Realm',
    'Epic Fantasy',
    'StoryNest Originals',
    'The last dragon has woken beneath the Mistwood. One disgraced knight must decide whether to slay it — or to listen to what it has to say.',
    'Sir Aldric Vane is offered a royal pardon in exchange for the head of Thessaly, only to discover the kings rewrote history.',
    '/images/covers/the-dragons-realm.jpg',
    'https://storynestbooks.gumroad.com/l/the-dragons-realm',
    8.99, 6.99, 412, age_adult, cat_adult, 'published', true, false, false,
    array['Complete fantasy novel (PDF + EPUB)', 'Realm map & glossary']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('fantasy') on conflict do nothing;

  -- 12. Adult Library — Whispers of Love (plus Teen Ashes of the Ember Crown)
  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'whispers-of-love',
    'Whispers of Love',
    'Contemporary Romance',
    'StoryNest Originals',
    'A burned-out radio host and the anonymous late-night caller who makes her believe in love again — if only she knew who he was.',
    'Every night at midnight, Ava hosts a call-in show for the heartbroken — until a caller named Sunday steals her own heart.',
    '/images/covers/whispers-of-love.jpg',
    'https://storynestbooks.gumroad.com/l/whispers-of-love',
    7.99, null, 298, age_adult, cat_adult, 'published', true, true, false,
    array['Complete romance novel (PDF + EPUB)', 'Bonus epilogue chapter']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('romance') on conflict do nothing;

  insert into public.books (
    slug, title, subtitle, author_name, description, synopsis, cover_image, gumroad_url,
    price, sale_price, page_count, age_group_id, category_id, status, is_featured, is_bestseller, is_free, whats_included
  ) values (
    'ashes-of-the-ember-crown',
    'Ashes of the Ember Crown',
    'Young Adult Fantasy',
    'StoryNest Originals',
    'Seventeen-year-old Kaela was raised to serve the throne. Now the cursed crown has chosen her — and it is burning the kingdom from within.',
    'When the old queen dies and the Ember Crown bursts into flame in Kaela’s hands, hunted by court and rebels alike, she must uncover its true power.',
    '/images/covers/ashes-of-the-ember-crown.jpg',
    'https://storynestbooks.gumroad.com/l/ashes-of-the-ember-crown',
    6.99, null, 312, age_teen, cat_teen, 'published', true, true, false,
    array['Complete YA novel (PDF + EPUB)', 'Author Q&A note']
  ) on conflict (slug) do update set cover_image = excluded.cover_image, status = 'published', is_featured = true
  returning id into b_id;
  insert into public.book_genres (book_id, genre_id)
  select b_id, id from public.genres where slug in ('young-adult-fantasy','fantasy') on conflict do nothing;
end $$;
