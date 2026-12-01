/**
 * Renders 1200×630 Open Graph images (PNG) from the original SVG artwork.
 * Run after changing artwork:  node scripts/generate-og.cjs   (needs Playwright)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const deities = JSON.parse(fs.readFileSync('src/content/deities.json', 'utf8')).deities;
const LOGO = 'data:image/svg+xml;base64,' + fs.readFileSync('public/brand/logo-horizontal-dark.svg').toString('base64');
const b64 = (p) => 'data:image/svg+xml;base64,' + fs.readFileSync(p).toString('base64');

const page = (art, title, sub) => `<!doctype html><html><head><style>
  body{margin:0;width:1200px;height:630px;overflow:hidden;font-family:Georgia,serif;background:#2A070E;color:#fff;position:relative}
  .art{position:absolute;right:-40px;top:-35px;width:700px;height:700px}
  .shade{position:absolute;inset:0;background:linear-gradient(90deg,#2A070E 38%,rgba(42,7,14,.6) 62%,rgba(42,7,14,0))}
  .txt{position:absolute;left:72px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;width:600px}
  .brand{height:58px;width:auto;display:block;align-self:flex-start}
  h1{font-size:74px;line-height:1.02;margin:18px 0 14px;font-weight:700}
  p{font-size:28px;color:#F6DFA0;margin:0;font-family:Arial,sans-serif}
  .rule{width:120px;height:3px;background:linear-gradient(90deg,#E7C26B,transparent);margin-top:28px}
</style></head><body><img class="art" src="${art}"><div class="shade"></div>
<div class="txt"><img class="brand" src="${LOGO}" alt="BhaktiSwaram"><h1>${title}</h1><p>${sub}</p><div class="rule"></div></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync('public/og', { recursive: true });
  await p.setContent(page(b64('public/images/deities/others.svg'), 'Your Daily Dose of Devotion', 'Malayalam devotional songs, bhajans & mantras'));
  await p.screenshot({ path: 'public/og-image.jpg', type: 'jpeg', quality: 82 });
  for (const d of deities) {
    await p.setContent(page(b64(path.join('public', d.image)), `${d.name}`, d.slug === 'others' ? 'Hindu devotional songs & festival songs' : `${d.shortName} devotional songs, bhajans & mantras`));
    await p.screenshot({ path: `public/og/${d.slug}.jpg`, type: 'jpeg', quality: 82 });
  }
  await browser.close();
  console.log('OG images written');
})();
