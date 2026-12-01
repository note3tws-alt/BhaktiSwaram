/**
 * Post-build SEO step:
 *  - writes dist/<route>/index.html for every indexable route with unique
 *    <title>, description, canonical, Open Graph/Twitter tags, JSON-LD and a
 *    crawlable <noscript> summary (Netlify serves these files before the SPA
 *    fallback, so direct visits and crawlers get correct metadata);
 *  - keeps an untouched SPA shell at dist/app.html for all other routes;
 *  - generates sitemap.xml and robots.txt.
 */
import { mkdirSync, readFileSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = 'dist';
const SSR = '.seo-build/meta.js';
const { allRouteMeta } = await import(pathToFileURL(SSR).href);
const { SITE_URL, SITE_NAME, DEFAULT_IMAGE, absUrl } = await import(pathToFileURL(SSR).href);

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
copyFileSync(join(DIST, 'index.html'), join(DIST, 'app.html'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function render(m) {
  const title = m.title.includes(SITE_NAME) ? m.title : `${m.title} | ${SITE_NAME}`;
  const image = absUrl(m.image || DEFAULT_IMAGE);
  const url = absUrl(m.path);
  const head = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow'}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:type" content="${m.type || 'website'}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(m.jsonLd ? [`<script type="application/ld+json" data-seo-jsonld="true">${JSON.stringify(m.jsonLd).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');
  const body = `<noscript><main><h1>${esc(m.h1 || m.title)}</h1>${m.intro ? `<p>${esc(m.intro)}</p>` : ''}${
    m.links?.length ? `<ul>${m.links.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}</ul>` : ''
  }<p>BhaktiSwaram needs JavaScript enabled to play music.</p></main></noscript>`;
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(m.description)}" />`)
    .replace('<!--seo-->', head)
    .replace('<!--seo-body-->', body);
}

const routes = allRouteMeta();
for (const m of routes) {
  const file = m.path === '/' ? join(DIST, 'index.html') : join(DIST, m.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(m));
}

const today = new Date().toISOString().slice(0, 10);
const indexable = routes.filter((r) => !r.noindex);
const priority = (p) => (p === '/' ? '1.0' : p.startsWith('/deities') ? '0.9' : p.startsWith('/playlists') || p.startsWith('/language') ? '0.8' : '0.6');
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((r) => `  <url><loc>${esc(absUrl(r.path))}</loc><lastmod>${today}</lastmod><changefreq>${r.path === '/' ? 'daily' : 'weekly'}</changefreq><priority>${priority(r.path)}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /library
Disallow: /search
Disallow: /admin

Sitemap: ${SITE_URL}/sitemap.xml
`);
rmSync('.seo-build', { recursive: true, force: true });
console.log(`✔ Prerendered ${routes.length} routes, sitemap with ${indexable.length} URLs (${SITE_URL})`);
