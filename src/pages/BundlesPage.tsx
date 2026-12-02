import { Link } from 'react-router';
import { ExternalLink, CheckCircle2 } from 'lucide-react';
import { useCatalog } from '../lib/CatalogContext';
import { useSEO } from '../lib/seo';
import { effectivePrice, formatPrice, trackAndOpenGumroad } from '../lib/catalog';

export function BundlesPage() {
  const { catalog } = useCatalog();

  useSEO({
    title: 'Special Book Bundles',
    description: 'Save on curated StoryNest digital storybook collections for kids, young explorers and adults.',
  });

  return (
    <div className="bg-cream-light/50 min-h-[70vh]">
      <div className="bg-navy text-cream py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Special Book Bundles
          </h1>
          <p className="text-sm sm:text-base text-cream/80 mt-2 max-w-2xl">
            Curated multi-book collections at bundle savings — instant PDF &amp; EPUB downloads via Gumroad.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {catalog.bundles.map((bundle) => {
          const included = (bundle.book_ids || [])
            .map((id) => catalog.books.find((b) => b.id === id))
            .filter((b): b is NonNullable<typeof b> => Boolean(b));
          const price = effectivePrice(bundle);
          const onSale = bundle.sale_price !== null && bundle.sale_price < bundle.price;

          return (
            <div
              key={bundle.id}
              className="bg-white rounded-3xl border border-navy/10 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-4 bg-navy relative min-h-[240px]">
                <img
                  src={bundle.cover_image || '/images/site/og-default.jpg'}
                  alt={bundle.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-block rounded-full bg-gold/25 text-navy px-3 py-1 text-xs font-semibold mb-3">
                    {included.length} Books Included
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
                    {bundle.title}
                  </h2>
                  <p className="text-sm text-navy/75 mt-2 leading-relaxed">
                    {bundle.description}
                  </p>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {included.map((b) => (
                      <Link
                        key={b.id}
                        to={`/book/${b.slug}`}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-cream-light hover:bg-cream transition"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-xs font-semibold text-navy truncate">
                          {b.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-navy/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-bold text-navy">
                      {formatPrice(price)}
                    </span>
                    {onSale && (
                      <span className="text-sm text-navy/45 line-through">
                        {formatPrice(bundle.price)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      trackAndOpenGumroad({
                        bundleId: bundle.id,
                        gumroadUrl: bundle.gumroad_url,
                        source: 'bundles_page',
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-navy hover:bg-navy-dark text-cream font-semibold px-6 py-3 text-sm transition cursor-pointer"
                  >
                    Buy Bundle on Gumroad
                    <ExternalLink className="w-4 h-4 text-gold" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
