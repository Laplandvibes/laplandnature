// node kuvaa.mjs <perusosoite> <ulos>   Lukee sivut.json: [{nimi, osoite, leveydet, evasteet?, eka?}]. Koko sivun kuvat ja mittaukset.
import { chromium } from 'playwright-core'; import fs from 'node:fs'
const [base, out] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync('sivut.json', 'utf8')); fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome' }); const tyot = S.flatMap((s) => s.leveydet.map((w) => ({ ...s, w }))); const vika = []
const KORK = { 390: 844, 768: 1024, 1280: 800, 1920: 1080, 2560: 1270 }
const KIELI = { fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES', pt: 'pt-BR', zh: 'zh-CN', ko: 'ko-KR', kr: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE' }
async function yksi(t) {
  const m = t.w < 700; const ctx = await b.newContext({ viewport: { width: t.w, height: KORK[t.w] || 900 }, isMobile: m, hasTouch: m, locale: KIELI[t.osoite.split('/')[1]] || 'en-GB', reducedMotion: 'reduce', deviceScaleFactor: 1 })
  if (t.hyvaksy) { // retkilista evästeet hyväksyttynä: aikajana ja kuva
    await ctx.addInitScript(() => { try { localStorage.setItem('laplandskiresorts_cookie_consent', 'accepted'); localStorage.setItem('lv_nl_popup_dismissed', String(Date.now())) } catch {} })
    const p = await ctx.newPage(); await p.goto(base + t.osoite, { waitUntil: 'commit' }); await p.waitForSelector('[data-lv-sales-surface="gyg-activities"]', { timeout: 20000 }); await p.locator('[data-lv-sales-surface="gyg-activities"]').scrollIntoViewIfNeeded()
    const jana = await p.evaluate(async () => { const s = document.querySelector('[data-lv-sales-surface="gyg-activities"]'), o = [], t0 = performance.now(); let ed = ''; while (performance.now() - t0 < 9000) { const w = s.querySelector('[data-gyg-widget]'), f = w.querySelector('iframe'); const x = `lista ${s.querySelectorAll('li').length}, porokuva ${!!s.querySelector('picture img')}, kehys ${f ? f.offsetHeight : '-'}, nakyvissa ${getComputedStyle(w).visibility}, osio ${s.offsetHeight}`; if (x !== ed) { o.push(Math.round(performance.now() - t0) + ' ms ' + x); ed = x } await new Promise((r) => setTimeout(r, 50)) } return o })
    await p.waitForTimeout(2500); await p.locator('[data-lv-sales-surface="gyg-activities"]').screenshot({ path: `${out}/${t.nimi}_${t.w}.jpg`, type: 'jpeg', quality: 82 }); await p.evaluate(() => { const w = document.querySelector('[data-gyg-widget]').getBoundingClientRect(); scrollBy(0, w.bottom - innerHeight + 120) }); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/${t.nimi}-loppu_${t.w}.jpg`, type: 'jpeg', quality: 82 }); console.log(JSON.stringify({ n: t.nimi, w: t.w, jana })); await ctx.close(); return
  }
  if (t.klikkaa) { // linkki osioon: mihin kohtaan lukija päätyy
    await ctx.addInitScript(() => { try { localStorage.setItem('laplandskiresorts_cookie_consent', 'declined'); localStorage.setItem('lv_nl_popup_dismissed', String(Date.now())) } catch {} })
    const p = await ctx.newPage(); await p.goto(base + t.osoite, { waitUntil: 'load' }); await p.waitForTimeout(1500); if (m) { await p.getByRole('button', { name: /valikko|menu/i }).first().click(); await p.waitForTimeout(700) }
    await p.getByRole('link', { name: t.klikkaa }).locator('visible=true').first().click(); await p.waitForTimeout(4000)
    const r = await p.evaluate(() => ({ url: location.pathname + location.hash, osionYla: Math.round(document.getElementById('comparison')?.getBoundingClientRect().top ?? -9999), otsikkoYla: Math.round(document.querySelector('#comparison h2')?.getBoundingClientRect().top ?? -9999), ylapalkki: Math.round(document.querySelector('header').getBoundingClientRect().bottom) })); await p.screenshot({ path: `${out}/${t.nimi}_${t.w}.jpg`, type: 'jpeg', quality: 82 }); console.log(JSON.stringify({ n: t.nimi, w: t.w, jana: [], ...r })); if (r.otsikkoYla < r.ylapalkki || r.otsikkoYla > 320) vika.push(`${t.nimi} ${t.w}`); await ctx.close(); return
  }
  if (!t.evasteet) await ctx.addInitScript(() => { try { for (const k of ['laplandskiresorts_cookie_consent', 'lv_cookie_consent', 'cookie_consent']) localStorage.setItem(k, 'declined'); localStorage.setItem('lv_nl_popup_dismissed', String(Date.now())) } catch {} })
  const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(String(e).slice(0, 140)))
  await p.goto(base + t.osoite, { waitUntil: 'load', timeout: 45000 }); await p.waitForSelector('h1', { timeout: 20000 }); if (t.css) await p.addStyleTag({ content: t.css }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200)
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)) } const kesken = () => [...document.images].filter((i) => i.getClientRects().length && !(i.complete && i.naturalWidth) && i.currentSrc !== '').length; for (let k = 0; k < 40 && kesken(); k++) { document.images.length && [...document.images].forEach((i) => { if (i.getClientRects().length) i.loading = 'eager' }); await new Promise((r) => setTimeout(r, 250)) } await Promise.all([...document.images].filter((i) => i.complete && i.naturalWidth).map((i) => i.decode().catch(() => {}))); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 500)) })
  const r = await p.evaluate((evasteet) => {
    const de = document.documentElement, W = de.clientWidth
    if (!evasteet) [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed' && !e.closest('header') && !e.matches('header')).forEach((e) => e.style.setProperty('display', 'none', 'important'))
    const rikki = [...document.images].filter((i) => i.getClientRects().length && i.complete && !i.naturalWidth).map((i) => i.src)
    const pienet = W < 700 ? [...document.querySelectorAll('main a, main button, header a, header button')].filter((e) => { const j = getComputedStyle(e, '::after'); if (j.content !== 'none' && j.position === 'absolute' && parseFloat(j.top) < 0) return false; const q = e.getBoundingClientRect(); return q.width && q.height < 24 && getComputedStyle(e).display !== 'inline' }).length : 0
    const kentat = [...document.querySelectorAll('input:not([type=checkbox]):not([type=hidden]),select,textarea')].filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 16).length
    // Leikkautuva teksti: teksti jatkuu kortin tai paneelin reunan yli. Peittyvä teksti: kuva tai muu osa on otsikon tai napin päällä.
    const pala = (e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40)
    const leikkaus = [], peitto = [], irti = []
    for (const e of document.querySelectorAll('main h1,main h2,main h3,main h4,main p,main dt,main dd,main li,main a,main button,main span,main td,main th')) {
      if (!e.getClientRects().length || !pala(e)) continue
      if (e.closest('.sr-only')) continue
      const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); if (!q.width) continue
      // Jokainen ylempi kortti ja jokainen reunasta leikkaava laatikko tarkistetaan, ei vain lähin (lukuruutu mahtui itse, mutta valui kortin yli).
      for (let v = e.parentElement; v && v.tagName !== 'MAIN' && v !== document.body; v = v.parentElement) { const s = getComputedStyle(v); if (s.overflowX === 'auto' || s.overflowX === 'scroll') break; if (!(s.overflowX === 'hidden' || s.overflowX === 'clip' || v.matches('.ev-kortti,.sk-paneeli,article') || (parseFloat(s.borderLeftWidth) > 0 && parseFloat(s.borderRightWidth) > 0 && parseFloat(s.borderTopLeftRadius) > 0))) continue; const k = v.getBoundingClientRect(); if (k.width > 40 && (q.right > k.right + 1.5 || q.left < k.left - 1.5)) { leikkaus.push(pala(e)); break } }
    }
    for (const e of document.querySelectorAll('main h1,main h2,main h3,main .ev-nappi,main .ev-linkki')) {
      if (!e.getClientRects().length || !pala(e) || e.closest('.sr-only')) continue
      e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects()[0]; if (!q || q.width < 4) continue
      for (const [x, y] of [[q.left + 3, q.top + q.height / 2], [q.left + q.width / 2, q.top + q.height / 2]]) { const o = document.elementFromPoint(x, y); if (o && !e.contains(o) && !o.contains(e) && !o.closest('header')) { const os = getComputedStyle(o); if (o.tagName === 'IMG' || (os.backgroundColor !== 'rgba(0, 0, 0, 0)')) { peitto.push(pala(e)); break } } }
    }
    // Kaksi tekstiä päällekkäin: jokaisen tekstinpätkän laatikko (leikattuna piilottavien laatikoiden rajoihin) verrataan muihin samalla korkeudella.
    scrollTo(0, 0); const R = [], paalla = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n; (n = tw.nextNode());) { if (!n.data.trim()) continue; const e = n.parentElement; if (!e || e.closest('script,style,noscript,.sr-only,[aria-hidden=true],svg,header') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const a = document.createRange(); a.selectNodeContents(n); for (const q of a.getClientRects()) { let x1 = q.left, x2 = q.right, y1 = q.top, y2 = q.bottom; for (let v = e; v && v !== document.body; v = v.parentElement) { const c = getComputedStyle(v); if (c.position === 'fixed') { x2 = x1; break } if (c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.clipPath !== 'none' || c.clip !== 'auto') { const k = v.getBoundingClientRect(); x1 = Math.max(x1, k.left); x2 = Math.min(x2, k.right); y1 = Math.max(y1, k.top); y2 = Math.min(y2, k.bottom) } } if (x2 - x1 > 3 && y2 - y1 > 6) R.push({ x1, x2, y1, y2, e, n, t: n.data.trim().slice(0, 24) }) } }
    // Sana katkeaa kahdelle riville ilman tavuviivaa (nimi liian kapeassa tilassa).
    const katko = []; const tk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT)
    for (let n; (n = tk.nextNode());) { const e = n.parentElement; if (!e || e.closest('.sr-only,script,style') || !e.checkVisibility()) continue; for (const o of n.data.matchAll(/[\p{Script=Latin}]{5,}/gu)) { const q = document.createRange(); q.setStart(n, o.index); q.setEnd(n, o.index + o[0].length); const y = [...q.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top)); if (n.data[o.index - 1] === '\u00AD' || n.data[o.index + o[0].length] === '\u00AD') continue; if (y.length > 1 && Math.max(...y) - Math.min(...y) > 8) katko.push(o[0]) } }
    R.sort((a, b) => a.y1 - b.y1); for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length && R[j].y1 < R[i].y2; j++) { const a = R[i], c = R[j]; const dx = Math.min(a.x2, c.x2) - Math.max(a.x1, c.x1), dy = Math.min(a.y2, c.y2) - Math.max(a.y1, c.y1); if (a.n !== c.n && dx > 2 && dy > .45 * Math.min(a.y2 - a.y1, c.y2 - c.y1)) paalla.push(a.t + ' <> ' + c.t) }
    scrollTo(0, 0)
    for (const e of document.querySelectorAll('main a')) { const n = e.previousSibling; if (n && n.nodeType === 3 && /[^\s(\u201c"\u2019'\u3000-\u9fff\uac00-\ud7af]$/.test(n.data) && getComputedStyle(e).display.startsWith('inline')) irti.push(n.data.slice(-12) + '|' + pala(e)) }
    return { katko: [...new Set(katko)].slice(0, 8), paalla: [...new Set(paalla)].slice(0, 6), leikkaus: [...new Set(leikkaus)].slice(0, 6), peitto: [...new Set(peitto)].slice(0, 6), irti: [...new Set(irti)].slice(0, 6), leveys: de.scrollWidth - W, h: de.scrollHeight, h1: document.querySelector('h1').innerText.replace(/\s+/g, ' ').slice(0, 60), rikki, pienet, kentat }
  }, t.evasteet)
  await p.screenshot({ path: `${out}/${t.nimi}_${t.w}.jpg`, type: 'jpeg', quality: 82, fullPage: !t.eka })
  console.log(JSON.stringify({ n: t.nimi, w: t.w, ...r, err })); if (r.leveys > 1 || r.rikki.length || err.length || r.kentat || r.leikkaus.length || r.paalla.length || r.katko.length || r.peitto.length || r.irti.length) vika.push(`${t.nimi} ${t.w}`); await ctx.close()
}
let i = 0; await Promise.all(Array.from({ length: Number(process.env.RINNAN || 4) }, async () => { while (i < tyot.length) { const t = tyot[i++]; try { await yksi(t) } catch (e) { console.log('VIRHE', t.nimi, t.w, String(e).slice(0, 160)); vika.push(t.nimi + ' virhe') } } }))
await b.close(); console.log('VIKOJA', vika.length, vika.join(' | '))
