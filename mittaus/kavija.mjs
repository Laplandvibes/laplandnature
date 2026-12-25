// Kävijämittari: avaa sivut oikeassa selaimessa kuten kävijä ja etsii samat viat jokaiselta sivustolta (Hero 25.12.2026).
//   node kavija.mjs sivusto.fi,toinen.com ulos.json [--osoite https://esikatselu...]   (ajetaan GitHubissa, käynnistys: kavija-github.py)
// Täydentää valmismittaria, joka lukee vain Googlen saaman HTML:n. Ei lähetä lomakkeita: kaikki muut kuin GET-pyynnöt pysäytetään.
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
const a = process.argv.slice(2), OSOITE = a.includes('--osoite') ? a[a.indexOf('--osoite') + 1].replace(/\/+$/, '') : null;
const SIVUSTOT = a[0].split(','), ULOS = a[1], RINNAN = +(process.env.RINNAN || 5), ENINT = +(process.env.ENINT || 36);
const KIELET = new Set('en fi sv de fr es it nl ja zh ko pt br cn kr jp'.split(' '));
const VERKOSTO = /^https:\/\/(www\.)?(lapland[a-z]*\.(com|fi|blog|online)|lapland\.blog|stayinlapland\.com|app\.laplandvibes\.com|yrityspaketit\.fi)\//;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const UAM = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const LOC = { fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', jp: 'ja-JP', es: 'es-ES', br: 'pt-BR', pt: 'pt-BR', cn: 'zh-CN', zh: 'zh-CN', kr: 'ko-KR', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE' };
const nuku = (ms) => new Promise((r) => setTimeout(r, ms));
const kieli = (p) => { const k = p.split('/')[1]?.toLowerCase().split('-')[0]; return KIELET.has(k) ? k : 'en'; };
const hae = async (u, o = {}) => { for (let i = 0; ; i++) { try { return await fetch(u, { redirect: 'manual', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000), ...o }); } catch (e) { if (i > 1) return { status: 0, text: async () => '', headers: new Headers(), virhe: String(e) }; await nuku(800); } } };
const kaikki = async (lista, tee, n) => { const j = [...lista]; await Promise.all(Array.from({ length: n }, async () => { while (j.length) await tee(j.shift()); })); };

async function kartta(P, dom) {
  const x = await (await hae(P + '/sitemap.xml')).text(); let loc = [...x.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
  if (x.includes('<sitemapindex')) { const ali = loc.slice(0, 60); loc = []; await kaikki(ali, async (u) => { loc.push(...[...(await (await hae(P + new URL(u).pathname)).text()).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1])); }, 6); }
  return [...new Set(loc.map((u) => { try { const o = new URL(u); return o.hostname.replace('www.', '') === dom ? o.pathname : null; } catch { return null; } }).filter(Boolean))];
}
function valitse(polut) {
  const jarj = (l) => l.sort((x, y) => x.split('/').length - y.split('/').length || x.length - y.length);
  let paa = polut.filter((p) => kieli(p) === 'en'); if (paa.length < 2) paa = polut.filter((p) => kieli(p) === 'fi'); if (!paa.length) paa = polut;
  jarj(paa); let v = paa;
  if (paa.length > ENINT) { const n = Math.floor(ENINT / 2), loput = paa.slice(n), ask = loput.length / (ENINT - n); v = [...paa.slice(0, n), ...Array.from({ length: ENINT - n }, (_, i) => loput[Math.floor(i * ask)])]; }
  const muut = ['fi', 'de', 'ja', 'fr', 'sv'].flatMap((k) => { const l = jarj(polut.filter((p) => kieli(p) === k)); return k === 'fi' ? [l[0], l[1], l[2], l.at(-1)] : [l[0]]; }).filter(Boolean);
  return [...new Set([...v, ...muut])];
}

const MITTA = async () => {
  const W = innerWidth, de = document.documentElement;
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  const t = (e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim().slice(0, 45);
  const o = { rikkilinkki: [], tyhjalinkki: [], kuva: [], yli: [], avain: [], sumea: [], toisto: [], tyhja: [], fontti: [], katko: [] };
  const oma = location.pathname.replace(/\/+$/, ''), ristiin = [], linkit = new Set();
  for (const e of document.querySelectorAll('a')) {
    const h = e.getAttribute('href'); if (h === null) continue;
    if (h === '#' || h.trim() === '' || /^javascript:/i.test(h)) { if (vis(e) && !e.closest('.leaflet-control,.maplibregl-ctrl')) o.tyhjalinkki.push(t(e) || '(ei tekstiä)'); continue; }
    let u; try { u = new URL(e.href); } catch { continue; } if (!/^https?:$/.test(u.protocol)) continue;
    linkit.add(u.origin + u.pathname + u.search);
    const id = (() => { try { return decodeURIComponent(u.hash.slice(1)); } catch { return ''; } })(); if (!id || id === 'top' || /^(:~:|\/|!)/.test(id) || u.origin !== location.origin) continue;
    if (u.pathname.replace(/\/+$/, '') === oma) { if (!document.getElementById(id) && !document.getElementsByName(id).length) o.rikkilinkki.push(`${t(e)} -> #${id}`); } else if (!u.search) ristiin.push([u.pathname.replace(/\/+$/, ''), id, t(e)]);
  }
  const nimet = {};
  for (const i of document.images) {
    if (!vis(i)) continue; const r = i.getBoundingClientRect(), s = (i.currentSrc || i.src || ''); const n = s.split('?')[0].split('/').pop();
    if (s && i.complete && i.naturalWidth === 0) { o.kuva.push(n.slice(0, 80)); continue; }
    if (!i.naturalWidth || /\.svg/.test(s) || s.startsWith('data:')) continue;
    if (r.width >= 600) { const q = new Image(); q.src = s; await q.decode().catch(() => {}); const k = q.naturalWidth ? Math.max(r.width / q.naturalWidth, r.height / q.naturalHeight) : 0; if (k > 1.25) o.sumea.push(`${n.slice(0, 60)} on ${q.naturalWidth} px, näkyy ${Math.round(r.width)} px leveänä`); }
    if (r.width >= 240 && r.height >= 140 && !/^prod-/.test(n) && !i.closest('.leaflet-container,.maplibregl-map') && !/\/api\/|\/proxy|cdn-cgi/.test(s)) { const y = s.split('?')[0].replace(/^https?:\/\/[^/]+/, '').replace(/[-_@](\d{3,4}w?|\dx|sm|md|lg|xl|mobile|desktop|thumb|hero)(?=[-_.]|$)/gi, '').replace(/\.\w+$/, ''); (nimet[y] ??= new Set()).add(Math.round(r.top + scrollY) + ':' + Math.round(r.left)); }
  }
  for (const [n, s] of Object.entries(nimet)) if (s.size > 1) o.toisto.push(`${n.split('/').slice(-2).join('/').slice(0, 70)} ×${s.size}`);
  if (de.scrollWidth > W + 1) { o.yli.push(`sivu ${de.scrollWidth}/${W} px`); for (const e of document.querySelectorAll('body *')) { if (o.yli.length > 3) break; const r = e.getBoundingClientRect(); if (r.right > W + 1 && r.width > 1 && vis(e) && ![...function* (x) { while ((x = x.parentElement)) yield x; }(e)].some((x) => /auto|scroll|hidden|clip/.test(getComputedStyle(x).overflowX) && x !== document.body && x !== de)) o.yli.push(`${e.tagName.toLowerCase()} ${t(e).slice(0, 30)}`); } }
  const kohdat = [], w = document.createTreeWalker(document.body, 4); let n;
  while ((n = w.nextNode())) { const s = n.data.trim(); if (!s) continue; const e = n.parentElement; if (!e || e.closest('script,style,noscript,template')) continue; if (!vis(e)) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width > 1 && r.height > 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('[class*="lv-cb"]')) kohdat.push([r.top + scrollY, r.bottom + scrollY, s.slice(0, 40)]);
    const m = s.match(/\[object Object\]|\bundefined\b|\bNaN\b|\{\{|\}\}|<\/?[a-z]+(?: [a-z-]+=|>)|&(?:amp|nbsp|quot|#\d+);/) || s.match(/(?:^|\s)([a-z][A-Za-z0-9]+(?:\.[a-z][A-Za-z0-9_]+){2,})(?:$|\s)/); if (m && !/cookie|evaste/.test(location.pathname) && !/\.(com|fi|net|org|eu|uk|blog|online|io|de|se|no|fr|it|es|nl|jp|travel|html|php)\b/.test(m[0])) o.avain.push(s.slice(0, 60));
    // Pitkä sana kahdella rivillä ilman tavuviivaa (de "Schneeschuhwa/nderung", 25.12.2026). Korjaus: pehmeä tavuviiva sanaan tai leveämpi palsta.
    if (W < 700 && o.katko.length < 6) for (const q of n.data.matchAll(/[A-Za-zÀ-ž]{9,}/g)) { g.setStart(n, q.index); g.setEnd(n, q.index + q[0].length); if (q.index < 3 && [e, e.closest('p')].some((x) => x && (getComputedStyle(x, '::first-letter').float !== 'none' || !['normal', '', undefined].includes(getComputedStyle(x, '::first-letter').initialLetter)))) continue; const k = [...g.getClientRects()].filter((r) => r.width > 3); if (k.length > 1 && k[k.length - 1].top - k[0].top > 4) { o.katko.push(q[0]); break; } }
    const f = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, ''); if (/bebas|dm sans/i.test(f) && o.fontti.length < 2) o.fontti.push(`${f}: ${s.slice(0, 30)}`); }
  for (const e of document.querySelectorAll('img,svg,video,iframe,canvas,input,button,select,textarea,hr')) if (vis(e)) { const r = e.getBoundingClientRect(); kohdat.push([r.top + scrollY, r.bottom + scrollY, '']); }
  for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.height > 60 && r.height < 1400 && r.width > 100 && /url\(/.test(getComputedStyle(e).backgroundImage) && vis(e)) kohdat.push([r.top + scrollY, r.bottom + scrollY, '']); }
  kohdat.sort((x, y) => x[0] - y[0]); let loppu = kohdat[0]?.[1] ?? 0, viim = '', rako = null; const RAKO = W < 700 ? 300 : 340;
  for (const [y0, y1, s] of kohdat) { if (y0 - loppu > RAKO) { o.tyhja.push(`${Math.round(y0 - loppu)} px tyhjää kohdan "${viim}" jälkeen`); rako ??= [Math.round(loppu), Math.round(y0)]; } if (y1 > loppu) loppu = y1; if (s) viim = s; }
  const h1 = [...document.querySelectorAll('h1')].filter(vis).length;
  let linja = null; if (W >= 1900) { const l = [...document.querySelectorAll('header a, header img, header svg, header button')].filter((e) => vis(e) && e.getBoundingClientRect().width < 700).map((e) => e.getBoundingClientRect().left).sort((x, y) => x - y)[0]; const s = {}; for (const e of document.querySelectorAll('main h2, main h1')) if (vis(e) && getComputedStyle(e).textAlign !== 'center') { const g = document.createRange(); g.selectNodeContents(e); let vas = g.getBoundingClientRect().left; for (let x = e.parentElement; x && x.tagName !== 'MAIN' && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x), r = x.getBoundingClientRect(); if (r.width < W - 40 && (c.borderLeftWidth !== '0px' || c.backgroundColor !== 'rgba(0, 0, 0, 0)')) vas = Math.min(vas, r.left); } const v = Math.round(vas / 4) * 4; s[v] = (s[v] || 0) + 1; } const y = Object.entries(s).sort((x, z) => z[1] - x[1] || x[0] - z[0])[0]; const vasen = Math.min(...Object.keys(s).map(Number)); if (y && l !== undefined && Math.abs(+y[0] - l) > 24 && Math.abs(vasen - l) > 24) linja = `yläpalkki alkaa ${Math.round(l)} px, otsikot ${y[0]} px`; }
  return { ...o, rako, h1, linja, ristiin, linkit: [...linkit], ids: [...document.querySelectorAll('[id],a[name]')].map((e) => e.id || e.name).filter(Boolean), lcp: Math.round(window.__lcp || 0), korkeus: de.scrollHeight, otsikko: document.title };
};

const selain = await chromium.launch({ channel: 'chrome' });
const MUISTI = new Map(), PAIKKA = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#9ab"/></svg>';
async function muistista(r) {
  const u = r.request().url();
  if (!MUISTI.has(u)) MUISTI.set(u, (async () => { const x = await r.fetch({ timeout: 20000, maxRedirects: 3 }); return { status: x.status(), headers: x.headers(), body: await x.body() }; })());
  try { await r.fulfill(await MUISTI.get(u)); } catch { MUISTI.delete(u); await r.abort().catch(() => {}); }
}
async function nakyma(P, dom, polku, w, S) {
  const k = kieli(polku), puh = w < 700, c = await selain.newContext({ viewport: { width: w, height: puh ? 844 : w >= 1900 ? 1000 : 800 }, deviceScaleFactor: puh ? 2 : 1, isMobile: puh, hasTouch: puh, userAgent: puh ? UAM : UA, locale: LOC[k] || 'en-GB', timezoneId: 'Europe/Helsinki' });
  const v = [], puuttuu = new Set();
  await c.addInitScript(() => { try { localStorage.setItem('lv_locale_choice', 'x'); localStorage.setItem('lv_qa', '1'); } catch {} new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await c.route('**/*', (r) => { const q = r.request(), u = q.url(); let o = { hostname: '', pathname: '' }; try { o = new URL(u); } catch {}
    if (q.method() !== 'GET' || /googletagmanager|google-analytics|doubleclick|clarity\.ms|umami|facebook|hotjar|plausible|cloudflareinsights|challenges\.cloudflare|sentry/i.test(o.hostname)) return r.abort(); // vain palvelimen nimi: tuotekuva "salomon-sentry" ei ole seuranta
    if (/photo|places/i.test(o.pathname) && /\/(api|functions)\//.test(o.pathname)) return r.fulfill({ status: 200, contentType: 'image/svg+xml', body: PAIKKA }); // Googlen kuvat maksavat kiintiötä
    if ((u.startsWith(P) && o.pathname.startsWith('/api/')) || /supabase\.co$/.test(o.hostname)) return muistista(r);
    return r.continue(); });
  const p = await c.newPage(); p.on('pageerror', (e) => v.push(String(e).split('\n')[0].slice(0, 140)));
  p.on('response', (r) => { const u = r.url(); if (r.status() >= 400 && (u.startsWith(P) || /supabase\.co/.test(u)) && r.request().method() === 'GET') puuttuu.add(`${r.status()} ${u.replace(P, '').split('?')[0].slice(0, 90)}`); });
  let m = null, odottavat = 0;
  for (let y = 1; y <= 2 && !m; y++) try {
    v.length = 0; puuttuu.clear(); const r = await p.goto(P + polku, { waitUntil: 'load', timeout: 45000 }); if (r.status() >= 400) { S.viat.push(['sivu ei aukea', polku, w, `vastaa ${r.status()}`]); await c.close(); return; }
    await p.waitForSelector('h1', { timeout: 20000 }).catch(() => {}); await p.evaluate(() => document.fonts.ready); await nuku(500);
    await p.getByRole('button', { name: /^(Hylkää|Vain välttämättömät|Reject|Decline|Only necessary|Ablehnen|Nur notwendige|Avvisa|Refuser|拒否|必要)/ }).first().click({ timeout: 900 }).catch(() => {});
    await p.addStyleTag({ content: '*{content-visibility:visible!important}' }).catch(() => {});
    await p.evaluate(async () => { for (let y = 0, k = 0; y < document.documentElement.scrollHeight && k < 60; y += 700, k++) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 55)); } await new Promise((r) => setTimeout(r, 350)); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 200)); });
    const lataa = () => p.evaluate(() => [...document.querySelectorAll('[class*="animate-pulse"],[class*="skeleton"]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 120 && r.height > 80; }).length);
    let odottaa = await lataa(); for (let k = 0; k < 14 && odottaa; k++) { await nuku(500); odottaa = await lataa(); }
    m = await p.evaluate(MITTA); odottavat = odottaa;
    if (m.rako && w !== 1920 && (S.kuvia ??= 0) < 4) { S.kuvia++; mkdirSync('kuvat', { recursive: true }); const y0 = Math.max(0, m.rako[0] - 260), k = Math.min(m.rako[1] - m.rako[0] + 520, 2400); await p.screenshot({ path: `kuvat/${dom}${polku.replace(/\//g, '_')}${w}.jpg`, fullPage: true, clip: { x: 0, y: y0, width: w, height: Math.min(k, m.korkeus - y0) }, type: 'jpeg', quality: 70 }).catch(() => {}); }
  } catch (e) { if (y === 2) S.viat.push(['sivua ei saatu mitattua', polku, w, String(e).split('\n')[0].slice(0, 140)]); else await nuku(1500); }
  await c.close(); if (!m) return; S.nakymia++;
  const L = (nimi, l) => { for (const x of [...new Set(l)].slice(0, 6)) S.viat.push([nimi, polku, w, x]); };
  L('linkki sivun osioon ei vie mihinkään', m.rikkilinkki); L('tyhjä linkki', m.tyhjalinkki); L('kuva ei näy', m.kuva); L('sivu leveämpi kuin ruutu', m.yli); L('koodin jäännös näkyvissä', m.avain); L('suuri kuva sumea', m.sumea); L('sama kuva kahdesti sivulla', m.toisto); L('iso tyhjä kohta', m.tyhja); L('vanha fontti näkyvissä', m.fontti); L('sana katkeaa ilman tavuviivaa', m.katko);
  if (m.h1 !== 1) L('näkyviä pääotsikoita ei ole yksi', [`${m.h1} kpl`]); if (m.linja) L('yläpalkki ja sisältö eri linjassa', [m.linja]); L('virhe sivun koodissa', v); L('sivun tiedosto puuttuu', [...puuttuu]);
  if (m.lcp > 3500) L('pääkuva tai otsikko tulee näkyviin hitaasti', [`${(m.lcp / 1000).toFixed(1)} s`]);
  if (odottavat) L('harmaa latausruutu ei vaihdu sisällöksi', [`${odottavat} kpl`]);
  S.lcp.push(m.lcp); const o = polku.replace(/\/+$/, ''); S.ids[o] = new Set([...(S.ids[o] || []), ...m.ids]); for (const x of m.ristiin) S.ristiin.push([polku, w, ...x]); for (const h of m.linkit) if (!S.linkit.has(h)) S.linkit.set(h, polku); if (w === 1280) S.otsikot[polku] = m.otsikko;
}

// Napauttaa etusivun ja kahden alasivun osiolinkit ja katsoo, päätyykö kävijä osioon. Osio voi olla sivulla, vaikka linkki vaihtaa vain osoitteen
// (laplandstoren ketjun koe perille.mjs, 25.12.2026: vika oli viidellä elävällä sivustolla).
const OSIOLINKIT = () => [...document.querySelectorAll('a[href*="#"]')].map((a) => { const u = new URL(a.href); let osio = ''; try { osio = decodeURIComponent(u.hash.slice(1)); } catch {} return { osio, polku: u.pathname, oma: u.host === location.host, nimi: (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), href: a.getAttribute('href'), nakyy: a.getBoundingClientRect().width > 2 && a.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }) }; }).filter((x) => x.oma && x.nakyy && x.osio && !/^(top|main-content|main|content|sisalto)$|^[/!:]/.test(x.osio));
const OSION_PAIKKA = (id) => { const e = document.getElementById(id); return { top: e ? Math.round(e.getBoundingClientRect().top) : null, loppu: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY), h: innerHeight }; };
async function perille(P, sivut, S) {
  const c = await selain.newContext({ viewport: { width: 1280, height: 800 }, userAgent: UA, locale: 'en-GB', serviceWorkers: 'block' }), nahty = new Set(); let kokeita = 0;
  await c.addInitScript(() => { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (a) { if (/cookie_consent|evaste/.test(a)) return 'declined'; if (/newsletter_popup/.test(a)) return JSON.stringify({ dismissed: Date.now() }); if (/newsletter_shown|lv_app_promo_seen|lv_eco_hint_seen|lv_locale_choice/.test(a)) return '1'; return g.call(this, a); }; });
  await c.route('**/*', (r) => (/googletagmanager|google-analytics|doubleclick|clarity\.ms|umami|facebook|cloudflareinsights|go\.laplandvibes\.com\/_ev/i.test(r.request().url()) || !['GET', 'HEAD'].includes(r.request().method()) ? r.abort() : r.request().url().startsWith(P + '/api/') ? muistista(r) : r.continue()));
  const s = await c.newPage(); s.setDefaultTimeout(9000);
  const avaa = async (o) => { await s.goto('about:blank'); await s.goto(o, { waitUntil: 'load', timeout: 30000 }); await s.addStyleTag({ content: '[role=dialog],.lvk,.lvap-nudge,.lvn:not(.lvn-kiintea){display:none!important}' }); await s.waitForTimeout(1100); };
  for (const sivu of sivut) {
    const L = await avaa(P + sivu).then(() => s.evaluate(OSIOLINKIT)).catch(() => []);
    for (const l of L) {
      const avain = `${new URL(s.url()).pathname === l.polku ? 'sama' : 'toinen'} ${l.polku}#${l.osio}`; if (nahty.has(avain) || kokeita >= 14) continue; nahty.add(avain); kokeita++;
      try {
        await avaa(P + sivu); await s.evaluate((h) => { [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === h && x.getBoundingClientRect().width > 2).scrollIntoView({ block: 'center', behavior: 'instant' }); }, l.href); await s.waitForTimeout(350);
        await s.evaluate((h) => [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === h && x.getBoundingClientRect().width > 2).click(), l.href);
        let q = null, ok = 0; const a = Date.now(); while (Date.now() - a < 6000 && ok < 3) { await s.waitForTimeout(250); q = await s.evaluate(OSION_PAIKKA, l.osio).catch(() => null); ok = q && q.top !== null && q.top > -30 && (q.top < q.h * 0.5 || q.loppu < 3) ? ok + 1 : 0; }
        if (ok < 3 && q && q.top !== null) S.viat.push(['linkki jättää kävijän väärään kohtaan', sivu, 1280, `${l.nimi} -> #${l.osio}, osio jää ${q.top} px päähän`]);
      } catch { /* linkki katosi ennen napautusta, esimerkiksi vaihtuva kortti */ }
    }
  }
  await c.close(); return kokeita;
}

// Kelluva osa (sovelluskortti, vinkki, nosto) napin tai kentän päällä heti, kun sivu aukeaa. laplandflights 25.12.2026: sovelluskortti peitti
// "Hae lennot" -napin 1024–1639 px:n ikkunoissa, eikä sitä huomattu, koska vain 1280 px:n kuvat katsottiin ja kortti näytti kuuluvan sivuun.
const PEITTO = () => {
  const kelluu = (e) => { for (let x = e; x && x !== document.body && x.nodeType === 1; x = x.parentElement) if (/fixed|sticky/.test(getComputedStyle(x).position)) return x; return null; };
  const nimi = (e) => (e.innerText || e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.name || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 40), l = [];
  for (const e of document.querySelectorAll('button,input:not([type=hidden]),select,textarea,a[href]')) {
    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    if (r.width < 40 || r.height < 24 || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth || !e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }) || kelluu(e)) continue;
    if (e.tagName === 'A' && c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.backgroundImage === 'none' && c.borderTopWidth === '0px') continue; // tavallinen tekstilinkki
    const q = [0.12, 0.32, 0.5, 0.68, 0.88].map((x) => document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)).map((y) => (y && !e.contains(y) && !y.contains(e) ? kelluu(y) : null)).filter(Boolean);
    if (q.length >= 3) l.push(`"${nimi(e)}" jää alle, päällä ${nimi(q[0]) || q[0].className}`);
  }
  return [...new Set(l)].slice(0, 4);
};
async function peitot(P, sivut, S) {
  await kaikki(sivut.flatMap((s) => [[390, 844], [1024, 768], [1366, 768], [1536, 864]].map((k) => [s, ...k])), async ([sivu, w, h]) => {
    const puh = w < 700, c = await selain.newContext({ viewport: { width: w, height: h }, isMobile: puh, hasTouch: puh, userAgent: puh ? UAM : UA, locale: 'en-GB', serviceWorkers: 'block' });
    await c.addInitScript(() => { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (a) { return /cookie_consent|evaste/.test(a) ? 'declined' : /lv_locale_choice/.test(a) ? '1' : g.call(this, a); }; });
    await c.route('**/*', (r) => (/googletagmanager|google-analytics|doubleclick|clarity\.ms|umami|facebook|cloudflareinsights|go\.laplandvibes\.com\/_ev/i.test(r.request().url()) || !['GET', 'HEAD'].includes(r.request().method()) ? r.abort() : r.request().url().startsWith(P + '/api/') || /supabase\.co\//.test(r.request().url()) ? muistista(r) : r.continue()));
    const s = await c.newPage();
    try { await s.goto(P + sivu, { waitUntil: 'load', timeout: 30000 }); await s.getByRole('button', { name: /^(Hylkää|Vain välttämättömät|Reject|Decline|Only necessary|Ablehnen|Nur notwendige)/ }).first().click({ timeout: 900 }).catch(() => {}); await nuku(4500); for (const x of await s.evaluate(PEITTO)) S.viat.push(['kelluva osa peittää napin', sivu, w, x]); } catch { /* sivun oma vika näkyy muissa tarkistuksissa */ }
    await c.close();
  }, RINNAN);
}

// Palvelinkutsu haetaan kerran ajoa kohti ja annetaan sen jälkeen muistista. Ilman tätä mittaus kuluttaa lentohintojen ja Googlen kiintiöt:
// ensimmäinen ajo 25.12.2026 klo 1.16 tyhjensi laplandflightsin hinnat noin neljäksi minuutiksi.
const TULOS = {};
for (const dom of SIVUSTOT) {
  const t0 = Date.now(), S = { viat: [], nakymia: 0, lcp: [], ids: {}, ristiin: [], linkit: new Map(), otsikot: {} }; let P = OSOITE || 'https://' + dom;
  const koti = await hae(P + '/'); if ([301, 302, 307, 308].includes(koti.status)) { const l = new URL(koti.headers.get('location'), P); if (l.hostname !== new URL(P).hostname) P = l.origin; }
  let polut = await kartta(P, dom); if (!polut.length) { S.viat.push(['sivukartta puuttuu', '/sitemap.xml', 0, `etusivu vastaa ${koti.status}`]); polut = ['/']; }
  const v = valitse(polut), tyot = v.flatMap((p, i) => [[p, 390], [p, 1280], ...(i < 8 ? [[p, 1920]] : [])]);
  await kaikki(tyot, ([p, w]) => nakyma(P, dom, p, w, S), RINNAN);
  const kokeita = await perille(P, v.slice(0, 3), S).catch((e) => { console.log('osiolinkkien koe ei onnistunut', String(e).slice(0, 120)); return 0; });
  await peitot(P, v.slice(0, 3), S).catch((e) => console.log('peittokoe ei onnistunut', String(e).slice(0, 120)));
  for (const [p, w, kohde, id, teksti] of S.ristiin) if (S.ids[kohde] && !S.ids[kohde].has(id)) S.viat.push(['linkki sivun osioon ei vie mihinkään', p, w, `${teksti} -> ${kohde || '/'}#${id}`]);
  const omat = [...S.linkit].filter(([h]) => h.startsWith(P + '/') || h.startsWith('https://' + dom + '/')), sisar = [...S.linkit].filter(([h]) => VERKOSTO.test(h) && !h.startsWith('https://' + dom + '/') && !h.startsWith(P + '/')), tunnetut = new Set(polut.map((p) => p.replace(/\/+$/, '')));
  await kaikki(omat.filter(([h]) => !tunnetut.has(new URL(h).pathname.replace(/\/+$/, ''))).slice(0, 500), async ([h, p]) => { const r = await hae(h.replace('https://' + dom, P)); if (r.status >= 400 || r.status === 0) S.viat.push(['linkki vie sivulle, jota ei ole', p, 0, `${new URL(h).pathname} vastaa ${r.status}`]); }, 8);
  await kaikki(sisar.slice(0, 400), async ([h, p]) => { const r = await hae(h, { redirect: 'follow' }); if (r.status === 404 || r.status === 410 || r.status >= 500) S.viat.push(['linkki verkoston toiselle sivulle on rikki', p, 0, `${h} vastaa ${r.status}`]); }, 8);
  const l = S.lcp.sort((x, y) => x - y); TULOS[dom] = { osoite: P, sivuja: polut.length, avattu: v.length, nakymia: S.nakymia, lcp: l[Math.floor(l.length / 2)] || 0, linkkeja: S.linkit.size, osiolinkkeja: kokeita, sekuntia: Math.round((Date.now() - t0) / 1000), viat: S.viat };
  const per = {}; for (const [n] of S.viat) per[n] = (per[n] || 0) + 1; console.log(`${dom}: ${S.nakymia}/${tyot.length} näkymää, ${v.length}/${polut.length} sivua, ${TULOS[dom].sekuntia} s | ` + (Object.entries(per).map(([n, c]) => `${n} ${c}`).join(', ') || 'ei vikoja'));
  writeFileSync(ULOS, JSON.stringify(TULOS, null, 1));
}
await selain.close();
