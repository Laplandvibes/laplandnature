/**
 * Etusivun retkikortit (25.12.2026): neljä talviretkeä GetYourGuidessa, linkki Workerin kautta.
 * Tuotteet ja hinnat: OpenBot/Shared/retkihinnat/gygHinnat.ts, tuotesivut avattu selaimessa 25.12.2026 klo 3.35–4.05.
 * `alkaen` = hinta vaihtelee päivän mukaan (GYG_VAIHTELEE). Hinta katoaa kortista, kun lukemisesta on yli 8 päivää.
 * Tähtiä ja arvostelumääriä ei näytetä (sääntö 129, Hero 25.12.2026).
 */
import type { Lang } from '../i18n/useLang'

export const HINNAT_LUETTU = '2026-12-25'
export const HINTA_VOIMASSA_PV = 8

type Nimet = Partial<Record<Lang, string>>
export interface Retki {
  avain: 'revontuli' | 'lumikenka' | 'poro' | 'husky'
  polku: string
  sid: string
  hinta: number
  alkaen?: boolean
  paikka: { oletus: string } & Nimet
  tunnit: string
}

const SAARISELKA = { oletus: 'Saariselkä', ja: 'サーリセルカ', ko: '사리셀카', 'zh-CN': '萨利色尔卡' }
export const RETKET: readonly Retki[] = [
  { avain: 'revontuli', polku: 'saariselka-l181615/saariselka-aurora-hunting-tour-with-northern-lights-experts-t826892', sid: 'home_tour_aurora', hinta: 139, paikka: SAARISELKA, tunnit: '3' },
  { avain: 'lumikenka', polku: 'saariselka-l181615/saariselka-snowshoeing-tour-in-urho-kekkonen-national-park-t800450', sid: 'home_tour_snowshoe', hinta: 75, alkaen: true, paikka: SAARISELKA, tunnit: '2–4' },
  { avain: 'poro', polku: 'ruka-l192178/ruka-reindeer-ride-with-snacks-and-storytime-t1106609', sid: 'home_tour_reindeer', hinta: 77, paikka: { oletus: 'Ruka', ja: 'ルカ', ko: '루카', 'zh-CN': '鲁卡' }, tunnit: '2' },
  { avain: 'husky', polku: 'sirkka-l139331/levi-5-km-husky-sledding-ride-in-levi-t654057', sid: 'home_tour_husky', hinta: 155, paikka: { oletus: 'Levi', ja: 'レヴィ', ko: '레비', 'zh-CN': '莱维' }, tunnit: '2' },
]

const TUNTI: Nimet & { oletus: string } = { oletus: ' h', de: ' Std.', nl: ' uur', ja: '時間', ko: '시간', 'zh-CN': '小时' }
export const paikkaJaKesto = (r: Retki, lang: Lang): string =>
  `${r.paikka[lang] ?? r.paikka.oletus}${lang === 'ja' ? '、' : lang === 'zh-CN' ? '，' : ', '}${r.tunnit}${TUNTI[lang] ?? TUNTI.oletus}`
