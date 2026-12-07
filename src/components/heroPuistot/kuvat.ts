/**
 * Puistojen korttikuvat (aloituksen kortti, 7.12.2026). Talvella (loka–huhtikuu) talvikuva; kesäkuvat tulevat ennen
 * toukokuuta (KESAKUVAT, puuttuva ⇒ talvikuva).
 * Kuitit (lähde, lisenssi, kuvauspäivä, paikka): src/data/photoCredits.ts, avain = tiedoston nimi ilman kokoa ja päätettä
 * (`puisto-<avain>`). CC BY-SA -kuvia ei rajata: kortin rajaus on CSS:n object-fit, tiedosto on vain pienennetty
 * (lvwt-työkalu nh_korttikuva.py, 800 ja 1200 px, webp + avif).
 * Polut ovat kirjaimellisia merkkijonoja, jotta koonti versioi ne (scripts/version-images.mjs).
 */
import type { PuistoAvain } from './data';

export interface PuistoKuva {
  /** Varakuva (webp, 1200 px). */
  src: string;
  srcSet: string;
  srcSetAvif: string;
  width: number;
  height: number;
  /** object-position kortissa. */
  pos?: string;
  author: string;
  license: string;
  licenseUrl?: string;
  fileUrl?: string;
}

/**
 * null = puistosta ei ole aitoa talvikuvaa, ja kortti näyttää piirretyn tunturilinjan (HeroPuistot `Piirros`), ei toisen
 * paikan valokuvaa. Haettu 7.12.2026 Commonsista, Flickristä (avoimet lisenssit, ~100 hakusanaa) ja Pexelsistä
 * (sijaintikenttä): UKK-puiston kirkkaat talvikuvat ovat jo muilla verkoston sivustoilla tai niissä näkyy kylä,
 * Lemmenjoelta ei ole yhtään talvikuvaa, Pyhä-Luoston talvikuvat ovat 800 px:n suodatettuja tai puiston ulkopuolelta.
 * Kuitit: lvwt nature-hero/kuvat/KUITIT.json.
 */
export const TALVIKUVAT: Record<PuistoAvain, PuistoKuva | null> = {
  ukk: null,
  pallas: {
    src: '/images/hero-puistot/puisto-pallas-1200.webp',
    srcSet: '/images/hero-puistot/puisto-pallas-800.webp 800w, /images/hero-puistot/puisto-pallas-1200.webp 1200w',
    srcSetAvif: '/images/hero-puistot/puisto-pallas-800.avif 800w, /images/hero-puistot/puisto-pallas-1200.avif 1200w',
    width: 1200, height: 787, pos: '50% 62%', author: 'Petr Vodička', license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', fileUrl: 'https://commons.wikimedia.org/wiki/File:Pallas%CC%A0_lake.jpg',
  },
  lemmenjoki: null,
  riisitunturi: {
    src: '/images/hero-puistot/puisto-riisitunturi-1200.webp',
    srcSet: '/images/hero-puistot/puisto-riisitunturi-800.webp 800w, /images/hero-puistot/puisto-riisitunturi-1200.webp 1200w',
    srcSetAvif: '/images/hero-puistot/puisto-riisitunturi-800.avif 800w, /images/hero-puistot/puisto-riisitunturi-1200.avif 1200w',
    width: 1200, height: 545, pos: '48% 55%', author: 'Timo Newton-Syms', license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', fileUrl: 'https://www.flickr.com/photos/timo_w2s/47397838741/',
  },
  'pyha-luosto': null,
};
