/**
 * Korttien kuvat (25.12.2026). Polut ovat kirjaimellisia merkkijonoja, jotta koonti versioi ne (scripts/version-images.mjs).
 * Tekijä, lisenssi ja paikka: src/data/photoCredits.ts, piirtyvät sivun loppuun riville "Kuvien tekijät".
 */
export const KORTTIKUVAT = {
  'puisto-urho-kekkonen': '/images/kortit/puisto-urho-kekkonen.webp',
  'puisto-pallas-yllas': '/images/kortit/puisto-pallas-yllas.webp',
  'puisto-lemmenjoki': '/images/kortit/puisto-lemmenjoki.webp',
  'puisto-riisitunturi': '/images/kortit/puisto-riisitunturi.webp',
  'puisto-pyha-luosto': '/images/kortit/puisto-pyha-luosto.webp',
  'puisto-perameri': '/images/kortit/puisto-perameri.webp',
  'puisto-salla': '/images/kortit/puisto-salla.webp',
  'elain-poro': '/images/kortit/elain-poro.webp',
  'elain-naali': '/images/kortit/elain-naali.webp',
  'elain-karhu': '/images/kortit/elain-karhu.webp',
  'elain-ahma': '/images/kortit/elain-ahma.webp',
  'elain-tunturipollo': '/images/kortit/elain-tunturipollo.webp',
  'elain-laulujoutsen': '/images/kortit/elain-laulujoutsen.webp',
  'paikka-inari': '/images/kortit/paikka-inari.webp',
  'paikka-utsjoki': '/images/kortit/paikka-utsjoki.webp',
  'paikka-kilpisjarvi': '/images/kortit/paikka-kilpisjarvi.webp',
  'paikka-enontekio': '/images/kortit/paikka-enontekio.webp',
  'reitti-hetta-pallas': '/images/kortit/reitti-hetta-pallas.webp',
  'reitti-karhunkierros': '/images/kortit/reitti-karhunkierros.webp',
  'reitti-saariselka': '/images/kortit/reitti-saariselka.webp',
  'reitti-halti': '/images/kortit/reitti-halti.webp',
  'reitti-pyha': '/images/kortit/reitti-pyha.webp',
  'reitti-lemmenjoki': '/images/kortit/reitti-lemmenjoki.webp',
  'retki-revontuli': '/images/kortit/retki-revontuli.webp',
  'retki-lumikenka': '/images/kortit/retki-lumikenka.webp',
  'retki-poro': '/images/kortit/retki-poro.webp',
  'retki-husky': '/images/kortit/retki-husky.webp',
} as const
export type Korttikuva = keyof typeof KORTTIKUVAT
/** Rajauksen kohta kortissa (object-position), kun keskitys leikkaisi aiheen. */
export const KORTTIKUVA_KOHTA: Partial<Record<Korttikuva, string>> = {}
