/**
 * Yläosan kuukauden valinnan luvut (25.12.2026). Lauseet ovat kielitiedostoissa (home.kuukausi).
 * Lämpötila: Ilmatieteen laitoksen avoin data, vertailukausi 1991–2020, asema Sodankylä Tähtelä (fmisid 101932),
 *   vuorokauden ylimmän ja alimman lämpötilan kuukausikeskiarvo (TAMAXP1M, TAMINP1M), pyöristetty asteeseen, luettu 25.12.2026.
 * Päivän pituus: laskettu auringon korkeudesta (-0,833 astetta) Rovaniemelle (66,50 N) kuukauden 15. päivälle, puolen tunnin tarkkuus.
 */
export type Kausi = 'ruska' | 'kaamos' | 'yoton-yo' | 'kevattalvi'
export interface KuukausiLuvut { tunnit: number; max: number; min: number; kausi: Kausi }

export const KUUKAUDET: readonly KuukausiLuvut[] = [
  { tunnit: 4, max: -8, min: -18, kausi: 'kaamos' },
  { tunnit: 8, max: -8, min: -17, kausi: 'kevattalvi' },
  { tunnit: 11.5, max: -2, min: -13, kausi: 'kevattalvi' },
  { tunnit: 15.5, max: 4, min: -6, kausi: 'kevattalvi' },
  { tunnit: 19.5, max: 11, min: 1, kausi: 'yoton-yo' },
  { tunnit: 24, max: 17, min: 7, kausi: 'yoton-yo' },
  { tunnit: 21.5, max: 20, min: 10, kausi: 'yoton-yo' },
  { tunnit: 17, max: 17, min: 8, kausi: 'ruska' },
  { tunnit: 13.5, max: 11, min: 3, kausi: 'ruska' },
  { tunnit: 9.5, max: 3, min: -3, kausi: 'ruska' },
  { tunnit: 6, max: -3, min: -9, kausi: 'kaamos' },
  { tunnit: 2.5, max: -6, min: -14, kausi: 'kaamos' },
]

/** Vuodenaikasivun korttien järjestys (COPY.seasons.seasons): ankkuri /seasons#<kausi>. */
export const KAUSI_JARJESTYS: readonly Kausi[] = ['ruska', 'kaamos', 'yoton-yo', 'kevattalvi']
