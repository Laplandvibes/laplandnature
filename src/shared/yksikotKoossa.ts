/**
 * Kesto, kellonaika, päiväväli, hinta ja luku yksikköineen pysyvät yhdellä rivillä koko sivustolla
 * (1.1.2027: taulukossa luki "2 h" ja alla "44 min").
 *
 * Mitattu 1.1.2027: 964 sivua 1 534:stä katkaisi jonkin näistä 360, 390, 430 tai 1280 px:llä. Arvot tulevat jutuista,
 * käännöksistä, 232 paikkakuntatiedostosta ja lasketuista luvuista, joten sidonta tehdään sivulle piirrettyyn tekstiin.
 * Väli vaihtuu sitovaksi (U+00A0), ja viivan perään tai luvun ja kiinan, japanin tai korean yksikön väliin tulee
 * näkymätön sidos (U+2060). Muutos tehdään ennen kuin selain piirtää, joten mikään ei hypähdä.
 * Puhelinnumerot, koodi ja lomakekentät jäävät ennalleen.
 */
const YKSIKKO = [
  'km/h', 'm/s', 'km', 'cm', 'mm', 'kg', '°\\s?C', '℃', '°', '%', '€', 'EUR', 'euroa?', 'euros?', 'USD', 'h', 'min\\.?', 'm', 'tim\\.?', 'Std\\.?', 'Uhr', 'uur', 'uren',
  'tuntia?', 'minuuttia?', 'hours?', 'minutes?', 'Stunden?', 'Minuten?', 'heures?', 'ore', 'ora', 'minuti', 'horas?', 'minutos?', 'timmar', 'timme', 'minuter', 'minuten',
  'päivää', 'päivä', 'yötä', 'viikkoa?', 'kuukautta', 'vuotta', 'henkilöä', 'hlö', 'days?', 'nights?', 'weeks?', 'months?', 'years?', 'people',
  'Tagen?', 'Nächten?', 'Wochen', 'Monaten?', 'Jahren?', 'Personen', 'jours?', 'nuits?', 'semaines?', 'mois', 'ans', 'personnes',
  'giorni', 'notti', 'notte', 'settimane', 'mesi', 'anni', 'persone', 'días?', 'noches?', 'semanas?', 'meses', 'años', 'personas',
  'dagen', 'nachten', 'weken', 'maanden', 'jaar', 'personen', 'dagar', 'nätter', 'veckor', 'månader', 'år', 'dias?', 'noites?', 'anos', 'pessoas',
  'Min\\.?', 'u', 'v', 'vrk', 'kk', 's', 'sek\\.?', 'kt', 'm²', 'km²', 'kWh', 'lux', 'kr', 'NOK', 'SEK', 'Euro', 'tunnin', 'minuutin', 'päivän', 'yön', 'viikon', 'vuoden', 'metriä', 'metrin', 'kilometriä', 'kilometrin', 'astetta', 'prosenttia', 'henkeä', 'kilomet(?:er|re|res|ers)', 'met(?:er|re|res|ers)', 'Kilometern?', 'Metern?', 'kilomètres?', 'mètres?', 'kilómetros?', 'quilômetros?', 'metros?', 'chilometri', 'metri', 'Grad', 'graden', 'grados', 'graus', 'gradi', 'grader', 'degrés', 'degrees', 'percent', 'procent', 'Prozent', 'Woche', 'Nacht', 'Tag', 'Monat', 'Jahr', 'personer', 'dygn', 'vecka', 'dag', 'giorno', 'settimana', 'mese', 'anno',
].join('|');
const CJK = '(?:時間|時|分|日間|日|泊|週間|か月|ヶ月|年|人|歳|度|ユーロ|小时|分钟|天|晚|周|个月|欧元|公里|岁|시간|시|분|일|박|주|개월|년|명|세|도|유로|월|月)';
const LUKU = '[−-]?\\d(?:[\\d.,:]|[ \\u00a0\\u202f](?=\\d{3}(?!\\d)))*';
const VALI = '\\s?[–−〜～-]\\u2060?\\s?';
const YK = `(?:\\s?(?:${YKSIKKO})(?![\\p{Script=Latin}\\d])|[\\s\\u2060]?${CJK})`;
const ALKU = '(?<![\\p{Script=Latin}\\d.,])';
// Hinta ja mitä kohti se on ("142 € pro Person", "95 €/hlö") sekä päivä ja kuukausi ("28. joulukuuta", "28 de diciembre", "December 28").
const KOHTI = '(?:\\s?/\\s?|\\s(?:pro|per|par|por|a)\\s|\\s(?=henkilöltä|hengeltä|yöltä|päivältä))(?:[Pp]erson|personne|persona|persoon|pessoa|henkilö(?:ltä)?|hengeltä|hlö|Nacht|nacht|night|nuit|noche|notte|noite|natt|yö(?:ltä)?|Tag|day|jour|día|giorno|dag|dia|päivä(?:ltä)?|vrk|Stunde|hour|heure|hora|ora|uur|timme|tunti|h|Woche|week|semaine|semana|settimana|vecka|viikko|Monat|month|mois|mes|mese|mês|maand|månad|kuukausi|kk|adult|child)(?![\\p{Script=Latin}])';
const RAHA = '(?:€|EUR|euroa?|euros?|Euro|kr)';
const KUU = '(?:(?:tammi|helmi|maalis|huhti|touko|kesä|heinä|elo|syys|loka|marras|joulu)kuu\\p{L}*|[Jj]anuar[iy]?|[Ff]ebruar[iy]?|[Mm]ärz|[Mm]arch|[Mm]ars|[Mm]aart|[Aa]pril|[Mm]a[iyj]|[Mm]ei|[Jj]un[ie]|[Jj]ul[iy]|[Aa]ugust(?:i|us)?|[Ss]eptember|[Oo][ck]tober|[Nn]ovember|[Dd]e[cz]ember|janvier|février|avril|juin|juillet|août|septembre|octobre|novembre|décembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|gennaio|febbraio|aprile|maggio|giugno|luglio|settembre|ottobre|dicembre|janeiro|fevereiro|março|maio|junho|julho|setembro|outubro|novembro|dezembro)';
const KUVIO = [
  `${ALKU}(?:[€$£]\\s?${LUKU}(?:${VALI}[€$£]?\\s?${LUKU})?|${LUKU}(?:${VALI}${LUKU})?\\s?${RAHA})${KOHTI}`, // 142 € pro Person, €95/night
  `${ALKU}\\d{1,2}(?:\\.|er|º)?(?:${VALI}\\d{1,2}\\.?)?\\s(?:de\\s)?${KUU}(?![\\p{Script=Latin}])`, // 28. joulukuuta, 28 de diciembre
  `(?<![\\p{Script=Latin}])${KUU}\\s\\d{1,2}(?:${VALI}\\d{1,2})?(?!\\d)`, // December 28
  `${ALKU}(?:[€$£]\\s?)?${LUKU}(?:${VALI}(?:[€$£]\\s?)?${LUKU})?${YK}(?:[\\s\\u2060]?\\d{1,2}(?:${VALI}\\d{1,2})?(?:${YK}|(?![\\d.,:\\p{Script=Latin}]))){0,2}`, // 2 h 44 min, 480–1 350 €, 36 päivää
  `${ALKU}[€$£]\\s?${LUKU}(?:${VALI}[€$£]?\\s?${LUKU})?`, // €480–1,350
  `(?<![\\p{Script=Latin}])(?:klo|kl\\.?)\\s?${LUKU}(?:${VALI}${LUKU})?`, // klo 17–18.30
  `\\d{1,2}\\u2060?[月월][\\s\\u2060]?\\d{1,2}\\u2060?[日일]`, // 1月31日
  `${ALKU}\\d{1,4}-\\u2060?\\p{Script=Latin}{1,14}(?!\\p{Script=Latin})`, // 7-vuotiaat, 4-jährige
  `${ALKU}${LUKU}${VALI}${LUKU}`, // 9.10 − 14.53, 4.12.–8.1.2027
].join('|');

// Tavallinen väli, viivan perä sekä luvun ja kiinan, japanin tai korean merkkien saumat (myös yksikön sisällä: 小|时).
const MERKKI = '\\u3040-\\u9fff\\uac00-\\ud7af';
const SAUMA_KUVIO = `[ \\t\\r\\n]+(?!$)|(?<=[–〜～-])(?=[\\d\\p{L}€$£−\\u00a0])|(?<=€/)(?=\\p{L})|(?<=\\d)(?=[〜～])|(?<=[\\d${MERKKI}])(?=[${MERKKI}])|(?<=[${MERKKI}])(?=\\d)`;

// Vanha Safari (ennen 16.4) ei tunne lookbehindiä: silloin sidonta jää pois eikä sivu kaadu.
let RE: RegExp | null = null;
let SAUMA = /(?!)/g;
try { RE = new RegExp(KUVIO, 'gu'); SAUMA = new RegExp(SAUMA_KUVIO, 'gu'); } catch { RE = null; }

/** Kohdat, jotka vaihdetaan: [alku, loppu, tilalle]. */
export function sidokset(teksti: string, otsikkosolu = false): [number, number, string][] {
  const ulos: [number, number, string][] = [];
  if (!RE || !/\d/.test(teksti)) return ulos;
  // Lähteessä on paikoin jo sidoksia (公\u2060里): haku tehdään ilman niitä ja kohdat palautetaan alkuperäiseen tekstiin.
  let puhdas = '';
  const paikat: number[] = [];
  for (let i = 0; i < teksti.length; i++) if (teksti[i] !== '\u2060') { puhdas += teksti[i]; paikat.push(i); }
  for (const m of puhdas.matchAll(RE)) {
    for (const v of m[0].matchAll(SAUMA)) {
      const i = paikat[m.index + v.index];
      if (!v[0] && teksti[i - 1] === '\u2060') continue;
      // Selain saa katkaista viivan perästä myös sitovan välin kohdalta, joten viivan jälkeen tarvitaan molemmat.
      ulos.push([i, i + v[0].length, v[0] ? (/[–〜～-]$/.test(m[0].slice(0, v.index)) ? (teksti[i - 1] === '\u2060' ? '\u00a0' : '\u2060\u00a0') : '\u00a0') : '\u2060']);
    }
  }
  // Taulukon otsikkosolussa myös luku ja sana yhdessä: "2 aikuista", "2 lasta".
  if (otsikkosolu) for (const m of teksti.matchAll(/(?<![\p{L}\d])\d{1,3}\.?( )(?=\p{L}{1,14}(?!\p{L}))/gu)) {
    const i = m.index + m[0].length - 1;
    if (!ulos.some(([a]) => a === i)) ulos.push([i, i + 1, '\u00a0']);
  }
  return ulos.sort((x, y) => x[0] - y[0]);
}

export const sidoYksikot = (teksti: string): string =>
  sidokset(teksti).reduceRight((t, [a, b, u]) => t.slice(0, a) + u + t.slice(b), teksti);

const EI = 'script,style,noscript,template,svg,pre,code,textarea,select,[contenteditable="true"],a[href^="tel:"]';
const RIVILLA = new Set(['A', 'ABBR', 'B', 'DATA', 'EM', 'I', 'MARK', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME']);
const lohko = (e: Element): Element => { let k = e; while (RIVILLA.has(k.tagName) && k.parentElement) k = k.parentElement; return k; };

/** Sitoo yhden lohkon tekstin. Luku ja yksikkö voivat olla eri solmuissa (<strong>36</strong> päivää). */
function sidoLohko(juuri: Element) {
  if (juuri.closest(EI)) return;
  let jono: Text[] = [];
  const aja = () => {
    const teksti = jono.map((s) => s.data).join('');
    const muutokset = sidokset(teksti, juuri.tagName === 'TH');
    for (let k = jono.length - 1, loppu = teksti.length; k >= 0 && muutokset.length; k--) {
      const alku = loppu - jono[k].data.length;
      let t = jono[k].data;
      while (muutokset.length && muutokset[muutokset.length - 1][0] >= alku) {
        const [a, b, u] = muutokset.pop()!;
        // Japanin ja kiinan rivityskohta (<wbr>, shared/cjk) keskellä arvoa: 6か|月.
        const edellinen = jono[k].previousSibling;
        if (a === alku && edellinen?.nodeName === 'WBR') (edellinen as HTMLElement).style.display = 'none';
        t = t.slice(0, a - alku) + u + t.slice(Math.min(b, loppu) - alku);
      }
      if (t !== jono[k].data) jono[k].data = t;
      loppu = alku;
    }
    jono = [];
  };
  // Vain lohkon oma teksti: sisempiin lohkoihin ei mennä, koska ne käsitellään omalla vuorollaan.
  const keraa = (e: Element) => {
    for (let n = e.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === Node.TEXT_NODE) jono.push(n as Text);
      else if (n.nodeType !== Node.ELEMENT_NODE || !n.firstChild) continue;
      else if (RIVILLA.has((n as Element).tagName) && !(n as Element).matches(EI)) keraa(n as Element);
      else if (n.textContent) aja();
    }
  };
  keraa(juuri);
  aja();
}

export function pidaYksikotKoossa(juuri: HTMLElement = document.body) {
  if (!RE || typeof MutationObserver === 'undefined') return;
  const kasittele = (solmut: Iterable<Node>) => {
    const lohkot = new Set<Element>();
    // Jokaisessa sidoksessa on numero, joten numerottomia lohkoja ei käydä läpi (mitattu 1.1.2027 hitaalla puhelimella).
    const lisaa = (e: Element | null) => { if (!e) return; const l = lohko(e); if (!lohkot.has(l) && /\d/.test(l.textContent ?? '')) lohkot.add(l); };
    for (const s of solmut) {
      if (!s.isConnected) continue;
      if (s.nodeType === Node.TEXT_NODE) lisaa(s.parentElement);
      else if (s.nodeType === Node.ELEMENT_NODE) {
        if (RIVILLA.has((s as Element).tagName)) lisaa(s as Element); // lisätty "€" voi kuulua viereiseen numeroon
        const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) if (/\d/.test((w.currentNode as Text).data) && w.currentNode.parentElement) lohkot.add(lohko(w.currentNode.parentElement));
      }
    }
    lohkot.forEach(sidoLohko);
  };
  const vahti = new MutationObserver((muutokset) => {
    const solmut = new Set<Node>();
    for (const m of muutokset) { if (m.type === 'characterData') solmut.add(m.target); else m.addedNodes.forEach((s) => solmut.add(s)); }
    kasittele(solmut);
    vahti.takeRecords(); // omat muutokset eivät käynnistä uutta kierrosta
  });
  kasittele([juuri]);
  vahti.observe(juuri, { childList: true, subtree: true, characterData: true });
}
