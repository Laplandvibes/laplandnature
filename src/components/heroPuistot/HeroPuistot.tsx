import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, MapPin, Snowflake, Sparkles, Sun, Thermometer } from 'lucide-react';
import { useLang, useLocalePath, type Lang } from '../../i18n/useLang';
import { COPY } from '../../locales/copy';
import { buildAffiliateUrl } from '../../lib/affiliate';
import { trackAffiliateClick } from '../../lib/analytics';
import { creditFor } from '../../data/photoCredits';
import { PUISTOT, type Kyla, type PuistoAvain } from './data';
import { TALVIKUVAT } from './kuvat';
import { HUBISANAT } from './hubisanat';
import './heroPuistot.css';

/**
 * Front-page hero: "which national park?", answered with the site's own five parks and their conditions now.
 *
 * Same structure as the network hub's approved hero (laplandvibes HeroKohteet) and the 6.–7.12.2026 heroes of
 * laplandhoteldeals, laplandweddings and laplanddeals (HeroToday, whose CSS this copies): the photograph, the reader's
 * question as the headline, a list to pick from, and one cream card that answers for the picked park with one booking
 * button. The list is the five parks of /national-parks, in its order; each row's datum is the temperature now in the
 * park's gateway village.
 *
 * Live data comes from /api/puistot-nyt (functions/api/puistot-nyt.ts): the Finnish Meteorological Institute's forecast
 * for the current hour, snow depth at the nearest station and tonight's aurora estimate (the app's and the hub's formula).
 * No figure is written here. A park without data keeps its row and card (photo, gateway villages, lodging) and says
 * the weather is missing; the parks are the site's own content, not a feed.
 *
 *  - Desktop (1024 px+): photo behind everything with one gradient on the text side, headline and the list left, the
 *    card right.
 *  - Narrower: the photo is its own clean band on top (no text on it), then the headline, the list as a swipeable row
 *    with arrows, then the card with the button first.
 */

type HeroCopy = NonNullable<(typeof COPY)['en']['heroParks']>;

interface PuistoNyt {
  t: number | null;
  type: string | null;
  cm: number | null;
  km: number | null;
  revontulet: number | null;
  paras: string | null;
  pimea: boolean | null;
}
interface ApiVastaus { aika: string; puistot: Partial<Record<PuistoAvain, PuistoNyt>> }

const CJK = /[぀-ヿ㐀-鿿가-힯＀-￯]/;
/** No-break space as a code point: a pasted U+00A0 literal had turned into a plain space here, so units and arrows broke onto their own line. */
const NBSP = String.fromCharCode(0xa0);
/** The answer is cached 30 min at the edge; older than this is not "now". */
const MAX_AGE = 3 * 3_600_000;
/** Snow station this close counts as the village's own. */
const LAHI_KM = 5;
/** Lodging partner by page language (Worker SEMBO_MARKETS; CLAUDE.md: name the partner the button reaches). */
const SEMBO_LANGS: Lang[] = ['fi', 'sv', 'de', 'en'];

/** Seasonal photo of the hero, the same three files and month rule as the old hero (index.html preloads them). The
 *  srcsets are literal strings so the build versions each rung exactly as the preload. */
const HERO = {
  winter: {
    src: '/images/hero-home-winter.webp',
    avif: '/images/hero-home-winter-800.avif 800w, /images/hero-home-winter-1200.avif 1200w',
    webp: '/images/hero-home-winter-800.webp 800w, /images/hero-home-winter-1200.webp 1200w',
    avifDesk: '/images/hero-home-winter-1920.avif 1920w, /images/hero-home-winter-2560.avif 2560w',
    webpDesk: '/images/hero-home-winter-1920.webp 1920w, /images/hero-home-winter-2560.webp 2560w',
  },
  summer: {
    src: '/images/hero-home.webp',
    avif: '/images/hero-home-800.avif 800w, /images/hero-home-1200.avif 1200w',
    webp: '/images/hero-home-800.webp 800w, /images/hero-home-1200.webp 1200w',
    avifDesk: '/images/hero-home-1920.avif 1920w, /images/hero-home-2560.avif 2560w',
    webpDesk: '/images/hero-home-1920.webp 1920w, /images/hero-home-2560.webp 2560w',
  },
  autumn: {
    src: '/images/hero-home-autumn.webp',
    avif: '/images/hero-home-autumn-800.avif 800w, /images/hero-home-autumn-1200.avif 1200w',
    webp: '/images/hero-home-autumn-800.webp 800w, /images/hero-home-autumn-1200.webp 1200w',
    avifDesk: '/images/hero-home-autumn-1920.avif 1920w, /images/hero-home-autumn-2560.avif 2560w',
    webpDesk: '/images/hero-home-autumn-1920.webp 1920w, /images/hero-home-autumn-2560.webp 2560w',
  },
} as const;
const PHONE = '(max-width: 767px)';
const DESK = '(min-width: 768px)';

function heroSeason(): keyof typeof HERO {
  const m = new Date().getMonth() + 1;
  if (m === 9) return 'autumn';
  return m >= 5 && m <= 8 ? 'summer' : 'winter';
}

/** Line width in em: a Bebas Neue capital is about 0.4 em, a CJK glyph about 1.05 em. */
const emWidth = (s: string): number =>
  [...s].reduce((w, ch) => w + (CJK.test(ch) ? 1.05 : ch === ' ' || ch === NBSP ? 0.25 : 0.4), 0);

/** One line when it fits the desktop column, otherwise two lines split at the most even space. */
const ONE_LINE_EM = 5.8;
function titleLines(s: string, cjk: boolean): string[] {
  if (cjk) {
    const i = s.search(/[、，,]\s*/);
    return i > 0 ? [s.slice(0, i + 1), s.slice(i + 1).trim()] : [s];
  }
  if (emWidth(s) <= ONE_LINE_EM) return [s];
  let best: string[] = [s];
  let least = Infinity;
  for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) {
    const r = [s.slice(0, i), s.slice(i + 1)];
    const m = Math.max(...r.map(emWidth));
    if (m < least) { least = m; best = r; }
  }
  return best;
}

/** −6 °C with a real minus and a no-break space; −0 reads 0. */
function temp(t: number): string {
  const r = Math.round(t);
  return `${r < 0 ? '−' : ''}${Math.abs(r)}${NBSP}°C`;
}

/** Same rounding as the app and the hub: to 5, under 5 reads "< 5 %". */
function chance(pct: number): string {
  return pct < 5 ? `<${NBSP}5${NBSP}%` : `${Math.round(pct / 5) * 5}${NBSP}%`;
}

function readAt(iso: string, lang: Lang): string {
  try { return new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso)); } catch { return iso.slice(11, 16); }
}

function SkyIcon({ type }: { type: string | null }) {
  const p = { 'aria-hidden': true } as const;
  switch (type) {
    case 'clear': return <Sun {...p} />;
    case 'partly': return <CloudSun {...p} />;
    case 'cloudy': return <Cloud {...p} />;
    case 'fog': return <CloudFog {...p} />;
    case 'snow': case 'sleet': return <CloudSnow {...p} />;
    case 'rain': case 'freezing': return <CloudRain {...p} />;
    case 'thunder': return <CloudLightning {...p} />;
    default: return <Thermometer {...p} />;
  }
}

/** Spruce silhouettes as one path: [x, height] each, standing on the curve `pohja`. Two tiers, a narrow tip. */
function kuuset(lista: readonly (readonly [number, number])[], pohja: (x: number) => number): string {
  const f = (n: number) => n.toFixed(1);
  return lista.map(([x, k]) => {
    const y = pohja(x);
    const l = k * 0.34;
    const v = y - k * 0.52;
    return `M${x},${f(y - k)}L${f(x + l * 0.62)},${f(v)}L${f(x + l * 0.38)},${f(v)}L${f(x + l)},${f(y)}L${f(x - l)},${f(y)}L${f(x - l * 0.38)},${f(v)}L${f(x - l * 0.62)},${f(v)}Z`;
  }).join('');
}
const KUUSET_TAKA = kuuset(
  [[14, 13], [24, 18], [33, 11], [41, 16], [52, 21], [61, 14], [70, 17], [79, 12], [298, 12], [308, 17], [317, 13], [327, 20], [338, 15],
    [347, 18], [357, 12], [366, 16], [377, 22], [388, 14], [398, 18], [409, 13], [420, 17], [431, 12]],
  (x) => 186 + 5 * Math.sin(x / 47),
);
const KUUSET_ETU = kuuset([[8, 26], [22, 34], [36, 22], [392, 24], [406, 33], [421, 27], [434, 20]], (x) => 214 + 4 * Math.sin(x / 31 + 1));

/**
 * The card's picture for a park with no real winter photograph (kuvat.ts null): a drawn blue-hour sky, a round-topped
 * fell, spruce edges and snow, in the tones of the hub's /for-business sky. A drawing, never another place's photograph
 * passed off as the park. Sliced from the bottom centre, so the narrow phone box keeps the fell.
 */
function Piirros() {
  return (
    <svg className="nph-foto nph-piirros" viewBox="0 0 440 248" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="nph-taivas" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FC2EC" />
          <stop offset=".62" stopColor="#D9E9FB" />
          <stop offset="1" stopColor="#EDF4FD" />
        </linearGradient>
      </defs>
      <rect width="440" height="248" fill="url(#nph-taivas)" />
      <path fill="#BBD2EE" d="M0,150 C70,148 120,132 170,108 C200,94 228,90 254,96 C292,105 318,128 360,140 C392,149 418,150 440,149 L440,248 L0,248 Z" />
      <path fill="#AEC9E9" d="M0,176 C34,166 66,154 104,152 C140,150 170,166 206,174 C246,183 300,170 344,166 C384,162 416,170 440,174 L440,248 L0,248 Z" />
      <path fill="#8EAED6" d={KUUSET_TAKA} />
      <path fill="#E4EEFA" d="M0,196 C60,188 118,192 180,196 C250,200 330,190 440,194 L440,248 L0,248 Z" />
      <path fill="#7C9DC8" d={KUUSET_ETU} />
      <path fill="#F6F8FB" d="M0,218 C70,210 150,216 230,214 C310,212 380,220 440,214 L440,248 L0,248 Z" />
    </svg>
  );
}

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_');

interface OtherLink { key: string; href: string; sid: string; label: ReactNode }

export default function HeroPuistot() {
  const lang = useLang();
  const to = useLocalePath();
  const all = COPY[lang];
  const t: HeroCopy = (all.heroParks ?? COPY.en.heroParks) as HeroCopy;
  const np = all.nationalParks;
  const c = all.home.hero;
  const hs = HUBISANAT[lang] ?? HUBISANAT.en;

  const [nyt, setNyt] = useState<ApiVastaus | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/puistot-nyt', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<ApiVastaus>) : null))
      .catch(() => null)
      .then((d) => {
        if (!alive) return;
        const at = d ? Date.parse(d.aika) : NaN;
        // A stale answer counts as a failed one: the card speaks of now.
        if (d && d.puistot && Number.isFinite(at) && Date.now() - at < MAX_AGE) setNyt(d); else setFailed(true);
      });
    return () => { alive = false; };
  }, []);

  const [picked, setPicked] = useState<PuistoAvain>(PUISTOT[0].avain);
  const [touched, setTouched] = useState(false);
  const [wide, setWide] = useState(false);
  const intent = useRef(0);
  const listRef = useRef<HTMLUListElement | null>(null);
  const scrolled = useRef<PuistoAvain | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); window.clearTimeout(intent.current); };
  }, []);

  const pick = useCallback((k: PuistoAvain) => {
    window.clearTimeout(intent.current);
    setTouched(true);
    setPicked(k);
  }, []);
  /** The pointer picks after a short pause, so crossing the list does not flicker the card. */
  const hover = (k: PuistoAvain) => {
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => pick(k), 90);
  };

  const loading = !nyt && !failed;
  const partner = lang === 'en' ? 'Sembo or Trip.com' : SEMBO_LANGS.includes(lang) ? 'Sembo' : 'Trip.com';
  /** The village as written in this language (ja, ko: their own script); Finnish puts it in the locative for the button. */
  const kylaNakyva = (k: Kyla) => t.villages?.[k.nimi] ?? k.nimi;
  const kylaNimi = (k: Kyla) => (lang === 'fi' ? k.fiMissa : kylaNakyva(k));

  const idx = Math.max(0, PUISTOT.findIndex((p) => p.avain === picked));
  const puisto = PUISTOT[idx];
  const prev = idx > 0 ? PUISTOT[idx - 1] : null;
  const next = idx < PUISTOT.length - 1 ? PUISTOT[idx + 1] : null;
  const name = (i: number) => t.names[i] ?? np.parks[i]?.name ?? '';

  // Narrow screens: bring the picked park into the middle of the row (the row moves, the page does not).
  useEffect(() => {
    if (!touched || scrolled.current === picked || wide) return;
    scrolled.current = picked;
    const ul = listRef.current;
    const li = ul?.querySelector<HTMLElement>('button.nph-on')?.parentElement;
    if (!ul || !li) return;
    const left = li.offsetWidth > ul.clientWidth - 28 ? li.offsetLeft - 8 : li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2;
    ul.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [wide, picked, touched]);

  // The row fades only on the side that has more parks (heroPuistot.css: data-alku-ohi, data-lopussa).
  useEffect(() => {
    const ul = listRef.current;
    if (!ul || wide) return;
    const update = () => {
      const max = ul.scrollWidth - ul.clientWidth;
      ul.toggleAttribute('data-alku-ohi', ul.scrollLeft > 1);
      ul.toggleAttribute('data-lopussa', ul.scrollLeft >= max - 1);
    };
    update();
    ul.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    if (ro) { ro.observe(ul); ul.querySelectorAll('li').forEach((li) => ro.observe(li)); }
    return () => { ul.removeEventListener('scroll', update); ro?.disconnect(); };
  }, [wide]);

  // ── The picked park's card ─────────────────────────────────────────
  const tila = nyt?.puistot[puisto.avain] ?? null;
  /** List comma of the language: Japanese 、, Chinese ，, others ", ". */
  const pilkku = lang === 'ja' ? '、' : lang === 'zh-CN' ? '，' : ', ';
  const facts = useMemo(() => {
    const out: { key: string; icon: ReactNode; main: ReactNode; sub?: ReactNode }[] = [];
    if (!tila) return out;
    if (tila.t != null) {
      const sky = tila.type ? hs.saa[tila.type] : null;
      out.push({ key: 't', icon: <SkyIcon type={tila.type} />, main: temp(tila.t), sub: [sky, t.villages?.[puisto.saaPaikka] ?? puisto.saaPaikka].filter(Boolean).join(pilkku) });
    }
    if (tila.cm != null && tila.km != null) {
      out.push({
        key: 'lumi', icon: <Snowflake aria-hidden="true" />, main: hs.lumiArvo.replace('{cm}', String(tila.cm)),
        sub: `${hs.lumi}${pilkku}${tila.km <= LAHI_KM ? hs.lumiAla : hs.lumiAlaKm.replace('{km}', String(tila.km))}`,
      });
    }
    if (tila.pimea === false) {
      out.push({ key: 'rv', icon: <Sparkles aria-hidden="true" />, main: hs.liianValoisaa, sub: hs.revontuletOtsikko });
    } else if (tila.pimea && tila.revontulet != null) {
      out.push({ key: 'rv', icon: <Sparkles aria-hidden="true" />, main: chance(tila.revontulet), sub: `${hs.revontuletOtsikko}${pilkku}${hs.arvio}` });
    }
    return out;
  }, [tila, hs, puisto, pilkku, t]);

  const kyla = puisto.kylat[0];
  const ctaSid = `hero_park_${slug(puisto.avain)}`;
  const ctaHref = buildAffiliateUrl({ partner: 'hotels', sid: ctaSid, destination: kyla.ss, lang });
  const others: OtherLink[] = puisto.kylat.slice(1).map((k) => {
    const sid = `heron_park_${slug(puisto.avain)}_${slug(k.nimi)}`;
    return { key: k.nimi, sid, href: buildAffiliateUrl({ partner: 'hotels', sid, destination: k.ss, lang }), label: <span className="nph-muu-p">{kylaNakyva(k)}</span> };
  });
  const ph = TALVIKUVAT[puisto.avain];
  const park = np.parks[puisto.indeksi];

  // ── Headline: the site's own h1 words stay as the small line, the question is the large one ──
  const oldH1 = `${c.title}${lang === 'ja' || lang === 'zh-CN' ? '' : ' '}${c.subtitle}`.replace(/\s+/g, ' ').trim();
  const title = t.title;
  const cjk = CJK.test(title);
  const lines = titleLines(title, cjk);
  const em = Math.max(...lines.map(emWidth), 1);
  // The desktop list is set as large as its longest name allows (name in em plus the temperature beside it).
  const listEm = Math.max(1, ...PUISTOT.map((_, i) => emWidth(name(i)) + 2.6)) * 1.05;

  // ── Photograph: the same seasonal photo the old hero showed ──
  const season = heroSeason();
  const hero = HERO[season];
  const heroCredit = creditFor(hero.src);

  return (
    <section className="nph" aria-labelledby="nph-h1">
      <div className="nph-kehys">
        <div className="nph-media">
          <picture>
            <source type="image/avif" media={PHONE} sizes="100vw" srcSet={hero.avif} />
            <source type="image/webp" media={PHONE} sizes="100vw" srcSet={hero.webp} />
            <source type="image/avif" media={DESK} sizes="100vw" srcSet={hero.avifDesk} />
            <source type="image/webp" media={DESK} sizes="100vw" srcSet={hero.webpDesk} />
            <img src={hero.src} alt={c.alt ?? ''} className="nph-kuva" fetchPriority="high" decoding="async" loading="eager"
              width={1600} height={1067} />
          </picture>
          <div className="nph-liuku" aria-hidden="true" />
        </div>
      </div>

      <div className="nph-in">
        <div className="nph-vasen">
          <h1 id="nph-h1" className="nph-h1">
            <span className="nph-yla">{oldH1}</span>{' '}
            <span className="nph-iso" data-rivit={lines.length} style={{ ['--h1-em' as string]: em.toFixed(2) } as CSSProperties}>
              {lines.map((r, i) => <span key={i} className="nph-rivi-o">{r}{i < lines.length - 1 ? ' ' : ''}</span>)}
            </span>
          </h1>
          <p className={`nph-lead${(CJK.test(t.lead) ? t.lead.length > 48 : t.lead.length > 105) ? ' nph-lead-pitka' : ''}`}>{t.lead}</p>

          <div className="nph-karuselli" style={{ ['--lista-em' as string]: listEm.toFixed(2) } as CSSProperties}>
            <button type="button" className="nph-nuoli nph-nuoli-e" disabled={!prev} aria-label={prev ? name(prev.indeksi) : undefined}
              onClick={() => prev && pick(prev.avain)} data-umami-event="hero_parks_nuoli" data-umami-event-suunta="edellinen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <ul className="nph-lista" ref={listRef} aria-label={t.listLabel}>
              {PUISTOT.map((p, i) => {
                const on = i === idx;
                const pt = nyt?.puistot[p.avain]?.t;
                return (
                  <li key={p.avain}>
                    <button
                      type="button"
                      className={on ? 'nph-on' : undefined}
                      aria-pressed={on}
                      onMouseEnter={() => hover(p.avain)}
                      onMouseLeave={() => window.clearTimeout(intent.current)}
                      onFocus={() => pick(p.avain)}
                      onClick={() => pick(p.avain)}
                      data-umami-event="hero_parks_valinta"
                      data-umami-event-puisto={p.avain}
                    >
                      <span className="nph-nimi">{name(i)}</span>
                      {loading ? <span className="nph-arvo" aria-busy="true">…</span>
                        : pt != null ? <span className="nph-arvo">{temp(pt)}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="nph-nuoli nph-nuoli-s" disabled={!next} aria-label={next ? name(next.indeksi) : undefined}
              onClick={() => next && pick(next.avain)} data-umami-event="hero_parks_nuoli" data-umami-event-suunta="seuraava">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
          <p className="nph-linkit nph-kaikki-tk">
            <Link to={to('/national-parks')} className="nph-linkki" data-umami-event="hero_parks_kaikki">{all.nav.nationalParks}{NBSP}&rarr;</Link>
            <Link to={to('/northern-lights/')} className="nph-linkki" data-umami-event="hero_parks_revontulet">{c.primaryCta}{NBSP}&rarr;</Link>
          </p>
        </div>

        <div className="nph-tieto" aria-live="polite" aria-busy={loading || undefined} data-puisto={puisto.avain}>
          <div className="nph-paa">
            <div className="nph-foto-s">
              <div className="nph-foto-k">
                {/* Card photo box: about 130 px on phones, 330 px on tablets, 430 px on desktop (2x screens take the 1200 file). */}
                {ph ? (
                  <picture key={ph.src}>
                    <source type="image/avif" srcSet={ph.srcSetAvif} sizes="(min-width: 1024px) 440px, (min-width: 640px) 340px, 40vw" />
                    <source type="image/webp" srcSet={ph.srcSet} sizes="(min-width: 1024px) 440px, (min-width: 640px) 340px, 40vw" />
                    <img className="nph-foto" src={ph.src} alt={t.alts[puisto.indeksi] ?? park?.name ?? ''} width={ph.width} height={ph.height}
                      decoding="async" style={{ objectPosition: ph.pos ?? '50% 50%' }} />
                  </picture>
                ) : <Piirros />}
              </div>
              {/* The photographer under the photo on phones, in its corner from tablets up; the licence with its deed is in
                  the page's photo list (PhotoCreditsList). */}
              {ph && (
                <p className="nph-kuvaaja">
                  {t.photo}:{' '}
                  {ph.fileUrl ? <a href={ph.fileUrl} target="_blank" rel="noopener">{ph.author}</a> : ph.author}
                </p>
              )}
            </div>
            <div className="nph-paa-t">
              <p className="nph-tieto-nimi">{park?.name ?? name(idx)}</p>
            </div>
          </div>

          {/* The gateway villages are the first fact, not a line under the name: on phones the facts follow the button,
              and the longest list (Pallas-Yllästunturi, three villages) pushed the button under a 700 px screen. */}
          {/* Facts and the button: one column beside the photo on tablets (button first there), plain flow elsewhere. */}
          <div className="nph-oikea">
          <ul className="nph-faktat">
            {park?.visited && (
              <li>
                <MapPin aria-hidden="true" />
                <span><b>{np.weThere.replace(/[:：]\s*$/, '')}</b><span className="nph-ala">{park.visited}</span></span>
              </li>
            )}
            {loading ? (
              <li className="nph-lataa-rivi" aria-hidden="true"><Thermometer aria-hidden="true" /><span className="nph-viiva" /></li>
            ) : facts.length > 0 ? facts.map((f) => (
              <li key={f.key}>
                {f.icon}
                <span><b>{f.main}</b>{f.sub && <span className="nph-ala">{f.sub}</span>}</span>
              </li>
            )) : (
              <li><Thermometer aria-hidden="true" /><span className="nph-ala">{t.noWeather}</span></li>
            )}
          </ul>

          <div className="nph-tieto-ala">
            <div className="nph-rivi">
              <p className="nph-missa">{t.priceAt.replace('{partner}', partner)}</p>
              <a
                href={ctaHref}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="nph-nappi nph-varaa"
                onClick={() => trackAffiliateClick('lodging', ctaSid, ctaHref)}
              >
                {t.stayCta.replace('{kyla}', kylaNimi(kyla))}
              </a>
            </div>
            {nyt && facts.length > 0 && (
              <p className="nph-nahty"><span className="nph-piste" aria-hidden="true" />{t.read.replace('{d}', readAt(nyt.aika, lang))}</p>
            )}
            <p className="nph-ilmoitus">{t.disclosure}</p>
          </div>
          </div>

          {others.length > 0 && (
            <div className="nph-muut nph-muut-rivi">
              <p className="nph-muut-o">{t.others}</p>
              <ul>
                {others.map((o) => (
                  <li key={o.key}>
                    <a href={o.href} target="_blank" rel="sponsored nofollow noopener" className="nph-muu"
                      onClick={() => trackAffiliateClick('lodging', o.sid, o.href)}>
                      <span>{o.label}</span>
                      <span aria-hidden="true">&rarr;</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className="nph-linkit nph-kaikki-kapea">
          <Link to={to('/national-parks')} className="nph-linkki" data-umami-event="hero_parks_kaikki">{all.nav.nationalParks}{NBSP}&rarr;</Link>
          <Link to={to('/northern-lights/')} className="nph-linkki" data-umami-event="hero_parks_revontulet">{c.primaryCta}{NBSP}&rarr;</Link>
        </p>

        {heroCredit && (
          <p className="nph-krediitti">
            {t.photo}:{' '}
            {heroCredit.sourceUrl ? <a href={heroCredit.sourceUrl} target="_blank" rel="noopener">{heroCredit.author}</a> : heroCredit.author}
            {heroCredit.licenseUrl ? <>{', '}<a href={heroCredit.licenseUrl} target="_blank" rel="license noopener">{heroCredit.license}</a></> : `, ${heroCredit.license}`}
          </p>
        )}
      </div>
    </section>
  );
}
