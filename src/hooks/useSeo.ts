import { useEffect } from 'react';
import type { PageMeta } from '../seo/meta';
import { DEFAULT_IMAGE, SITE_NAME, absUrl } from '../seo/site';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = content;
}

/** Applies per-page metadata (title, description, canonical, Open Graph, Twitter, JSON-LD). */
export function useSeo(meta: PageMeta) {
  const { title, description, path, image = DEFAULT_IMAGE, type = 'website', noindex } = meta;
  const ld = meta.jsonLd ? JSON.stringify(meta.jsonLd) : '';
  useEffect(() => {
    const full = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', absUrl(path));
    setMeta('property', 'og:image', absUrl(image));
    setMeta('property', 'og:locale', 'en_IN');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', full);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', absUrl(image));

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = absUrl(path);

    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((n) => n.remove());
    if (ld) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seoJsonld = 'true';
      s.textContent = ld;
      document.head.appendChild(s);
    }
  }, [title, description, path, image, type, ld, noindex]);
}
