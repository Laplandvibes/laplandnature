import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Evasteasetukset, Lupa, Valinta } from '../asetukset';
import { MERKKI, evasteet, lupaHtml } from '../evasteetPlugin';

/**
 * Evästelupa samassa muodossa kuin se on sivulla: evasteetPlugin.ts kirjoittaa skriptin index.html:ään, ja tässä se ajetaan
 * tekaistussa selaimessa. Testi kuuluu yhteiseen osaan, joten se ei tunne mitään yksittäisestä sivustosta.
 */
const SIVUSTO: Evasteasetukset = {
  avain: 'koe_cookie_consent', ryhmat: [{ tunnus: 'analytics' }, { tunnus: 'marketing' }], kaytanto: '/cookie-policy', domain: 'koe.com',
  palvelut: { googleAnalytics: 'G-KOE', clarity: 'claritykoe', metaPikseli: '123', getYourGuide: 'GYGKOE' },
};
const GA = 'https://www.googletagmanager.com/gtag/js?id=G-KOE', CLARITY = 'https://www.clarity.ms/tag/claritykoe';
const META = 'https://connect.facebook.net/en_US/fbevents.js', GYG = 'https://widget.getyourguide.com/dist/pa.umd.production.min.js';

function muisti(estetty = false) {
  const m = new Map<string, string>();
  const vai = <T>(f: () => T): T => { if (estetty) throw new Error('estetty'); return f(); };
  return { m, getItem: (k: string) => vai(() => m.get(k) ?? null), setItem: (k: string, v: string) => vai(() => { m.set(k, String(v)); }), removeItem: (k: string) => vai(() => { m.delete(k); }) };
}

interface Selain { ladatut: string[]; lupa: Lupa; ikkuna: Record<string, unknown> & { dataLayer?: IArguments[] }; evasteet: Set<string>; paikallinen: ReturnType<typeof muisti>; istunto: ReturnType<typeof muisti>; lataus: ReturnType<typeof vi.fn>; tapahtumat: string[]; kuuntelijat: Record<string, (e: unknown) => void> }

function avaaSivu(o: { arvo?: string; asetukset?: Evasteasetukset; host?: string; haku?: string; automaatio?: boolean; estetty?: boolean; evasteet?: string[]; edellinen?: Selain } = {}): Selain {
  const ladatut: string[] = [], tapahtumat: string[] = [], kuuntelijat: Record<string, (e: unknown) => void> = {};
  const paikallinen = o.edellinen?.paikallinen ?? muisti(o.estetty), istunto = o.edellinen?.istunto ?? muisti(o.estetty), keksit = new Set([...(o.edellinen?.evasteet ?? []), ...(o.evasteet ?? [])]);
  if (o.arvo) paikallinen.m.set('koe_cookie_consent', o.arvo);
  const lataus = vi.fn();
  const ikkuna: Selain['ikkuna'] = { addEventListener: (n: string, f: (e: unknown) => void) => { kuuntelijat[n] = f; }, dispatchEvent: (e: { type: string }) => { tapahtumat.push(e.type); return true; } };
  vi.stubGlobal('window', ikkuna);
  vi.stubGlobal('localStorage', paikallinen);
  vi.stubGlobal('sessionStorage', istunto);
  vi.stubGlobal('navigator', { webdriver: !!o.automaatio });
  vi.stubGlobal('location', { hostname: o.host ?? 'koe.com', search: o.haku ?? '', reload: lataus });
  vi.stubGlobal('Event', class { type: string; constructor(t: string) { this.type = t; } });
  vi.stubGlobal('document', {
    createElement: () => ({ setAttribute() { /* data-gyg-partner-id */ } }),
    head: { appendChild: (s: { src: string; async: boolean }) => { expect(s.async, 'skripti ei saa pysäyttää sivua').toBe(true); ladatut.push(s.src); } },
    get cookie() { return [...keksit].map((k) => `${k}=1`).join('; '); },
    set cookie(v: string) { const n = v.split('=')[0]; if (/1970/.test(v)) keksit.delete(n); else keksit.add(n); },
  });
  const html = lupaHtml(o.asetukset ?? SIVUSTO), koodi = html.replace(/^<script>/, '').replace(/<\/script>$/, '');
  new Function(koodi)();
  return { ladatut, lupa: ikkuna.lvLupa as Lupa, ikkuna, evasteet: keksit, paikallinen, istunto, lataus, tapahtumat, kuuntelijat };
}

const gtagKutsut = (s: Selain) => (s.ikkuna.dataLayer ?? []).map((a) => Array.from(a));
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('ennen vastausta', () => {
  it('mitään ei ladata, ja Googlen luvat ovat kiinni', () => {
    const s = avaaSivu();
    vi.advanceTimersByTime(60_000);
    expect(s.lupa.tila()).toBeNull();
    expect(s.ladatut).toEqual([]);
    expect(s.ikkuna.clarity).toBeUndefined();
    expect(s.ikkuna.fbq).toBeUndefined();
    const kutsut = gtagKutsut(s);
    expect(kutsut[0].slice(0, 2)).toEqual(['consent', 'default']);
    expect(kutsut[0][2]).toMatchObject({ analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    expect(kutsut.some((k) => k[1] === 'update')).toBe(false);
  });
});

/** [nappi, valinta, tallennettu arvo, mitä latautuu] */
const VALINNAT: [string, Valinta, string, string[]][] = [
  ['Hyväksy', { analytics: true, marketing: true }, 'accepted', [GA, CLARITY, META, GYG]],
  ['Vain välttämättömät', { analytics: false, marketing: false }, 'declined', []],
  ['Tallenna, vain Kävijämittaus', { analytics: true, marketing: false }, 'partial:analytics', [GA, CLARITY]],
  ['Tallenna, vain Markkinointi', { analytics: false, marketing: true }, 'partial:marketing', [META, GYG]],
];

describe.each(VALINNAT)('%s', (_nimi, valinta, arvo, ladataan) => {
  it('tallentuu, käynnistää vain sallitut heti ja pätee seuraavalla latauksella', () => {
    const s = avaaSivu();
    expect(s.lupa.tallenna(valinta)).toBe(false);
    expect(s.paikallinen.m.get('koe_cookie_consent')).toBe(arvo);
    expect(s.ladatut).toEqual(ladataan);
    expect(s.lupa.tila()).toEqual(valinta);
    expect(s.tapahtumat).toEqual(['lv-consent-change']);
    vi.advanceTimersByTime(5000);
    expect(s.lataus).not.toHaveBeenCalled();

    const uusi = avaaSivu({ arvo });
    expect(uusi.lupa.tila()).toEqual(valinta);
    expect(uusi.ladatut.sort()).toEqual([...ladataan].sort());
    const luvat = gtagKutsut(uusi).filter((k) => k[1] === 'update').map((k) => k[2]);
    expect(luvat).toEqual(valinta.analytics ? [{ analytics_storage: 'granted' }] : []);
  });
});

describe('vanha tallennettu valinta', () => {
  it('hyväksytty avaa kaikki ryhmät, hylätty ei yhtään, eikä kummaltakaan kysytä uudelleen', () => {
    expect(avaaSivu({ arvo: 'accepted' }).lupa.tila()).toEqual({ analytics: true, marketing: true });
    expect(avaaSivu({ arvo: 'declined' }).lupa.tila()).toEqual({ analytics: false, marketing: false });
    expect(avaaSivu({ arvo: 'jotain muuta' }).lupa.tila()).toEqual({ analytics: false, marketing: false });
  });

  it('kysymyksen uusi versio kysyy kerran uudelleen', () => {
    const asetukset = { ...SIVUSTO, kysymys: 2 };
    const s = avaaSivu({ arvo: 'accepted', asetukset });
    expect(s.lupa.tila()).toBeNull();
    expect(s.ladatut).toEqual([]);
    s.lupa.tallenna({ analytics: true, marketing: false });
    expect(s.paikallinen.m.get('koe_cookie_consent')).toBe('partial:analytics@2');
    expect(avaaSivu({ arvo: 'partial:analytics@2', asetukset }).lupa.tila()).toEqual({ analytics: true, marketing: false });
  });
});

describe('valinnan vaihtaminen', () => {
  it('ryhmän sulkeminen poistaa sen evästeet, lataa sivun uudelleen ja siivoaa vielä kerran', () => {
    const s = avaaSivu({ arvo: 'accepted', evasteet: ['_ga', '_ga_KOE', '_clck', '_clsk', '_fbp', '_fbc', 'session_id', 'oma_asetus'] });
    s.paikallinen.m.set('partner_id', 'x');
    s.istunto.m.set('gyg_visitor_id', 'x');
    const ennen = s.ladatut.length;
    expect(s.lupa.tallenna({ analytics: true, marketing: false })).toBe(true);
    expect([...s.evasteet].sort()).toEqual(['_clck', '_clsk', '_ga', '_ga_KOE', 'oma_asetus']);
    expect(s.paikallinen.m.has('partner_id')).toBe(false);
    expect(s.istunto.m.has('gyg_visitor_id')).toBe(false);
    expect(s.ladatut).toHaveLength(ennen);
    vi.advanceTimersByTime(1000);
    expect(s.lataus).toHaveBeenCalledTimes(1);

    s.evasteet.add('_fbp'); // pikseli kirjoitti evästeensä vielä poistuessaan
    const uusi = avaaSivu({ edellinen: s });
    expect(uusi.evasteet.has('_fbp')).toBe(false);
    expect(uusi.evasteet.has('_ga')).toBe(true);
    expect(uusi.ladatut).toEqual([GA, CLARITY]);
    expect(uusi.istunto.m.size).toBe(0);
  });

  it('ryhmän avaaminen lataa sen heti ilman uutta sivulatausta', () => {
    const s = avaaSivu({ arvo: 'partial:analytics' });
    expect(s.lupa.tallenna({ analytics: true, marketing: true })).toBe(false);
    expect(s.ladatut).toEqual([GA, CLARITY, META, GYG]);
    vi.advanceTimersByTime(1000);
    expect(s.lataus).not.toHaveBeenCalled();
  });

  it('sama valinta uudelleen ei tee mitään', () => {
    const s = avaaSivu({ arvo: 'accepted' });
    expect(s.lupa.tallenna({ analytics: true, marketing: true })).toBe(false);
    expect(s.ladatut).toHaveLength(4);
  });

  it('vastaus toisessa välilehdessä avaa samat ryhmät tässä', () => {
    const s = avaaSivu();
    s.paikallinen.m.set('koe_cookie_consent', 'partial:marketing');
    s.kuuntelijat.storage({ key: 'koe_cookie_consent', newValue: 'partial:marketing' });
    expect(s.ladatut).toEqual([META, GYG]);
    expect(s.tapahtumat).toEqual(['lv-consent-change']);
  });
});

describe('poikkeukset', () => {
  it('jos selain estää tallennuksen, valinta pätee tällä sivulla', () => {
    const s = avaaSivu({ estetty: true });
    expect(s.lupa.tila()).toBeNull();
    s.lupa.tallenna({ analytics: true, marketing: false });
    expect(s.lupa.tila()).toEqual({ analytics: true, marketing: false });
    expect(s.ladatut).toEqual([GA, CLARITY]);
  });

  it.each([['esikatselu', { host: 'staging.koe.pages.dev' }], ['kehityskone', { host: 'localhost' }], ['QA-lippu', { haku: '?w=qa' }], ['automaatioselain', { automaatio: true }]])('%s ei mittaa hyväksyttynäkään, mutta GetYourGuiden kortit näkyvät', (_n, o) => {
    const s = avaaSivu({ arvo: 'accepted', ...o });
    expect(s.ladatut).toEqual([GYG]);
    expect(s.ikkuna['ga-disable-G-KOE']).toBe(true);
  });

  it('Meta-pikseli vain sivuston omassa osoitteessa', () => {
    expect(avaaSivu({ arvo: 'accepted', host: 'www.koe.com' }).ladatut).toContain(META);
    expect(avaaSivu({ arvo: 'accepted', host: 'peili.example' }).ladatut).not.toContain(META);
  });
});

it('Google Analytics laskee sivunäytöt itse, ellei sivuston oma koodi lähetä niitä', () => {
  const asetus = (s: Selain) => gtagKutsut(s).find((k) => k[0] === 'config')?.[2] as { send_page_view: boolean; linker: { domains: string[] } };
  expect(asetus(avaaSivu())).toMatchObject({ send_page_view: true });
  expect(asetus(avaaSivu()).linker.domains).toContain('laplandvibes.com');
  expect(asetus(avaaSivu({ asetukset: { ...SIVUSTO, omatSivunaytot: true } }))).toMatchObject({ send_page_view: false });
});

describe('sivusto ilman markkinointia', () => {
  const asetukset: Evasteasetukset = { ...SIVUSTO, ryhmat: [{ tunnus: 'analytics' }], palvelut: { googleAnalytics: 'G-KOE' } };
  it('kävijämittaus yksin on koko valinta, eikä markkinointi voi saada lupaa', () => {
    const s = avaaSivu({ asetukset });
    s.lupa.tallenna({ analytics: true });
    expect(s.paikallinen.m.get('koe_cookie_consent')).toBe('accepted');
    expect(s.lupa.salli('marketing')).toBe(false);
    expect(s.ladatut).toEqual([GA]);
  });
  it('sivun koodissa ei mainita palveluita, joita sivusto ei käytä', () => {
    const html = lupaHtml(asetukset);
    for (const muu of ['clarity.ms', 'facebook.net', 'getyourguide.com/dist']) expect(html, muu).not.toContain(muu);
  });
});

describe('liitännäinen', () => {
  const kasittele = (html: string) => ((evasteet(SIVUSTO).transformIndexHtml as { handler: (h: string) => string }).handler)(html);
  it('kirjoittaa skriptin merkin kohdalle ja kaatuu, jos merkki puuttuu tai niitä on kaksi', () => {
    const html = kasittele(`<head>${MERKKI}</head>`);
    expect(html).toMatch(/^<head><script>\(function[\s\S]+<\/script><\/head>$/);
    expect(html).toContain('koe_cookie_consent');
    expect(() => kasittele('<head></head>')).toThrow(/merkki/);
    expect(() => kasittele(MERKKI + MERKKI)).toThrow(/merkki/);
  });
});
