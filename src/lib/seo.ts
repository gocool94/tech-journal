import { useEffect } from 'react';

const SITE_URL = 'https://techjournal.in';
const DEFAULT_IMAGE = `${SITE_URL}/techjournal-logo.png`;

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown>;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSeo({ description, path, type = 'website', jsonLd }: SeoConfig) {
  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonical = `${SITE_URL}${cleanPath === '/' ? '' : cleanPath}`;
    const staticTitle = 'Tech Journal';

    document.title = staticTitle;
    setCanonical(canonical);
    setMeta('name', 'description', description);

    setMeta('property', 'og:title', staticTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', DEFAULT_IMAGE);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', staticTitle);
    setMeta('name', 'twitter:description', description);

    const existingJsonLd = document.getElementById('tj-jsonld');
    if (jsonLd) {
      const script = existingJsonLd ?? document.createElement('script');
      script.id = 'tj-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...jsonLd });
      if (!existingJsonLd) document.head.appendChild(script);
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [description, path, type, jsonLd]);
}
