/**
 * /api/puistot-nyt — etusivun aloituksen (Mihin kansallispuistoon?) sää, lumi ja tämän yön revontuliarvio viidelle puistolle
 * yhdellä haulla (7.12.2026). Malli: hubin /api/lappi-nyt (19.11.2026).
 *
 *  - Lämpötila ja taivas: Ilmatieteen laitoksen tuntiennuste puiston porttikylään appin workerin `/api/weather`-reitiltä
 *    (sama lähde kuin appin ja hubin nyt-ruuduissa), kuluvan tunnin rivi.
 *  - Lumi: lähin lunta mittaava FMI:n havaintoasema 60 km:n säteeltä (`lahinLumi`, sama kuin hubin paikkakuntasivuilla). Yksi
 *    FMI-kutsu koko alueelta.
 *  - Revontulet tänä yönä: laskettu arvio (appin ja hubin sama kaava, src/lib/puistot/aurora.ts) NOAA:n Kp-ennusteesta
 *    (appin `/api/aurora`, yksi kutsu) ja saman tuntiennusteen pilvisyydestä. Ei pimeää tuntia (kesä) ⇒ `pimea: false`.
 *
 * Ei syötettä: pisteet ovat heron omat (src/components/heroPuistot/data.ts), joten välimuistiavaimia on yksi. Reunavälimuisti
 * 30 min, selain 10 min. Kaikki lähteet ovat ilmaisia avoimia rajapintoja (FMI CC BY 4.0, NOAA SWPC julkinen, appin worker
 * välimuisteineen); maksullista kutsua ei ole. Puuttuva arvo on null, ja sivu jättää sen silloin pois.
 */
import { lahinLumi } from '../../src/lib/puistot/lumi';
import { auroraTonight, skyFamily, type KpBlock, type WeatherHour } from '../../src/lib/puistot/aurora';
import { PUISTOT } from '../../src/components/heroPuistot/data';

const LIVE_API = 'https://app.laplandvibes.com';
const FMI = 'https://opendata.fmi.fi/wfs?service=WFS&version=2.0.0&request=getFeature&storedquery_id=fmi::observations::weather::simple';
/** Puistojen porttikylät + lumen 60 km:n säde joka suuntaan (lat 65,6–69,3; lng 22,7–29,6). */
const LUMI_LAATIKKO = '22.7,65.5,29.6,69.4';
/** Appin worker hakee pisteelle FMI:n ennusteen ja havainnot: välimuistiton solu vastaa joskus vasta 6–8 s:ssa (7.12.2026
 *  koeajossa kaikki viisi 6 s:n hakua kaatuivat kerran). */
const AIKARAJA_MS = 9_000;
const SELAIN_S = 600;
const REUNA_S = 1800;
/** Vajaa vastaus (jokin puisto ilman lämpötilaa) pidetään vain 2 min, jotta seuraava lukija hakee puuttuvat uudelleen. */
const VAJAA_S = 120;

interface PuistoNyt {
  /** Lämpötila kuluvalle tunnille (°C), FMI:n ennuste. */
  t: number | null;
  /** Taivas (clear, partly, cloudy, fog, rain, freezing, snow, sleet, thunder) tai null. */
  type: string | null;
  /** Lumensyvyys lähimmällä asemalla (cm) ja aseman etäisyys (km). */
  cm: number | null;
  km: number | null;
  /** Tämän yön paras tunti, 0–100, tai null kun arviota ei voi laskea. */
  revontulet: number | null;
  /** Parhaan tunnin alku (ISO). */
  paras: string | null;
  /** Onko tulevassa yössä pimeää tuntia (false = valoisa kesäyö, revontulia ei näe; null = ennuste puuttuu, ei tiedetä). */
  pimea: boolean | null;
}

function vastaa(body: unknown, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}

function reunaValimuisti(): Cache | undefined {
  return typeof caches === 'undefined' ? undefined : (caches as unknown as { default?: Cache }).default;
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(AIKARAJA_MS), headers: { accept: 'application/json' } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

const saa = (lat: number, lng: number) =>
  getJson<{ forecast?: WeatherHour[] }>(`${LIVE_API}/api/weather?lat=${lat.toFixed(2)}&lng=${lng.toFixed(2)}`);

async function lumiXml(): Promise<string | null> {
  try {
    const alku = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 13) + ':00:00Z';
    const res = await fetch(`${FMI}&bbox=${LUMI_LAATIKKO}&parameters=snow_aws&timestep=60&starttime=${alku}`, { signal: AbortSignal.timeout(AIKARAJA_MS) });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/** Kuluvan tunnin rivi: viimeisin alkanut tunti, tai ensimmäinen jos kaikki ovat tulevia. */
function nytRivi(hours: readonly WeatherHour[], now: number): WeatherHour | null {
  let rivi: WeatherHour | null = null;
  for (const h of hours) {
    if (Date.parse(h.t) <= now) rivi = h;
    else break;
  }
  return rivi ?? hours[0] ?? null;
}

export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const avain = new Request(`${url.origin}/api/puistot-nyt`);
  const valimuisti = reunaValimuisti();
  if (valimuisti) {
    try {
      const osuma = await valimuisti.match(avain);
      if (osuma) {
        const j = (await osuma.json()) as { puistot?: Record<string, PuistoNyt> };
        const taysi = Object.values(j.puistot ?? {}).every((p) => p.t != null);
        return vastaa(j, 200, `public, max-age=${taysi ? SELAIN_S : VAJAA_S}`);
      }
    } catch {
      // Välimuisti on vain nopeutus.
    }
  }

  const [eka, xml, aurora] = await Promise.all([
    Promise.all(PUISTOT.map((p) => saa(p.lat, p.lng))),
    lumiXml(),
    getJson<{ kpForecast?: KpBlock[] | null }>(`${LIVE_API}/api/aurora?lat=68.00&lng=26.00`),
  ]);
  // Hetkellinen aikakatkaisu ei saa jättää puistoa ilman säätä: puuttuvat haetaan kerran uudelleen (hubin 19.11. oppi).
  const saat = await Promise.all(PUISTOT.map((p, i) => (eka[i]?.forecast?.length ? eka[i] : saa(p.lat, p.lng))));
  const kp = aurora?.kpForecast ?? null;
  const now = Date.now();

  const puistot: Record<string, PuistoNyt> = {};
  PUISTOT.forEach((p, i) => {
    const hours = saat[i]?.forecast ?? [];
    const rivi = nytRivi(hours, now);
    const l = xml ? lahinLumi(xml, p.lat, p.lng) : null;
    const yo = hours.length ? auroraTonight(hours, kp, p.lat, p.lng, new Date(now)) : null;
    const t = rivi && typeof rivi.temp === 'number' && Number.isFinite(rivi.temp) ? Math.round(rivi.temp * 10) / 10 : null;
    puistot[p.avain] = {
      t,
      type: rivi ? skyFamily(rivi.symbol) : null,
      cm: l && Number.isFinite(l.cm) && l.cm >= 0 ? l.cm : null,
      km: l ? l.km : null,
      revontulet: kp && yo ? yo.pct : null,
      paras: kp && yo?.best ? yo.best.t.toISOString() : null,
      // Puuttuva ennuste ei ole valoisa yö: ilman tunteja ei tiedetä, ja sivu jättää revontulirivin silloin pois.
      pimea: yo && hours.length ? yo.hours.some((h) => h.sky === 'dark') : null,
    };
  });
  const loytyi = Object.values(puistot).filter((p) => p.t != null).length;
  // Jos appin worker ei vastannut lainkaan, vastausta ei tallenneta välimuistiin: seuraava lukija yrittää uudelleen.
  if (loytyi === 0) return vastaa({ virhe: 'säätä ei saatu', aika: new Date().toISOString(), puistot }, 502, 'no-store');

  const vastaus = { aika: new Date().toISOString(), puistot };
  const taysi = loytyi === PUISTOT.length;
  if (valimuisti) {
    try {
      context.waitUntil?.(valimuisti.put(avain, vastaa(vastaus, 200, `public, max-age=${taysi ? REUNA_S : VAJAA_S}`)).catch(() => {}));
    } catch {
      // Ei välimuistia: vastaus silti lukijalle.
    }
  }
  return vastaa(vastaus, 200, `public, max-age=${taysi ? SELAIN_S : VAJAA_S}`);
};
