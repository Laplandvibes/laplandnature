/**
 * Kaupasta loppuneet tai myynnistä poistuneet tuotteet mainosriveillä (sääntö 115, Vesa 23.12.2026:
 * loppunutta tuotetta ei näytetä missään, ei myöskään mainoksissa).
 *
 * Avain on kumppanin reitti (/go/<reitti>), arvot tilannekuvan sku-tunnuksia (*Picks.ts). Tilannekuvia ei muuteta
 * käsin, joten lista on tässä. Tuote palaa riville, kun sen tunnus poistetaan listalta. Kun tilannekuva luetaan
 * uudelleen (scripts/sync_partner_feeds.mjs --refresh ottaa vain varastossa olevia), vanhat tunnukset voi poistaa.
 *
 * Luettu kauppojen sivuilta 23.12.2026 klo 17.54–18.30, jokainen kahdesti. Kulta-Center on luettu kerran kaupan
 * omasta tuotesyötteestä, koska kaupan sivu ei vastaa koneelle.
 */
export const LOPPUNEET: Record<string, readonly string[]> = {
  addnature: ['1633700073001', '5170310439-20', '5172400269-A7'],
  halti: [
    'shopify_ZZ_9728881688901_50275761062213', // Vedenpitävä Nastakenkä
    'shopify_ZZ_8704108069189_47226718388549', // Siide Plus Hiihtopuku
    'shopify_ZZ_16116836401477_58986127982917', // Kivikko Välitakki
  ],
  ivalo: [
    '54448643080515', '54691933323587', '54352485384515', '54767235825987',
    '48105325822275', '52710585794883', '54494729306435',
  ],
  kultacenter: ['3210951', '3569112200'],
  makia: ['56691908313462', '56682644930934', '54827194646902', '54825137439094', '47419159904534'],
  nanso: ['NA  -01-29147--1210-S', 'NA  -01-27786--1210-38'],
  nordicbuddies: ['MOOMIN61A', 'PIPPI15D PIPPI18C'],
  onnipyora: ['16003', '3939', '16013', '16017', '66389'],
  polarnopyret: ['7325858216902'],
  scandinavianoutdoor: ['0810184370802', '7310710330551', '5059913173931', '7318731786777'],
  sukkamestarit: ['56976316596602'],
  suomikauppa: ['41963043127515', '43964565881051', '43879433994459'],
}

/** Rivi piirretään vain, kun siinä on vähintään näin monta ostettavaa tuotetta. */
export const RIVI_VAHINTAAN = 4

/** Tilannekuvan tuotteet ilman loppuneita. Tyhjä lista, kun rivi jäisi vajaaksi. */
export function saatavilla<T extends { sku: string }>(reitti: string, tuotteet: readonly T[]): T[] {
  const loppu = new Set(LOPPUNEET[reitti.replace(/^\/go\//, '')] ?? [])
  if (!loppu.size) return [...tuotteet]
  const jaljella = tuotteet.filter((t) => !loppu.has(t.sku))
  return jaljella.length < Math.min(RIVI_VAHINTAAN, tuotteet.length) ? [] : jaljella
}
