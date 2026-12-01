/**
 * Renders the brand SVGs in public/brand/ to PNG (and favicon.ico) with Playwright.
 * Run:  node scripts/brand/render-png.cjs
 */
const { chromium } = require('playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');
const dir = 'public/brand';
const jobs = [
  ['logo-primary-light.svg', 'logo-primary-light.png', 1200], ['logo-primary-dark.svg', 'logo-primary-dark.png', 1200],
  ['logo-horizontal-light.svg', 'logo-horizontal-light.png', 1200], ['logo-horizontal-dark.svg', 'logo-horizontal-dark.png', 1200],
  ['icon-light.svg', 'icon-light.png', 1024], ['icon-dark.svg', 'icon-dark.png', 1024],
  ['app-icon.svg', 'app-icon-512.png', 512], ['app-icon.svg', 'app-icon-192.png', 192],
  ['app-icon-maskable.svg', 'app-icon-maskable-512.png', 512],
  ['apple-touch-icon.svg', 'apple-touch-icon.png', 180],
  ['favicon.svg', 'favicon-32.png', 32], ['favicon.svg', 'favicon-16.png', 16], ['favicon.svg', 'favicon-48.png', 48],
];
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [src, out, width] of jobs) {
    const svg = fs.readFileSync(`${dir}/${src}`, 'utf8');
    const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    const height = Math.round((width * h) / w);
    await page.setViewportSize({ width, height });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${width}" height="${height}"`)}</body></html>`);
    await page.locator('svg').screenshot({ path: `${dir}/${out}`, omitBackground: true });
  }
  await browser.close();
  // favicon.ico with 16/32/48 px images (ImageMagick)
  execFileSync('convert', [`${dir}/favicon-16.png`, `${dir}/favicon-32.png`, `${dir}/favicon-48.png`, 'public/favicon.ico']);
  console.log('Brand PNGs written');
})();
