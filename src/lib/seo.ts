import { useEffect } from 'react';

interface SEOOptions {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'book' | 'article';
  structuredData?: Record<string, unknown> | null;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useSEO({
  title,
  description = 'Discover, preview and download original digital storybooks in PDF and EPUB formats for children, teenagers and adults.',
  image = '/images/site/og-default.jpg',
  url,
  type = 'website',
  structuredData = null,
}: SEOOptions) {
  useEffect(() => {
    const fullTitle = title.includes('StoryNest') ? title : `${title} | StoryNest Books`;
    document.title = fullTitle;

    const canonicalUrl = url || window.location.href;
    const absImage = image.startsWith('http') ? image : `${window.location.origin}${image}`;

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', absImage);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:type', type);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', absImage);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const existingScript = document.getElementById('storynest-jsonld');
    if (existingScript) existingScript.remove();
    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'storynest-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, image, url, type, structuredData]);
}
