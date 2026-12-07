/**
 * Etusivun aloituksen "Mihin kansallispuistoon?" viisi puistoa (7.12.2026): samat viisi ja sama järjestys kuin
 * /national-parks-sivulla (COPY.nationalParks.parks), joten listan nimet ja kortin kuvaus tulevat sen omista 12 kielen teksteistä.
 *
 * Sää ja lumi luetaan puiston porttikylästä, koska kylä on se paikka, jonne lukija majoittuu ja josta retket alkavat
 * (nationalParks.parks[].visited). Koordinaatit ovat hubin paikkakuntasivujen omat (laplandvibes src/data/locality/<slug>/data.ts
 * koord), Lemmenjoella Metsähallituksen Lemmenjoen luontotupa Njurgulahdessa (OpenStreetMap way 417571248, luettu 7.12.2026).
 *
 * `ss` on majoitushaku Workerin /go/hotels-reitille (Sembo fi/sv/de/en, muuten Trip.com). Jokainen nimi on Workerin
 * TRIP_CITY-taulussa, joten haku ei putoa kumppanin etusivulle. Lemmenjoella ei ole hakukelpoista kylää: haku on Inari
 * (47 km), ja kortti sanoo sen.
 */
export type PuistoAvain = 'ukk' | 'pallas' | 'lemmenjoki' | 'riisitunturi' | 'pyha-luosto';

export interface Kyla {
  /** Kylän nimi kortissa ja napissa (suomeksi kirjoitettu paikannimi; sama kaikilla kielillä kuten /national-parks). */
  nimi: string;
  /** Suomen paikallissija napin lauseeseen "Majoitus {kyla}" (Saariselällä, Posiolla). */
  fiMissa: string;
  /** Majoitushaun hakusana Workerille. */
  ss: string;
  /** Hubin paikkakuntasivu (`/destination/<slug>/`), jos sellainen on. */
  hubi?: string;
}

export interface Puisto {
  avain: PuistoAvain;
  /** Sääpiste: porttikylä. */
  lat: number;
  lng: number;
  /** Paikka, jonka säästä kortti kertoo. */
  saaPaikka: string;
  /** Napin kylä (ensimmäinen) ja muut kylät tekstilinkkeinä. */
  kylat: readonly Kyla[];
  /** /national-parks-sivun puiston indeksi (COPY.nationalParks.parks). */
  indeksi: number;
}

export const PUISTOT: readonly Puisto[] = [
  {
    avain: 'ukk', lat: 68.422, lng: 27.418, saaPaikka: 'Saariselkä', indeksi: 0,
    kylat: [
      { nimi: 'Saariselkä', fiMissa: 'Saariselällä', ss: 'Saariselkä', hubi: 'saariselka' },
      { nimi: 'Ivalo', fiMissa: 'Ivalossa', ss: 'Ivalo', hubi: 'ivalo' },
    ],
  },
  {
    avain: 'pallas', lat: 67.6069, lng: 24.166, saaPaikka: 'Äkäslompolo', indeksi: 1,
    kylat: [
      { nimi: 'Äkäslompolo', fiMissa: 'Äkäslompolossa', ss: 'Äkäslompolo', hubi: 'yllas' },
      { nimi: 'Hetta', fiMissa: 'Hetassa', ss: 'Hetta', hubi: 'hetta' },
      { nimi: 'Muonio', fiMissa: 'Muoniossa', ss: 'Muonio', hubi: 'muonio' },
    ],
  },
  {
    avain: 'lemmenjoki', lat: 68.7619, lng: 26.2434, saaPaikka: 'Njurgulahti', indeksi: 2,
    kylat: [
      { nimi: 'Inari', fiMissa: 'Inarissa', ss: 'Inari', hubi: 'inari' },
      { nimi: 'Ivalo', fiMissa: 'Ivalossa', ss: 'Ivalo', hubi: 'ivalo' },
    ],
  },
  {
    avain: 'riisitunturi', lat: 66.1116, lng: 28.176, saaPaikka: 'Posio', indeksi: 3,
    kylat: [{ nimi: 'Posio', fiMissa: 'Posiolla', ss: 'Posio', hubi: 'posio' }],
  },
  {
    avain: 'pyha-luosto', lat: 67.019, lng: 27.252, saaPaikka: 'Pyhä', indeksi: 4,
    kylat: [
      { nimi: 'Pyhä', fiMissa: 'Pyhällä', ss: 'Pyhätunturi', hubi: 'pyha' },
      { nimi: 'Luosto', fiMissa: 'Luostolla', ss: 'Luosto', hubi: 'luosto' },
    ],
  },
];
