// Pictures before (live) and now (preview) side by side in time, with overflow and error checks.
// node ennen-nyt.mjs <plan.json> <width> <out>   plan: [{ name, before, now, focus?, locale?, nowClock? }]   focus = CSS selector of the changed part (second, close picture)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [PLAN, W, OUT] = process.argv.slice(2); const width = +W; mkdirSync(OUT, { recursive: true });
const plan = JSON.parse(readFileSync(PLAN, 'utf8')); const browser = await chromium.launch({ channel: 'chrome' }); const rows = []; let bad = 0;
const HIDE = '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,[class*="nudge"],[data-lv-overlay]{display:none!important}.reveal{opacity:1!important;transform:none!important}';
async function one(item, when) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : width >= 2560 ? 1270 : width >= 1920 ? 1000 : 800 }, deviceScaleFactor: width < 700 ? 2 : 1, isMobile: width < 700, hasTouch: width < 700, ...(item.locale ? { locale: item.locale } : {}) });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 120)));
  const id = `${item.name}-${width}-${when}`;
  if (when === 'nyt' && item.nowClock) await page.clock.setFixedTime(new Date(item.nowClock));   // how the same page looks on a later day
  try {
    await page.goto(item[when === 'ennen' ? 'before' : 'now'], { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1, main p', { timeout: 20000 }); await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: HIDE });
    const h = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 900) { await page.evaluate((q) => scrollTo(0, q), y); await page.waitForTimeout(40); }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(600);
    const m = await page.evaluate(() => { const w = document.documentElement.clientWidth; const over = []; for (const e of document.querySelectorAll('main *')) { const r = e.getBoundingClientRect(); if (r.width > 1 && r.right > w + 1 && !e.closest('[class*="overflow-x"],[class*="snap"],[data-rulla]') && getComputedStyle(e).position !== 'fixed' && e.childElementCount === 0 && e.textContent.trim()) over.push(e.textContent.trim().slice(0, 40)); } return { sw: document.documentElement.scrollWidth, w, h: document.documentElement.scrollHeight, over: over.slice(0, 4) }; });
    await page.screenshot({ path: `${OUT}/${id}.jpg`, fullPage: true, type: 'jpeg', quality: 80, scale: 'css' });
    // The close picture can come out blank when a section far down is not painted yet: draw the whole page once more and retry. Never scroll here, it moves the sections and the menu bar
    if (item.focus) { const f = page.locator(item.focus).first(); if (await f.count()) for (let k = 0; k < 4; k++) {
      const b = await f.boundingBox(); if (!b) break;
      const kuva = await page.screenshot({ path: `${OUT}/${id}-kohta.png`, fullPage: true, clip: { x: 0, y: Math.max(0, b.y - 60), width, height: Math.min(b.height + 120, 2600) } });
      if (kuva.length > width * (width < 700 ? 20 : 6)) break; console.log('blank picture, again', id, k, kuva.length); if (k === 3) { bad++; console.log('VIKA', id, 'blank picture'); }
      await page.waitForTimeout(500); await page.screenshot({ fullPage: true, type: 'jpeg', quality: 30 }); } }
    const ok = when === 'ennen' || (m.sw <= m.w && !errors.length); if (!ok) bad++; rows.push({ id, ok, ...m, errors }); console.log(ok ? 'OK  ' : 'VIKA', id, JSON.stringify({ ...m, errors }));
  } catch (e) { bad++; console.log('VIKA', id, String(e).slice(0, 200)); } await ctx.close();
}
const jobs = plan.flatMap((i) => [[i, 'ennen'], [i, 'nyt']]).filter(([i, w]) => i[w === 'ennen' ? 'before' : 'now']);
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await one(...jobs.shift()); }));
await browser.close(); writeFileSync(`${OUT}/mitat-${width}.json`, JSON.stringify(rows, null, 1)); console.log(`${width}: ${rows.length - bad}/${rows.length} läpi`); process.exit(bad ? 1 : 0);
