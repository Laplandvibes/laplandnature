import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs';
execSync('npm i --no-audit --no-fund puppeteer-core@24', { stdio: 'ignore' });
const { default: puppeteer } = await import('puppeteer-core'); mkdirSync(process.argv[3] ?? 'kuvat', { recursive: true });

const BASE = process.argv[2].replace(/\/$/, '');
let fails = 0;
const osat = [];
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'OK ' : 'BAD'} ${label}${extra ? ' · ' + extra : ''}`); if (!cond) fails++; };

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--lang=fi-FI', '--no-sandbox', '--disable-dev-shm-usage'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const mockDigitraffic = () => {
  window.fetch = async (input) => {
    const url = String(input && input.url ? input.url : input);
    const base = Date.now() + 3600_000;
    if (url.includes('metadata/stations')) return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url.includes('/live-trains/station/HKI/KEM')) return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url.includes('/live-trains/station/HKI')) {
      const rows = [
        ['IC', 100, 'KUO', 1, '3', 10],
        ['IC', 101, 'ROI', 2, '7', 20],
        ['P', 102, 'KOL', 3, '11', 30],
        ['IC', 103, 'TPE', 4, '1', 40],
        ['IC', 104, 'KEM', 5, '5', 50],
        ['S', 105, 'OL', 6, '2', 60],
      ].map(([type, num, stop, track, min]) => ({
        trainCategory: 'Long-distance', trainType: type, trainNumber: num,
        timeTableRows: [
          { stationShortCode: 'HKI', type: 'DEPARTURE', scheduledTime: new Date(base + min * 60_000 + 1000 * 600).toISOString(), cancelled: false, commercialTrack: String(track) },
          { stationShortCode: stop, type: 'ARRIVAL', scheduledTime: new Date(base + (min + 90) * 60_000).toISOString(), cancelled: false },
        ],
      }));
      return new Response(JSON.stringify(rows), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } });
  };
  window.__opened = [];
  window.open = (u) => { window.__opened.push(String(u)); return null; };
};
const newPage = async (width = 1280, height = 900, touch = false, mock = true) => {
  const page = await browser.newPage();
  await page.setViewport({ width, height, hasTouch: touch, isMobile: false });
  if (mock) await page.evaluateOnNewDocument(mockDigitraffic);
  await page.evaluateOnNewDocument(() => {
    if (!window.__opened) { window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return null; }; }
  });
  return page;
};
const setInput = async (page, selector, value) => page.evaluate((sel, val) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error('no element ' + sel);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set || Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(el, val);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}, selector, value);
const tab = async (page, i) => { await page.click(`.lt-haku-valilehdet button:nth-child(${i + 1})`); await sleep(120); };

// 1, 2, 3, 4, 5
osat.push(async () => {
  const page = await newPage();
  await page.goto(`${BASE}/fi/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.lt-haku');
  await tab(page, 1);
  await setInput(page, 'select[aria-label="Matkustajat"]', '4');
  await page.evaluate(() => { window.__opened = []; });
  await page.click('.lt-haku-nappi');
  await sleep(150);
  let u = await page.evaluate(() => window.__opened.at(-1) || '');
  let q = (() => { try { return new URL(u).searchParams; } catch { return new URLSearchParams(); } })();
  ok(u.includes('go.laplandvibes.com/go/flights') && q.get('quantity') === '4' && q.get('locale') === 'fi-FI', 'vika 1: 4 matkustajaa ja fi locale linkissä', u.slice(0, 180));

  // min-arvot ja pakolliset päivät
  const attrs = await page.evaluate(() => [...document.querySelectorAll('.lt-haku input[type=date]')].map((e) => ({ a: e.getAttribute('aria-label'), min: e.min, req: e.required, v: e.value })));
  const tanaan = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  const dep = await page.$('input[type=date][aria-label="Meno"]');
  const ret = await page.$('input[type=date][aria-label="Paluu"]');
  ok(dep && ret && (await page.evaluate((el) => el.min, dep)) === tanaan, 'vika 3: menon min on tänään', JSON.stringify(attrs));
  await page.evaluate(() => { window.__opened = []; });
  await setInput(page, 'input[type=date][aria-label="Meno"]', '');
  await page.click('.lt-haku-nappi'); await sleep(100);
  let opened = await page.evaluate(() => window.__opened.length);
  ok(opened === 0, 'vika 3: tyhjä menopäivä ei lähetä hakua');
  await setInput(page, 'input[type=date][aria-label="Meno"]', '2027-01-24');
  await sleep(150);
  await setInput(page, 'input[type=date][aria-label="Paluu"]', '2027-01-14');
  await sleep(150);
  const kaannetty = await page.evaluate(() => [document.querySelector('input[aria-label="Meno"]').value, document.querySelector('input[aria-label="Paluu"]').value].join(' '));
  await page.click('.lt-haku-nappi'); await sleep(100);
  opened = await page.evaluate(() => window.__opened.length);
  ok(opened === 0 && kaannetty === '2027-01-24 2027-01-14', 'vika 3: paluu ennen menoa ei lähetä hakua', kaannetty);
  await setInput(page, 'input[type=date][aria-label="Paluu"]', '2027-01-28');
  await sleep(150);
  await setInput(page, 'input[type=date][aria-label="Meno"]', '2027-02-02');
  await sleep(150);
  let vals = await page.evaluate(() => ({ d: document.querySelector('input[aria-label="Meno"]').value, r: document.querySelector('input[aria-label="Paluu"]').value, rmin: document.querySelector('input[aria-label="Paluu"]').min }));
  ok(vals.d === '2027-02-02' && vals.r === '2027-02-02', 'vika 3: paluu seuraa menoa', JSON.stringify(vals));
  // Valinta tallentuu reitittimen tilaan siirtymänä, joten kentän arvo luetaan vasta tallennuksen jälkeen.
  await page.evaluate(() => { window.__opened = []; });
  await setInput(page, 'input[type=date][aria-label="Meno"]', '2020-01-01'); await sleep(150);
  const past = await page.evaluate(() => { const el = document.querySelector('input[aria-label="Meno"]'); return { v: el.value, valid: el.checkValidity() }; });
  await page.click('.lt-haku-nappi'); await sleep(100);
  const pastOpen = await page.evaluate(() => window.__opened.length);
  ok(past.v === '2020-01-01' && past.valid === false && pastOpen === 0, 'vika 3: mennyt päivä ei kelpaa eikä lähetä hakua', JSON.stringify({ ...past, pastOpen }));

  // hotellihaun päivät ja tarjoaja
  await tab(page, 0);
  await page.waitForSelector('.lt-haku');
  const hot = await page.evaluate(() => {
    const h = document.querySelector('.lt-haku-huomio')?.innerText || '';
    const ci = document.querySelector('input[type=date][aria-label="Saapuminen"]');
    const co = document.querySelector('input[type=date][aria-label="Lähtö"]');
    return { h, ciMin: ci?.min, coMin: co?.min, ci: ci?.value, co: co?.value };
  });
  ok(hot.h.includes('Sembo') && !hot.h.includes('Trip.com'), 'vika 5: suomi näyttää Sembon', hot.h.slice(0, 80));
  ok(hot.ciMin === tanaan && hot.coMin === hot.ci, 'vika 3: hotellin päivärajat', JSON.stringify(hot));
  await setInput(page, 'input[type=date][aria-label="Saapuminen"]', '2027-03-10');
  await sleep(100);
  const hco = await page.evaluate(() => ({ ci: document.querySelector('input[aria-label="Saapuminen"]').value, co: document.querySelector('input[aria-label="Lähtö"]').value, min: document.querySelector('input[aria-label="Lähtö"]').min }));
  ok(hco.ci === '2027-03-10' && hco.co >= '2027-03-10', 'vika 3: saapuminen siirtää lähtöä', JSON.stringify(hco));

  // vika 4: suomen pisteet
  await tab(page, 1);
  let opts = await page.evaluate(() => [...document.querySelectorAll('select')].map((s) => [...s.options].map((o) => o.textContent)));
  const allOpts = opts.flat().join(' | ');
  ok(allOpts.includes('Kittilä, Levi (KTT)') && allOpts.includes('Enontekiö (ENF)') && allOpts.includes('München (MUC)'), 'vika 4: suomen nimissä pisteet', allOpts.slice(0, 120));
  await page.close();
});
osat.push(async () => {
  const page = await newPage();
  await page.goto(`${BASE}/ja/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.lt-haku');
  const hotelH = await page.evaluate(() => document.querySelector('.lt-haku-huomio')?.innerText || '');
  ok(hotelH.includes('Trip.com'), 'vika 5: japani näyttää Trip.comin', hotelH.slice(0, 80));
  await tab(page, 1);
  const o = await page.evaluate(() => ({
    from: [...document.querySelector('select[aria-label="出発地"]').options].map((x) => x.textContent),
    to: [...document.querySelector('select[aria-label="到着地（ラップランド）"]').options].map((x) => x.textContent),
  }));
  ok(o.from.includes('ロンドン (LHR)') && o.from.includes('ミュンヘン (MUC)') && o.from.includes('ミラノ (MXP)'), 'vika 4: lähtöluettelo käännetty (ja)', o.from.join(', ').slice(0, 160));
  ok(o.to.includes('ロヴァニエミ (RVN)') && o.to.includes('キッティラ, レヴィ (KTT)') && o.to.includes('エノンテキオ (ENF)'), 'vika 4: kohdeluettelo käännetty (ja)', o.to.join(', '));
  await tab(page, 2);
  const cars = await page.evaluate(() => [...document.querySelector('select[aria-label="受取場所"]').options].map((x) => x.textContent));
  ok(cars.includes('ロヴァニエミ空港') && cars.includes('エノンテキオ空港'), 'vika 4: autoluettelo käännetty (ja)', cars.join(', '));
  await page.close();
});
osat.push(async () => {
  const page = await newPage();
  await page.goto(`${BASE}/ja/car-rental/`, { waitUntil: 'networkidle2', timeout: 60000 });
  const labels = await page.evaluate(() => [...document.querySelectorAll('#vertaa a')].map((a) => a.innerText.trim()));
  ok(labels.includes('ロヴァニエミ空港') && labels.includes('キッティラ空港') && labels.includes('キッティラ空港') && labels.length >= 6, 'vika 4: /car-rental/ kuusi nappia käännetty (ja)', labels.join(', '));
  await page.close();
});
osat.push(async () => {
  const page = await newPage();
  await page.goto(`${BASE}/fi/route/helsinki-rovaniemi/`, { waitUntil: 'networkidle2', timeout: 60000 });
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href*="go.laplandvibes.com/go/"]')].map((a) => a.href));
  const trip = links.filter((x) => /\/go\/(flights|trains)/.test(x));
  const bad = trip.filter((x) => new URL(x).searchParams.get('locale') !== 'fi-FI');
  ok(trip.length >= 4 && bad.length === 0, 'vika 2: reittisivun juna/lento/bussi-linkit suomeksi', `${trip.length} linkkiä, ${bad.length} väärällä kielellä`);
  const cars = links.filter((x) => x.includes('/go/discovercars'));
  ok(cars.length > 0 && cars.every((x) => decodeURIComponent(x).includes('/fi/finland/')), 'vika 2: autolinkit suomeksi');
  await page.close();
});
osat.push(async () => {
  const page = await newPage();
  await page.goto(`${BASE}/ja/route/helsinki-rovaniemi/`, { waitUntil: 'networkidle2', timeout: 60000 });
  const trip = await page.evaluate(() => [...document.querySelectorAll('a[href*="go.laplandvibes.com/go/"]')].map((a) => a.href).filter((x) => /\/go\/(flights|trains)/.test(x)));
  ok(trip.length > 0 && trip.every((x) => new URL(x).searchParams.get('locale') === 'ja-JP'), 'vika 2: reittisivun linkit japaniksi');
  await page.close();
});

// 6: junataulu 390/360
for (const [lang, width] of [['ja', 390], ['it', 390], ['br', 390], ['de', 360], ['en', 360], ['sv', 360]]) osat.push(async () => {
  const page = await newPage(width, 900, false, true);
  // Juuri / ohjaa selaimen kielen mukaan (fi-FI -> /fi/), joten englannin koe tarvitsee englanninkielisen selaimen.
  if (lang === 'en') await page.evaluateOnNewDocument(() => { Object.defineProperty(navigator, 'language', { get: () => 'en-US' }); Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] }); });
  await page.goto(`${BASE}/${lang === 'en' ? '' : lang + '/'}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('.lt-lahdot-taulu tbody tr', { timeout: 15000 }).catch(() => null);
  const r = await page.evaluate(() => {
    const tbl = document.querySelector('.lt-lahdot-taulu');
    if (!tbl) return null;
    const cell = tbl.querySelector('tbody tr td:nth-child(1)');
    const alt = tbl.querySelector('.lt-lahdot-raide-alle');
    const h2 = document.querySelector('.lt-lahdot')?.closest('section')?.querySelector('h2');
    const rect = (el) => el ? el.getBoundingClientRect() : null;
    const lines = h2 ? (() => { const r = document.createRange(); r.selectNodeContents(h2); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; })() : 0;
    return { overflow: document.documentElement.scrollWidth > innerWidth + 1, sw: document.documentElement.scrollWidth, iw: innerWidth,
      alt: alt ? { text: alt.innerText, display: getComputedStyle(alt).display, right: rect(alt).right } : null,
      tableRight: rect(tbl)?.right, fourth: getComputedStyle(tbl.querySelector('tbody tr td:nth-child(4)')).display, h2: h2?.innerText, lines, lang: document.documentElement.lang };
  });
  ok(!!r && !r.overflow && r.alt && r.alt.display !== 'none' && r.alt.right <= r.tableRight + 1 && r.fourth === 'none' && r.lines <= 2 && r.lang.toLowerCase().startsWith(lang === 'br' ? 'pt' : lang),
    `vika 6: junataulu ${lang} ${width}px`, JSON.stringify(r));
  await page.close();
});

// 7: mainos 360/390 ja 1280
for (const [width, cols] of [[360, 1], [390, 1], [1280, 2]]) osat.push(async () => {
  const page = await newPage(width);
  await page.goto(`${BASE}/fi/city/levi/`, { waitUntil: 'networkidle2', timeout: 60000 });
  const r = await page.evaluate(() => {
    const li = [...document.querySelectorAll('li')].find((x) => x.innerText.trim() === 'Kuljettaja kantaa laukut');
    if (!li) return null;
    const ul = li.parentElement; const ur = ul.getBoundingClientRect();
    return { cols: getComputedStyle(ul).gridTemplateColumns.split(' ').length, overflow: [...ul.children].some((c) => c.getBoundingClientRect().right > ur.right + 1), sw: document.documentElement.scrollWidth, iw: innerWidth };
  });
  ok(!!r && r.cols === cols && !r.overflow && !(r.sw > r.iw + 1), `vika 7: Arctic House -mainoksen trust-lista ${width}px (${cols} palstaa)`, JSON.stringify(r));
  await page.close();
});

// 8: avatut listat (kaupungit, pikalennot, pikaautot) muistavat avauksen paluussa. Linkki avataan oikealla napautuksella.
for (const [nimi, lista, rivi, kiinni, auki] of [['kaupungit', '.lt-paikkakunnat', 'li', 6, 12], ['pikalennot', '.lt-pikahaku--lennot .lt-pikalista', 'a', 3, 6], ['pikaautot', '.lt-pikahaku--autot .lt-pikalista', 'a', 3, 6]]) osat.push(async () => {
  const page = await newPage(390, 900, true);
  await page.goto(`${BASE}/fi/`, { waitUntil: 'networkidle2', timeout: 30000 });
  const montako = () => page.evaluate((l, r) => [...document.querySelectorAll(`${l} ${r}`)].filter((x) => x.getBoundingClientRect().height > 0).length, lista, rivi);
  const nappi = `${lista} + .lt-nayta-kaikki`;
  const before = await montako();
  await page.click(nappi); await sleep(200);
  const open = await montako();
  await page.click('.lt-paikkakunnat a[href*="kuopio"], .lt-paikkakunnat a'); // sivun sisäinen linkki
  await page.waitForFunction(() => location.pathname.includes('/city/'), { timeout: 15000 });
  await sleep(300); await page.goBack();
  await page.waitForSelector(lista, { timeout: 15000 }); await sleep(300);
  const back = await montako(); const btn = !!(await page.$(nappi));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  const uudelleen = await montako();
  ok(before === kiinni && open === auki && back === auki && uudelleen === auki && !btn, `vika 8: ${nimi} muistaa avauksen paluussa ja latauksessa`, JSON.stringify({ before, open, back, uudelleen, btn }));
  await page.close();
});

// 9: valikko klikkauksella, Esc ja uloskäynti + kosketus 1400
osat.push(async () => {
  const page = await newPage(1440, 900, false);
  await page.goto(`${BASE}/fi/`, { waitUntil: 'networkidle2', timeout: 60000 });
  const btn = 'nav button[aria-haspopup="true"]';
  const state = () => page.evaluate(() => {
    const b = document.querySelector('nav button[aria-haspopup="true"]');
    const sub = b?.parentElement?.querySelector('a');
    return { exp: b?.getAttribute('aria-expanded'), sub: sub ? getComputedStyle(sub.parentElement.parentElement).display : null, open: !!sub };
  });
  await page.hover(btn); await sleep(300);
  let s = await state();
  ok(s.exp === 'false' && !s.open, 'vika 9: pelkkä osoitin ei avaa valikkoa', JSON.stringify(s));
  await page.click(btn); await sleep(100);
  s = await state();
  ok(s.exp === 'true' && s.open, 'vika 9: klikkaus avaa valikon', JSON.stringify(s));
  await page.keyboard.press('Escape'); await sleep(100);
  s = await state();
  ok(s.exp === 'false' && !s.open, 'vika 9: Esc sulkee valikon', JSON.stringify(s));
  await page.click(btn); await sleep(100);
  await page.click('main h1'); await sleep(100);
  s = await state();
  ok(s.exp === 'false', 'vika 9: ulkopuolinen klikkaus sulkee valikon', JSON.stringify(s));
  await page.close();
});
osat.push(async () => {
  const page = await newPage(1400, 900, true);
  await page.goto(`${BASE}/fi/`, { waitUntil: 'networkidle2', timeout: 60000 });
  const box = await page.evaluate(() => { const b = document.querySelector('nav button[aria-haspopup="true"]'); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.touchscreen.tap(box.x, box.y); await sleep(200);
  const s = await page.evaluate(() => { const b = document.querySelector('nav button[aria-haspopup="true"]'); return { exp: b?.getAttribute('aria-expanded'), open: !!b?.parentElement?.querySelector('a') }; });
  ok(s.exp === 'true' && s.open, 'vika 9: ensimmäinen napautus avaa valikon kosketusnäytöllä 1400 px', JSON.stringify(s));
  await page.close();
});

let seuraava = 0;
await Promise.all([1, 2, 3].map(async () => {
  while (seuraava < osat.length) {
    const i = seuraava++;
    try { await osat[i](); } catch (e) { ok(false, `osa ${i} keskeytyi`, String(e.message).split('\n')[0]); }
  }
}));
await browser.close();
console.log(fails ? `\n${fails} KOHTAA KAATUI` : '\nKAIKKI TESTIT LÄPI');
process.exit(fails ? 1 : 0);
