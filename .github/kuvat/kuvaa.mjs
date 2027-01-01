// Vieritetään rullalla sivun todelliseen loppuun asti ja mitataan alaosan kuvat, 1280 ja 2560, elävä ja esikatselu
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs'; const [U, OUT] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
await Promise.all(['https://laplandtransport.com', U].flatMap((u) => ['/fi/', '/fi/taxis/', '/fi/buses/'].flatMap((p) => [1280, 2560].map(async (w) => { const c = await b.newContext({ viewport: { width: w, height: 900 }, locale: 'fi-FI' });
  await c.addInitScript(() => { try { for (const a of ['laplandtransport_cookie_consent', 'laplandvibes_cookie_consent', 'cookie-consent', 'lv_cookie_consent']) localStorage.setItem(a, 'declined'); localStorage.setItem('lv_nl_popup_dismissed', String(Date.now())); localStorage.setItem('lv_app_promo_seen', String(Date.now())); } catch {} });
  await c.route((x) => /googletagmanager|google-analytics|umami|clarity|_ev|doubleclick/.test(x.href), (r) => r.abort());
  const s = await c.newPage(); await s.goto(u + p, { waitUntil: 'load' }); await s.waitForTimeout(1500); await s.mouse.move(w / 2, 400);
  let ed = -1; for (let i = 0; i < 80; i++) { await s.mouse.wheel(0, 700); await s.waitForTimeout(160); const y = await s.evaluate(() => scrollY); if (y === ed && await s.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break; ed = y; }
  await s.waitForTimeout(1500); const r = await s.evaluate(() => { const k = [...document.images].filter((i) => { const q = i.getBoundingClientRect(); return q.width > 30 && q.height > 15 && getComputedStyle(i).visibility !== 'hidden'; }); return { pohjalla: scrollY + innerHeight >= document.documentElement.scrollHeight - 2, kuvia: k.length, lataamatta: k.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.slice(-60)) }; });
  const n = (u === U ? 'nyt' : 'ennen') + p.replace(/\W+/g, '-') + w; await s.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 80 }); console.log(n, JSON.stringify(r)); await c.close(); }))));
await b.close();
