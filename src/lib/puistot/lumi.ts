// 🔴 KOPIO: laplandvibes (hubi) src/lib/locality/lumi.ts, 7.12.2026. Hubin paikkakuntasivut ja etusivun hero valitsevat
// lumiaseman tällä samalla säännöllä; muutos hubissa ⇒ sama muutos tänne.
/**
 * Lumensyvyys lähimmältä Ilmatieteen laitoksen havaintoasemalta.
 *
 * Miksi oma jäsennin eikä appin /api/weather observed.snowCm: se poimii jokaiselle suureelle uusimman arvon KAIKISTA noin
 * 50 km:n säteen asemista, joten lumi voi tulla eri asemalta kuin lämpötila ja kauempaa kuin lähin. Tämä valitsee aseman
 * etäisyyden mukaan.
 *
 * FMI:n avoin data, storedquery fmi::observations::weather::simple, parametri snow_aws:
 *   - NaN  = asema ei mittaa lunta (ohitetaan)
 *   - -1   = ei lumipeitettä (näytetään 0 cm)
 *   - 0    = lunta alle puoli senttiä tai laikuittain (0 cm)
 */
export interface LumiVastaus {
  /** Lumensyvyys senttimetreinä, pyöristetty, vähintään 0. */
  cm: number;
  /** Aseman etäisyys pyydetystä pisteestä kilometreinä, pyöristetty. */
  km: number;
  /** Havainnon aika (ISO). */
  aika: string;
}

/** Tätä kauempana oleva asema ei kuvaa paikan lunta: rivi jää pois. */
export const LUMI_ENINTAAN_KM = 60;

const R = 6371;
const rad = (x: number) => (x * Math.PI) / 180;
export function etaisyysKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Lähimmän lunta mittaavan aseman uusin havainto FMI:n WFS-vastauksesta (BsWfs:BsWfsElement-rivit). Palauttaa null, jos
 * yksikään asema LUMI_ENINTAAN_KM:n sisällä ei anna lukua.
 */
export function lahinLumi(xml: string, lat: number, lng: number): LumiVastaus | null {
  const asemat = new Map<string, { lat: number; lng: number; aika: string; arvo: number }>();
  for (const m of xml.matchAll(/<BsWfs:BsWfsElement[\s\S]*?<\/BsWfs:BsWfsElement>/g)) {
    const rivi = m[0];
    if (!/<BsWfs:ParameterName>snow_aws<\/BsWfs:ParameterName>/.test(rivi)) continue;
    const pos = rivi.match(/<gml:pos>\s*(-?[\d.]+)\s+(-?[\d.]+)/);
    const aika = rivi.match(/<BsWfs:Time>([^<]+)</)?.[1];
    const arvo = Number(rivi.match(/<BsWfs:ParameterValue>([^<]+)</)?.[1]);
    if (!pos || !aika || !Number.isFinite(arvo)) continue;
    const avain = `${pos[1]} ${pos[2]}`;
    const ennen = asemat.get(avain);
    if (!ennen || aika > ennen.aika) asemat.set(avain, { lat: Number(pos[1]), lng: Number(pos[2]), aika, arvo });
  }
  let paras: (LumiVastaus & { tarkka: number }) | null = null;
  for (const a of asemat.values()) {
    const km = etaisyysKm(lat, lng, a.lat, a.lng);
    if (km > LUMI_ENINTAAN_KM) continue;
    if (!paras || km < paras.tarkka) paras = { cm: Math.max(0, Math.round(a.arvo)), km: Math.round(km), aika: a.aika, tarkka: km };
  }
  return paras ? { cm: paras.cm, km: paras.km, aika: paras.aika } : null;
}
