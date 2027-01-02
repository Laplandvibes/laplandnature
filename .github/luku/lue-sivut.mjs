// node lue-sivut.mjs <osoite> <kielietuliite tai en> <polut.json> <ulos.json>: lukee sivut GitHubin selaimella tekstiksi ja linkeiksi.
// Vain sivuston omat tiedostot ladataan (ei kuvia, ei ulkopuolisia pyyntöjä), joten mittaus ei näy analytiikassa eikä kumppaneilla.
import { chromium } from 'playwright-core'; import { readFileSync, writeFileSync } from 'node:fs';
const [base, k, polut, ulos] = process.argv.slice(2); const oma = new URL(base).host;
const lista = JSON.parse(readFileSync(polut, 'utf8')).map((p) => (k === 'en' ? '' : `/${k}`) + (p.endsWith('/') ? p : `${p}/`));
const b = await chromium.launch({ channel: 'chrome' }); const tulos = {};
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.__LV_NYT = Date.parse('2027-01-04T00:00:01+02:00'); });
await ctx.addInitScript(() => { try { localStorage.setItem('laplandtransport_cookie_consent', 'declined'); localStorage.setItem('lv_nl_popup_dismissed', String(Date.now())); } catch {} });
await ctx.route('**/*', (r) => (new URL(r.request().url()).host === oma && !['image', 'media', 'font'].includes(r.request().resourceType()) ? r.continue() : r.abort()));
async function yksi(p) {
  for (let y = 0; y < 3; y++) {
    const page = await ctx.newPage(); const err = []; page.on('pageerror', (e) => err.push(String(e).slice(0, 200)));
    try {
      const html = await (await page.goto(base + p, { waitUntil: 'domcontentloaded', timeout: 20000 })).text();
      await page.waitForFunction(() => document.querySelector('footer') && document.querySelector('main h1'), null, { timeout: 15000 }); await page.waitForTimeout(250);
      const r = await page.evaluate(() => {
        const m = (s) => document.head.querySelector(s)?.getAttribute('content') ?? null; const t = (e) => (e?.innerText ?? '').replace(/[ \t]+/g, ' ').trim();
        return { title: document.title, kuvaus: m('meta[name="description"]'), og: m('meta[property="og:image"]'), h1: [...document.querySelectorAll('h1')].map(t), h2: [...document.querySelectorAll('main h2')].map(t), murut: [...document.querySelectorAll('.lt-murut a, .lt-murut [aria-current]')].map(t),
          teksti: t(document.querySelector('main')), linkit: [...document.querySelectorAll('a[href]')].map((a) => [a.getAttribute('href'), a.getAttribute('rel') ?? '', t(a).slice(0, 60)]), mainokset: [...document.querySelectorAll('[data-ad-slot],[data-sid],[data-partner],iframe,form')].map((e) => e.tagName + ' ' + [...e.attributes].filter((a) => /^data-|^src$|^action$/.test(a.name)).map((a) => `${a.name}=${a.value}`).join(' ')) };
      });
      const s = (re) => (html.match(re)?.[1] ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim();
      r.html = { title: s(/<title>([\s\S]*?)<\/title>/), kuvaus: s(/<meta name="description" content="([^"]*)"/), h1: s(/<h1[^>]*>([\s\S]*?)<\/h1>/), og: s(/<meta property="og:image" content="([^"]*)"/), seuranta: [...new Set(html.match(/G-[A-Z0-9]{8,}|GTM-[A-Z0-9]+|data-marker="[^"]*"/g) ?? [])] };
      tulos[p] = { ...r, err }; await page.close(); return;
    } catch (e) { tulos[p] = { virhe: String(e).slice(0, 200), err }; await page.close(); }
  }
}
const jono = [...lista]; await Promise.all(Array.from({ length: 6 }, async () => { while (jono.length) await yksi(jono.shift()); }));
await b.close(); writeFileSync(ulos, JSON.stringify(tulos)); console.log(k, Object.keys(tulos).length, 'virheita', Object.values(tulos).filter((x) => x.virhe).length);
