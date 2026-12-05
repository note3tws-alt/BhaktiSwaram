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
    `<meta property="og:locale:alternate" content="ml_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(m.jsonLd ? [`<script type="application/ld+json" data-seo-jsonld="true">${JSON.stringify(m.jsonLd).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');
  // Real, crawlable HTML inside #root. React replaces it on start-up
  // (createRoot().render), so visitors see the app and crawlers see content.
  const li = (l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a>${l.meta ? ` <span>${esc(l.meta)}</span>` : ''}</li>`;
  const sections = [
    ...(m.links?.length ? [{ h2: 'Songs', links: m.links }] : []),
    ...(m.sections ?? []),
  ].filter((x) => x.links.length || x.text?.length);
  const crumbs = m.crumbs?.length
    ? `<nav aria-label="Breadcrumb" class="ssr-crumbs"><ol>${m.crumbs.map(([n, p], i) => i === m.crumbs.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${esc(p)}">${esc(n)}</a></li>`).join('')}</ol></nav>`
    : '';
  const body = `<div class="ssr-shell">
      <header class="ssr-header"><a href="/" class="ssr-logo"><img src="/brand/logo-horizontal-light.svg" alt="BhaktiSwaram" width="183" height="30"></a>
        <nav aria-label="Main"><a href="/">Home</a><a href="/deities">Gods &amp; Deities</a><a href="/playlists">Collections</a><a href="/explore">Explore</a><a href="/about">About</a></nav></header>
      <main>${crumbs}<h1>${esc(m.h1 || m.title)}</h1>${m.intro ? `<p class="ssr-intro">${esc(m.intro)}</p>` : ''}
        ${sections.map((sec) => `<section><h2>${esc(sec.h2)}</h2>${(sec.text ?? []).map((t) => `<p>${esc(t)}</p>`).join('')}${sec.links.length ? `<ul>${sec.links.map(li).join('')}</ul>` : ''}</section>`).join('\n        ')}
      </main>
      <footer class="ssr-footer"><p>BhaktiSwaram is an independent website, not affiliated with any temple, label, singer or YouTube. Recordings belong to their owners; songs without documented permission are only linked to their original upload.</p><p><a href="/copyright">Copyright &amp; attribution</a> · <a href="/copyright/report">Report content</a> · <a href="/artwork-credits">Artwork credits</a> · <a href="/privacy-policy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/contact">Contact</a></p></footer>
    </div>`;
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(m.description)}" />`)
    .replace('<!--seo-->', head)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
    .replace('<!--seo-body-->', '<noscript><p class="ssr-noscript">BhaktiSwaram needs JavaScript enabled to play music.</p></noscript>');
}

const routes = allRouteMeta();
for (const m of routes) {
  const file = m.path === '/' ? join(DIST, 'index.html') : join(DIST, m.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(m));
}

// 301 old song URLs (merged duplicates) to the song that was kept.
const { aliases: allAliases } = JSON.parse(readFileSync('src/content/song-aliases.json', 'utf8'));
const allSongs = JSON.parse(readFileSync('src/content/songs.json', 'utf8')).songs;
// Songs removed by the rights audit (status REMOVE / unpublished) answer 404, and so do old
// ids that were merged into a removed song.
const removedIds = new Set(allSongs.filter((s) => s.published === false).map((s) => s.id));
const aliases = Object.fromEntries(Object.entries(allAliases).filter(([, to]) => !removedIds.has(to)));
const gone = [...removedIds, ...Object.keys(allAliases).filter((k) => removedIds.has(allAliases[k]))];
const redirectsFile = join(DIST, '_redirects');
const spa = readFileSync(redirectsFile, 'utf8');
writeFileSync(redirectsFile, `# Merged duplicate songs\n${Object.entries(aliases).map(([from, to]) => `/song/${from}  /song/${to}  301`).join('\n')}\n\n# Removed by the rights audit\n${gone.map((id) => `/song/${id}  /app.html  404`).join('\n')}\n\n${spa}`);

// PHP play counter for Hostinger, with the list of valid song ids it accepts.
mkdirSync(join(DIST, 'api'), { recursive: true });
copyFileSync('scripts/hostinger/plays.php', join(DIST, 'api', 'plays.php'));
for (const f of ['feedback', 'copyright-complaint', 'content-status', 'admin', 'common']) copyFileSync(`scripts/hostinger/${f}.php`, join(DIST, 'api', `${f}.php`));
// Only songs that may play here (documented permission) are counted.
writeFileSync(join(DIST, 'api', 'song-ids.txt'), allSongs.filter((s) => s.rights === 'verified' && s.published !== false).map((s) => s.id).join('\n') + '\n');

// Apache / LiteSpeed (Hostinger shared hosting) equivalent of Netlify's _redirects and headers.
writeFileSync(join(DIST, '.htaccess'), `# BhaktiSwaram – generated by scripts/prerender-seo.mjs. Do not edit by hand.
Options -MultiViews -Indexes
ErrorDocument 404 /app.html
DirectorySlash Off
DirectoryIndex index.html
AddDefaultCharset UTF-8
AddType application/manifest+json .webmanifest

<IfModule mod_rewrite.c>
RewriteEngine On

# Play counter (PHP on Hostinger; Netlify uses netlify/functions/plays.mts)
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteRule ^api/plays/?$ /api/plays.php [L]
RewriteRule ^api/feedback/?$ /api/feedback.php [L]
RewriteRule ^api/copyright-complaint/?$ /api/copyright-complaint.php [L]
RewriteRule ^api/content-status/?$ /api/content-status.php [L]
RewriteRule ^api/admin/?$ /api/admin.php [L]
RewriteRule ^api/(song-ids\.txt|common\.php)$ - [F]

# Removed by the rights audit
${gone.length ? `RewriteRule ^song/(${gone.join('|')})/?$ - [R=404,L]` : ''}

# Merged duplicate songs: old links go to the song that was kept
${Object.entries(aliases).map(([from, to]) => `RewriteRule ^song/${from}/?$ /song/${to} [R=301,L]`).join('\n')}

# One address per page: drop the trailing slash
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^(.+)/$ /$1 [R=301,L]

# Pre-rendered pages (deities, collections, songs …)
RewriteCond %{DOCUMENT_ROOT}/$1/index.html -f
RewriteRule ^(.+?)/?$ /$1/index.html [L]

# Home page
RewriteRule ^$ /index.html [L]

# Everything else is handled by the app
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ /app.html [L]
</IfModule>

<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' https://www.youtube.com https://s.ytimg.com; frame-src https://www.youtube-nocookie.com https://www.youtube.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"
<FilesMatch "\\.(js|css|woff2?)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\\.(webp|jpg|png|svg)$">
Header set Cache-Control "public, max-age=604800"
</FilesMatch>
<FilesMatch "\\.html$">
Header set Cache-Control "public, max-age=0, must-revalidate"
</FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml application/xml text/plain
</IfModule>
`);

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
console.log(`✔ Prerendered ${routes.length} routes, sitemap with ${indexable.length} URLs, ${Object.keys(aliases).length} redirects (${SITE_URL})`);
