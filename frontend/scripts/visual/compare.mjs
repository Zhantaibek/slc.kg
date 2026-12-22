// Pixel comparison of the legacy WordPress page and the Next.js page.
//
//   node scripts/visual/compare.mjs [path ...]      (default: /ru/home/)
//
// Env: LEGACY_ORIGIN (http://localhost:8080), NEXT_ORIGIN (http://localhost:3000)
// Output: visual-diff/<name>-<width>-{legacy,next,diff}.png and visual-diff/report.json
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const LEGACY = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const NEXT = process.env.NEXT_ORIGIN || 'http://localhost:3000';
const OUT = path.resolve(import.meta.dirname, '..', '..', 'visual-diff');
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['/ru/home/'];
const WIDTHS = [{ name: 'mobile', width: 375, height: 812 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'desktop', width: 1440, height: 900 }];

fs.mkdirSync(OUT, { recursive: true });

const FREEZE_CSS = `
  *, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }
  .grecaptcha-badge { visibility: hidden !important; }
  nextjs-portal { display: none !important; }
`;

async function settle(page, isNext) {
  if (isNext) await page.waitForFunction(() => document.documentElement.dataset.legacyReady === 'true', null, { timeout: 60000 });
  // Trigger scroll-based animations and lazy loading, like a visitor scrolling down
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      window.dispatchEvent(new Event('scroll'));
      await sleep(300);
    }
    // the theme lazy-loads images on scroll (btLazyLoadImage -> btLazyLoaded); wait until it has done so
    for (let i = 0; i < 50; i++) {
      const left = [...document.querySelectorAll('img.btLazyLoadImage:not(.btLazyLoaded)')].filter((el) => el.offsetParent !== null);
      if (!left.length) break;
      left[0].scrollIntoView();
      window.dispatchEvent(new Event('scroll'));
      await sleep(300);
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await page.addStyleTag({ content: FREEZE_CSS });
  await page.evaluate(async () => {
    const $ = window.jQuery;
    if ($) $('.slick-initialized').each(function () { $(this).slick('slickPause'); $(this).slick('slickGoTo', 0, true); });
    const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
    await Promise.race([document.fonts.ready, timeout(5000)]);
    // lazy images inside hidden blocks never load: wait only for visible ones, with a cap
    const pending = [...document.images].filter((i) => !i.complete && i.offsetParent !== null);
    await Promise.race([Promise.all(pending.map((i) => new Promise((r) => { i.addEventListener('load', r); i.addEventListener('error', r); }))), timeout(10000)]);
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
}

async function shoot(browser, url, vp, isNext) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e)));
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  console.log(`  ${vp.name} ${isNext ? 'next  ' : 'legacy'} loaded in ${Date.now() - t0} ms`);
  await settle(page, isNext);
  const buf = await page.screenshot({ fullPage: true, timeout: 60000 });
  await ctx.close();
  return { png: PNG.sync.read(buf), errors };
}

function pad(png, w, h) {
  if (png.width === w && png.height === h) return png;
  const out = new PNG({ width: w, height: h });
  out.data.fill(0);
  for (let i = 3; i < out.data.length; i += 4) { out.data[i - 3] = 255; out.data[i - 1] = 255; out.data[i] = 255; } // magenta = missing area
  PNG.bitblt(png, out, 0, 0, png.width, png.height, 0, 0);
  return out;
}

const browser = await chromium.launch();
const report = [];
for (const arg of paths) {
  // "legacyPath=nextPath" compares pages served at different addresses (e.g. the 404 page).
  const [p, np = p] = arg.split('=');
  const name = p.replace(/^\/|\/$/g, '').replace(/[^\w-]+/g, '_') || 'root';
  for (const vp of WIDTHS) {
    const [a, b] = [await shoot(browser, LEGACY + p, vp, false), await shoot(browser, NEXT + np, vp, true)];
    const w = Math.max(a.png.width, b.png.width), h = Math.max(a.png.height, b.png.height);
    const A = pad(a.png, w, h), B = pad(b.png, w, h);
    const diff = new PNG({ width: w, height: h });
    const n = pixelmatch(A.data, B.data, diff.data, w, h, { threshold: 0.1 });
    const base = path.join(OUT, `${name}-${vp.name}`);
    fs.writeFileSync(`${base}-legacy.png`, PNG.sync.write(A));
    fs.writeFileSync(`${base}-next.png`, PNG.sync.write(B));
    fs.writeFileSync(`${base}-diff.png`, PNG.sync.write(diff));
    const row = {
      page: p, viewport: vp.name, legacyHeight: a.png.height, nextHeight: b.png.height,
      diffPixels: n, diffPercent: +((n / (w * h)) * 100).toFixed(3),
      legacyErrors: a.errors, nextErrors: b.errors,
    };
    report.push(row);
    console.log(`${p} ${vp.name.padEnd(7)} height ${row.legacyHeight}/${row.nextHeight}  diff ${row.diffPercent}%  errors legacy=${a.errors.length} next=${b.errors.length}`);
    for (const e of b.errors) console.log(`    next error: ${e.slice(0, 200)}`);
  }
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
