// node kuvaa.mjs <osoite> <ulos>. kuvat.json = [{ n, p, w:[..], u?: pohjaosoite, t?: [css] avattavat ja rajattavat kohdat, re?: teksti }]
import { chromium } from 'playwright-core'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [U, OUT] = process.argv.slice(2); mkdirSync(OUT, { recursive: true }); const lista = JSON.parse(readFileSync('kuvat.json', 'utf8'));
const L = { fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES', br: 'pt-BR', cn: 'zh-CN', kr: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE' };
const b = await chromium.launch({ channel: 'chrome' }); const tyot = lista.flatMap((x) => x.w.map((w) => ({ ...x, w }))); const R = [];
const yksi = async ({ n, p, w, u, re, koko = true }) => {
  const m = w < 700; const c = await b.newContext({ viewport: { width: w, height: m ? 844 : w > 2000 ? 1270 : 900 }, deviceScaleFactor: m ? 2 : 1, isMobile: m, hasTouch: m, locale: L[p.split('/')[1]] ?? 'en-US', timezoneId: 'Europe/Helsinki' });
  await c.addInitScript(() => { try { for (const a of ['laplandtransport_cookie_consent', 'laplandvibes_cookie_consent', 'cookie-consent', 'lv_cookie_consent']) localStorage.setItem(a, 'declined'); localStorage.setItem('lv_nl_popup_dismissed', String(Date.now())); localStorage.setItem('lv_app_promo_seen', String(Date.now())); sessionStorage.setItem('lt_sticky_dismissed', '1'); } catch {} });
  await c.route((x) => /googletagmanager|google-analytics|umami|clarity|_ev|doubleclick/.test(x.href), (r) => r.abort());
  const s = await c.newPage(); const err = []; s.on('pageerror', (e) => err.push(String(e).slice(0, 120))); const rikki = []; s.on('response', (r) => { if (r.status() >= 400 && /image|document|script|stylesheet/.test(r.request().resourceType())) rikki.push(r.status() + ' ' + r.url().slice(0, 120)); });
  await s.goto((u ?? U) + p, { waitUntil: 'load', timeout: 45000 }); await s.waitForSelector('main h1'); await s.evaluate(() => document.fonts.ready); await s.waitForTimeout(900);
  await s.addStyleTag({ content: '.lvk,[class^="lvk-"],.lvn:not(.lvn-kiintea),[class*="lv-cb"],[class*="lvap-nudge"],[role="dialog"],.lt-alapalkki{display:none!important}' });
  // Oikea vieritys rullalla alas asti, sitten takaisin ylös
  let K = await s.evaluate(() => document.documentElement.scrollHeight); await s.mouse.move(w / 2, 400);
  for (let y = 0; y < K + 900; y += 600) { if (m) await s.evaluate((v) => scrollBy(0, v), 600); else await s.mouse.wheel(0, 600); await s.waitForTimeout(130); }
  await s.waitForTimeout(1200);
  const mit = await s.evaluate(() => { const kuvat = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 40 && r.height > 40 && getComputedStyle(i).visibility !== 'hidden'; }); const t = document.querySelector('main').innerText;
    return { yli: document.documentElement.scrollWidth - innerWidth, kuvia: kuvat.length, lataamatta: kuvat.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.currentSrc.slice(-70)), vanha: (t.match(/38[.,]05|2[.,]18|Taxi Vaasa/g) || []).length, uusi: (t.match(/38[.,]50|2[.,]20 ?€\/|Ulataksi/g) || []).length, h1: document.querySelector('main h1').innerText, v: scrollY }; });
  await s.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await s.waitForTimeout(500);
  if (koko) { K = await s.evaluate(() => document.documentElement.scrollHeight); const O = m ? 6500 : 9000; for (let y = 0, i = 1; y < K; y += O, i++) await s.screenshot({ path: `${OUT}/${n}-${w}-${i}.jpg`, type: 'jpeg', quality: 82, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(O, K - y) } }); }
  if (re) { const N = await s.evaluate((re) => { const X = new RegExp(re); document.querySelectorAll('main details').forEach((d) => { if (X.test(d.textContent)) d.open = true; }); let i = 0; const S = new Set(); for (const e of document.querySelectorAll('main *')) { if (!X.test(e.textContent) || [...e.children].some((k) => X.test(k.textContent))) continue; const k = e.closest('details, tr, .lt-vaihtoehto, aside, li, article') ?? e; const q = k.closest('table, aside') ?? k; S.add(q); } for (const e of S) { const r = e.getBoundingClientRect(); if (r.width > 60 && r.height > 15) e.setAttribute('data-kohta', String(++i)); } return i; }, re);
    for (let i = 1; i <= Math.min(N, 7); i++) { const e = s.locator(`[data-kohta="${i}"]`).first(); await e.scrollIntoViewIfNeeded().catch(() => {}); await s.waitForTimeout(250); await e.screenshot({ path: `${OUT}/kohta-${n}-${w}-${i}.jpg`, type: 'jpeg', quality: 88 }).catch((x) => err.push('kohta ' + i + String(x).slice(0, 60))); } mit.kohtia = N; mit.yliAuki = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth); }
  R.push({ n, w, ...mit, err, rikki }); await c.close();
};
const jono = [...tyot]; await Promise.all(Array.from({ length: 5 }, async () => { while (jono.length) { const t = jono.shift(); for (let y = 1; y <= 2; y++) { try { await yksi(t); break; } catch (e) { if (y === 2) R.push({ n: t.n, w: t.w, virhe: String(e).slice(0, 200) }); } } } }));
await b.close(); writeFileSync(`${OUT}/mitat.json`, JSON.stringify(R)); for (const t of R.sort((a, x) => (a.n + a.w).localeCompare(x.n + x.w))) console.log(JSON.stringify(t));
