/**
 * Sivuston valokuvien tekijätiedot JA lisenssikuitti (25.9.2026).
 *
 * Vesa 25.9.2026: *"kuvat pitää vaihtaa aitoihin"*. Sivuston kuvat olivat
 * tekoälyn tekemiä (kesällä 2026 Drive-kansiosta tulleet 6336×2688-kuvat ja
 * 7.9. tehty talvihero). Järjestys CLAUDE.md:n mukaan: oma valokuva →
 * lisensoitu kuva oikeasta Lapin kohteesta → AI → CSS-liukuväri. Tekoälyn
 * alkuperäiset: `_reissu-2026-07/_ai-originals-backup/laplandnature/`.
 *
 * Kaksi lakirajaa, tarkistettu jokaisesta kuvasta erikseen:
 *   1. EI editorial-only. CC BY / CC BY-SA sallii kaupallisen käytön, ja
 *      affiliate-tulo tekee sivusta kaupallisen.
 *   2. EI viranomaisen hyväksynnän vaikutelmaa: ei logoja, kylttejä eikä
 *      tunnistettavia ihmisiä.
 *
 * 🔴 Avoimen lisenssin kuvia EI rajata tiedostossa. Tiedosto on alkuperäinen
 * teos pienennettynä ja WebP/AVIF-muotoon muunnettuna; rajaus tapahtuu vain
 * CSS:n object-coverilla. Rajattu tiedosto olisi muokattu teos.
 * Omat kuvat saa rajata.
 *
 * 🔴 Merkintä piirtyy `PhotoCredit`-komponentissa tiedostonimen perusteella,
 * ei kutsupaikassa: sama tiedosto voi olla usealla pinnalla (hero + kortti),
 * ja yhdestä unohtunut merkintä olisi lisenssirikkomus juuri sillä pinnalla.
 *
 * Kuitti (CLAUDE.md): lähde, tunniste, lisenssi, päivä, hinta.
 * Sama tiedosto ei saa olla toisella LV-sivustolla: tarkistettu GNU grepillä
 * jokaisesta sivustokansiosta ja kirjattu `_reissu-2026-07/KUVA-INVENTAARIO.md` §6b.
 */
export type PhotoCredit = {
  /** Tekijä siinä muodossa kuin hän on sen Commonsiin merkinnyt, tai "LaplandVibes" omissa kuvissa. */
  author: string
  license:
    | 'CC BY 2.0'
    | 'CC BY 3.0'
    | 'CC BY 4.0'
    | 'CC BY-SA 2.0'
    | 'CC BY-SA 3.0'
    | 'CC BY-SA 4.0'
    | 'CC0 1.0'
    | 'Public domain'
    | 'Pexels License'
    | 'own'
    | 'partner'
  licenseUrl?: string
  /** Commonsin kuvasivu (kuvaus, tekijä ja lisenssi alkuperäisessä muodossa). Omissa kuvissa tyhjä. */
  sourceUrl?: string
  /** Kuitti: Commonsin tiedostonimi tai oman kuvan master-tiedosto. */
  sourceId: string
  /** Kuvauspäivä YYYY-MM(-DD) lähteen mukaan. */
  taken: string
  /** Paikka lähteen kuvauksen, GPS:n tai tunnistetun kyltin mukaan. Vain paikannimi: tämä piirtyy
   *  PhotoCreditsListiin. Tyhjä, jos paikka ei ole varma. */
  place: string
  /** Sisäinen muistiinpano paikan lähteestä tai varmuudesta. EI piirretä sivulle (julkinen teksti ei ole työpäiväkirja). */
  placeNote?: string
  /** Kuitti: milloin otettu käyttöön ja hinta. */
  receipt: string
}

/**
 * Avain = tiedoston perusnimi ilman polkua, kokoa (-800/-1200) ja päätettä,
 * esim. `hero-national-parks`. Täytetään kuvanvaihdon yhteydessä.
 */
export const PHOTO_CREDITS: Record<string, PhotoCredit> = {
  'hero-home': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Landscape_towards_Pallastunturi_in_Muonio%2C_Lapland%2C_Finland%2C_2021_June.jpg', sourceId: 'Landscape towards Pallastunturi in Muonio, Lapland, Finland, 2021 June.jpg (sha1 307bd40f47671fd60b9607667c1ef1eba1ca74b3, 5000x2539)', taken: '2021-06-14', place: 'Pallastunturi, Muonio', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'hero-home-autumn': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aerial_view_towards_Paistunturi_Wilderness_Area_and_Ailikas%2C_Utsjoki%2C_Lapland%2C_Finland%2C_2021_September.jpg', sourceId: 'Aerial view towards Paistunturi Wilderness Area and Ailikas, Utsjoki, Lapland, Finland, 2021 September.jpg (sha1 cf1c393515ccf04017cbd6aa4a0b9871f63fade9, 3600x2342)', taken: '2021-09-19', place: 'Paistunturin erämaa, Utsjoki', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'hero-home-winter': { author: 'Mari Anteroinen', license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/', sourceUrl: 'https://www.pexels.com/photo/30433172/', sourceId: 'Pexels 30433172 "Snowy Winter Wonderland in Lapland, Finland" (alkuperäinen 4752x3168)', taken: '2025-01-12', place: 'Lappi', receipt: 'Pexels, otettu käyttöön 24.10.2026, 0 €, vain pienennys (1600 + 800/1200/1920/2560 avif+webp). Korvasi Ximonicin Pallastunturi 19.1.2019 -panoraaman, jonka saman päivän ruudut ovat laplandskiresortsilla ja -wellnessillä.' },
  'hero-national-parks': { author: 'Arkke', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tunturiaapa_Pyh%C3%A4tunturi.jpg', sourceId: 'Tunturiaapa Pyhätunturi.jpg (3872x2592)', taken: '2020-09-16', place: 'Tunturiaapa, Pyhä-Luosto', receipt: 'Wikimedia Commons, otettu käyttöön 24.10.2026, 0 €, vain pienennys (ei rajausta). Korvasi Ximonicin Kultakero 9/2021 -2 -kuvan, jonka saman päivän ruudut ovat laplandskiresortsilla ja -staysilla.' },
  'hero-northern-lights': { author: 'Mountain-Goat-57', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:2014-Aurora-KIlpisj%C3%A4rvi-Schweiger-2-new.jpg', sourceId: '2014-Aurora-KIlpisjärvi-Schweiger-2-new.jpg (sha1 ed2da50e502fd70f0626627ea1b21afed1429d4f, 4252x2835)', taken: '2014-01-21', place: 'Kilpisjärvi', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'hero-wildlife': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Reindeer_on_the_shoulder_of_Saana_in_Enonteki%C3%B6%2C_Lapland%2C_Finland%2C_2026_August.jpg', sourceId: 'Reindeer on the shoulder of Saana in Enontekiö, Lapland, Finland, 2026 August.jpg (sha1 6702579e373d6cd53b362f21303fd6891d3e78ca, 3600x2400)', taken: '2026-08-04', place: 'Saana, Kilpisjärvi', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'hero-hiking': { author: 'Ninara', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kiutak%C3%B6ng%C3%A4s_rapids6.jpg', sourceId: 'Kiutaköngäs rapids6.jpg (sha1 23c106f2a104b7ec4cd403635f54210c6eb7b5c1, 6241x4161)', taken: '2023-07-27', place: 'Kiutaköngäs, Oulanka, Kuusamo', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta). Korvasi Saanan pitkospuukuvan (Vesa 26.9.: ei houkuttele vaellukselle)' },
  'hero-news': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:River_Teno_near_Kuoppilasjoki,_Utsjoki,_Lapland,_Finland,_2021_September.jpg', sourceId: 'River Teno near Kuoppilasjoki, Utsjoki, Lapland, Finland, 2021 September.jpg (sha1 5c88edbb1d73bd02e96eb2443275ba4f11f98025, 5000x3333)', taken: '2021-09-19', place: 'Tenojoki, Kuoppilasjoki, Utsjoki', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta). Ninaran Kilpisjärvi-kuva siirtyi uutisjutun heroksi (Käsivarren porojen lähikuva zoomasi liikaa, Vesa)' },
  'hero-seasons': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Autumn_landscape_towards_Taivaskero_and_Pyh%C3%A4kero%2C_Muonio%2C_Lapland%2C_Finland%2C_2023_September.jpg', sourceId: 'Autumn landscape towards Taivaskero and Pyhäkero, Muonio, Lapland, Finland, 2023 September.jpg (sha1 3da131b99620b7f6b95d7ef26cd2d808a61aeb98, 6900x3610)', taken: '2023-09-14', place: 'Pallas, Muonio', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'hero-conservation': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dead_and_alive_pinetrees_of_Kivitunturi%2C_Savukoski%2C_Lapland%2C_Finland%2C_2021_June.jpg', sourceId: 'Dead and alive pinetrees of Kivitunturi, Savukoski, Lapland, Finland, 2021 June.jpg (sha1 8aa9016e3492ea4047088c65688b7a3dd58c55cf, 5000x3333)', taken: '2021-06-16', place: 'Kivitunturi, Savukoski', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'hero-freshwater': { author: 'LaplandVibes', license: 'own', sourceId: 'Juuso Lahtela, IMG_5249 (Drive: Juuson kuvat, Kemijärvi), rajaus 0,300 4032×1900', taken: '2026-09-21', place: 'Kemijärvi', receipt: 'Oma kuva, käyttöoikeus Vesa 23.9.2026 (lv_permanent_rules §37), otettu käyttöön 26.9.2026, 0 €' },
  'hero-viiankiaapa-ylhaalta': { author: 'Maanmittauslaitos', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/deed.fi', sourceUrl: 'https://www.maanmittauslaitos.fi/avoindata-lisenssi-cc40', sourceId: 'Ortokuva U4433 (2026), ETRS-TM35FIN E 491100-493500 N 7489000-7490600, rajaus 2,36:1', taken: '2026', place: 'Viiankiaapa, Sodankylä', receipt: 'Maanmittauslaitoksen avoin data (CC BY 4.0), haettu Funetin peilistä 1.12.2026, 0 €. Sisältää Maanmittauslaitoksen Ortokuva 12/2026 -aineistoa.' },
  'card-national-parks': { author: 'Arkke', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tunturiaapa_Pyh%C3%A4tunturi.jpg', sourceId: 'Tunturiaapa Pyhätunturi.jpg (3872x2592)', taken: '2020-09-16', place: 'Tunturiaapa, Pyhä-Luosto', receipt: 'Wikimedia Commons, otettu käyttöön 24.10.2026, 0 €, vain pienennys (ei rajausta). Korvasi Ximonicin Kultakero 9/2021 -2 -kuvan, jonka saman päivän ruudut ovat laplandskiresortsilla ja -staysilla.' },
  'puisto-pallas': { author: 'Petr Vodička', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pallas%CC%A0_lake.jpg', sourceId: 'Pallas̠ lake.jpg (nimessä U+0320; sha1 c9cf75151993d54d3f2f9c7441d748f46ea1206e, 1772x1162, Nikon D7000)', taken: '2015-12-06', place: 'Pallasjärvi ja Pallastunturi, Pallas-Yllästunturin kansallispuisto, Muonio', receipt: 'Wikimedia Commons, otettu käyttöön 7.12.2026 (etusivun aloituksen puistokortti), 0 €, vain pienennys 800/1200 webp+avif (ei rajausta). Tuplatarkistus 7.12.: nimi-, pikseli- ja varauskirjahaku vapaa, saman päivän sisaria 0; kuvaajan 2.12.2015 Pallastunturi.jpg on hubilla ja activitiesillä (eri päivä).' },
  'puisto-riisitunturi': { author: 'Timo Newton-Syms', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', sourceUrl: 'https://www.flickr.com/photos/timo_w2s/47397838741/', sourceId: 'Flickr 47397838741 "Riisitunturi" (ladattu suurin tarjottu koko 6143x2790, alkuperäinen 8618x3914; sha1 df3709913b313fc557c5fd2e0eae0207121d98ae)', taken: '2019-02-23', place: 'Riisitunturin laki, Riisitunturin kansallispuisto, Posio', placeNote: 'kuvaajan kuvaus "Riisitunturi National Park, Posio" ja karttapaikka 66,2230 N 28,5704 E', receipt: 'Flickr, otettu käyttöön 7.12.2026 (etusivun aloituksen puistokortti), 0 €, vain pienennys 800/1200 webp+avif (ei rajausta). Tuplatarkistus 7.12.: nimi-, pikseli- ja varauskirjahaku vapaa; saman päivän viisi ruutua eivät ole missään verkoston sivustossa; kuvaajan 28.2.2018 Riisitunturi-ruutu on activitiesillä (eri päivä).' },
  'card-northern-lights': { author: 'Martincco', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aurora_Borealis_-_polar_lights_3.jpg', sourceId: 'Aurora Borealis - polar lights 3.jpg (sha1 2e00c8917e6b3e6a8c7fbeac55a9e37e9914d7f9, 2400x1600)', taken: '2015-01-21', place: 'Inarijärvi', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys 1280x853 (ei rajausta). Korvasi Daniele57C:n kuvan Aurora ad Inari - 1.jpg, jonka sisarruutu (sama ilta 14.3.2025, sama mökki) Aurora ad Inari - 2.jpg on laplandluxuryvillasin käytössä 23.9.2026 alkaen' },
  'card-wildlife': { author: 'Ninara', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kuusamo%2C_Finland_-_Bears3.jpg', sourceId: 'Kuusamo, Finland - Bears3.jpg (sha1 4235fafea18af7ca6bde5677acd6ea8576852587, 5820x3880)', taken: '2023-07-28', place: 'Kuusamo', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'card-hiking': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oulanka_Canyon_in_Oulanka_National_Park%2C_Salla%2C_Lapland%2C_Finland%2C_2021_June.jpg', sourceId: 'Oulanka Canyon in Oulanka National Park, Salla, Lapland, Finland, 2021 June.jpg (sha1 29fea56176d20bf563d74a1fb0e5fd9f748214de, 3402x3600)', taken: '2021-06-19', place: 'Oulangan kanjoni, Salla', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'card-conservation': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rocky_boreal_forest_landscape_on_Kivitunturi%2C_Savukoski%2C_Lapland%2C_Finland%2C_2021_June.jpg', sourceId: 'Rocky boreal forest landscape on Kivitunturi, Savukoski, Lapland, Finland, 2021 June.jpg (sha1 126beaa5bb7517fac3f57e6ab9507e1eef96dc50, 5000x3309)', taken: '2021-06-16', place: 'Kivitunturi, Savukoski', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'card-midnight-sun': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Midnight_landscape_from_Oratunturi_towards_west%2C_Sodankyl%C3%A4%2C_Lapland%2C_Finland%2C_2019_June.jpg', sourceId: 'Midnight landscape from Oratunturi towards west, Sodankylä, Lapland, Finland, 2019 June.jpg (sha1 c292561d2f5cefee6dd3635660f00bb9e522e0c8, 6000x2277)', taken: '2019-06-15', place: 'Oratunturi, Sodankylä', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'card-freshwater': { author: 'LaplandVibes', license: 'own', sourceId: 'Juuso Lahtela, IMG_5249 (Drive: Juuson kuvat, Kemijärvi), rajaus 0,150 4032×2520', taken: '2026-09-21', place: 'Kemijärvi', receipt: 'Oma kuva, käyttöoikeus Vesa 23.9.2026 (lv_permanent_rules §37), otettu käyttöön 26.9.2026, 0 €' },
  'season-ruska': { author: 'LaplandVibes', license: 'own', sourceId: 'Juuso Lahtela, IMG_5231 (Drive: Juuson kuvat, Kemijärvi), rajaus 0,1750 3024×1701', taken: '2026-09-21', place: 'Kemijärvi', receipt: 'Oma kuva, käyttöoikeus Vesa 23.9.2026 (lv_permanent_rules §37), otettu käyttöön 26.9.2026, 0 €' },
  // 27.9.2026: aiempi kaamoskuva (Ximonic, Pallastunturi 20.1.2019 iltahämärä) on laplandwellnessillä 24.9. alkaen
  // ensin (yksi kuva = yksi sivusto). Saman illan saman paikan ruudut ovat sisarkuvia ⇒ tilalle eri yö ja eri paikka.
  'season-kaamos': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Light_pillars_as_seen_from_S%C3%A4rkij%C3%A4rvi_in_Muonio,_Lapland,_Finland,_2019_January.jpg', sourceId: 'Light pillars as seen from Särkijärvi in Muonio, Lapland, Finland, 2019 January.jpg (sha1 5d055b1afb01006cc1d0caa7d010f6d140e880ee, 4000x2262)', taken: '2019-01-21', place: 'Särkijärvi, Muonio', receipt: 'Wikimedia Commons, otettu käyttöön 27.9.2026, 0 €, vain pienennys 4000x2262 -> 1280x724 (ei rajausta); nimi-, tekijä-päivä- ja 64x36-pikselihaku koko verkostosta: ei muualla' },
  'season-midnight-sun': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Midnight_landscape_from_Oratunturi_towards_west%2C_Sodankyl%C3%A4%2C_Lapland%2C_Finland%2C_2019_June.jpg', sourceId: 'Midnight landscape from Oratunturi towards west, Sodankylä, Lapland, Finland, 2019 June.jpg (sha1 c292561d2f5cefee6dd3635660f00bb9e522e0c8, 6000x2277)', taken: '2019-06-15', place: 'Oratunturi, Sodankylä', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'season-spring': { author: 'Manfred Werner - Tsui', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kattaj%C3%A4rvi_Inari_Suomi_-_Finland_2013-03_014.jpg', sourceId: 'Kattajärvi Inari Suomi - Finland 2013-03 014.jpg (sha1 d0c51cdd9dae0ce599aae4dc868047dc83164df3, 3500x2333)', taken: '2013-03-12', place: 'Kattajärvi, Inari', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta). Korvasi Saana 2012 March -kuvan, joka on jo laplandweddingsin käytössä' },
  'freshwater-lakes': { author: 'Inaricity', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_view_from_Ukko.jpg', sourceId: 'A view from Ukko.jpg (sha1 4db261d4b66357c0f31bcad5ea5a3afa427bb8f7, 4000x2250)', taken: '2017-09-12', place: 'Inarijärvi', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'freshwater-mires': { author: 'LaplandVibes', license: 'own', sourceId: 'Juuso Lahtela, IMG_5244 (Drive: Juuson kuvat, Kemijärvi), rajaus 0,1600 3024×1890', taken: '2026-09-21', place: 'Kemijärvi', receipt: 'Oma kuva, käyttöoikeus Vesa 23.9.2026 (lv_permanent_rules §37), otettu käyttöön 26.9.2026, 0 €' },
  'freshwater-forests': { author: 'Ximonic (Simo Räsänen)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alajoki_towards_north_in_Inari%2C_Lapland%2C_Finland%2C_2017_November.jpg', sourceId: 'Alajoki towards north in Inari, Lapland, Finland, 2017 November.jpg (sha1 01a57f3cc6df33710b581c05d8230a4f7e76a064, 3000x2000)', taken: '2017-11-14', place: 'Alajoki, Inari', receipt: 'Wikimedia Commons, otettu käyttöön 26.9.2026, 0 €, vain pienennys (ei rajausta)' },
  'freshwater-rivers': { author: 'Ninaras', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kattilakoski_in_Juoksenki_Finland.jpg', sourceId: 'Kattilakoski in Juoksenki Finland.jpg (sha1 2e94ba0988818826b9d6c99863ccce830aebe99e, 2999x1999)', taken: '2017-07-22', place: 'Kattilakoski, Tornionjoki, Pello', receipt: 'Wikimedia Commons, otettu käyttöön 1.10.2026, 0 €, vain pienennys (ei rajausta). Korvasi oman Korpikoski-kuvan 20260721_172809, jonka saman hetken ruutu on hubin Tornio-sivulla 30.8.2026 alkaen (yksi kuva = yksi sivusto)' },
  // /northern-lights-sivun JAKOKORTIN valokuva, ei näy sivulla (27.9.2026). Sivun hero (hero-northern-lights) on
  // CC BY-SA 4.0, ja jakokortti on kuvasta tehty muunnelma (lv_permanent_rules §34.2): routes.json ogCard.hero.
  // Muut kolme BY-SA-reittikorttia (/national-parks, /wildlife, /news) tehtiin sivuston omista ei-BY-SA-kuvista
  // (hero-hiking, card-wildlife, freshwater-mires). Sivustokortin lähteet: OG_CARD_SOURCES alla.
  // Pexels ei vaadi mainintaa; kuitti silti tähän.
  'card-aurora-helukka': { author: 'Gu Bra', license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/', sourceUrl: 'https://www.pexels.com/photo/green-northern-lights-above-snow-field-16171421/', sourceId: 'Pexels 16171421 "Green Northern Lights above Snow Field" (alkuperäinen 3239x2160, sha256 ks. KUVA-INVENTAARIO §6b)', taken: '2023-04-01 (lataus Pexelsiin)', place: 'Helukka, Kolari', placeNote: 'kuvaajan oma sijaintitieto', receipt: 'Pexels, otettu käyttöön 27.9.2026, 0 €, pienennetty 1800x1200 WebP, ei rajausta. Tarkistettu 100 %:ssa: aito valokuva, ei ihmisiä eikä luettavia kylttejä (kylän valot ja auton valo kaukana). Saman illan muut ruudut (16171418/19) eivät ole verkostossa' },
  'bear-kuusamo-tree': { author: 'Piritta Paija / Bear Kuusamo', license: 'partner', sourceId: 'Bear Kuusamon toimittama kuva (kumppanimateriaali)', taken: '', place: 'Kuusamo', receipt: 'Kumppanin oma tiedosto, käytössä kumppaniartikkelissa 7/2026' },
}

/** `/images/hero-home-1200.avif?v=abc` → `hero-home` */
export function creditKey(src: string): string {
  const file = src.split('?')[0].split('/').pop() ?? ''
  return file.replace(/\.(avif|webp|jpe?g|png)$/i, '').replace(/-(800|1200|1600)$/, '')
}

export function creditFor(src: string): PhotoCredit | undefined {
  return PHOTO_CREDITS[creditKey(src)]
}

/**
 * Jakokortin (og-summer.jpg / og-winter.jpg) lähdekuvat, 27.9.2026.
 *
 * Etusivun herot ovat CC BY-SA -kuvia, ja jakokortti on kuvasta tehty muunnelma (valokuva + palkki +
 * sanamerkki), joten BY-SA ei käy sen pohjaksi (lv_permanent_rules §34.2). Sivuston muista kuvista
 * yksikään talvi- tai revontulikuva ei ole BY-SA:ton, ja kesän muut kuvat ovat Kuusamosta, syksyltä tai jo
 * toisella sivustolla, joten kortit tehdään näistä kahdesta. Ne eivät näy millään sivulla, eikä kummankaan
 * lisenssi vaadi tekijän mainintaa (Public domain, Pexels). Kytkentä: lv-opsin scripts/sivustot.json
 * `og.korttikuva` { kesa, talvi }. Älä poista tiedostoja: gate:og kaatuu, jos kortin lähdekuva puuttuu.
 */
export const OG_CARD_SOURCES: Record<'summer' | 'winter', {
  file: string
  source: string
  id: string
  url: string
  author: string
  license: string
  taken: string
  place: string
  /** Sisäinen muistiinpano paikan lähteestä tai varmuudesta. EI piirretä sivulle (julkinen teksti ei ole työpäiväkirja). */
  placeNote?: string
  retrieved: string
  priceEur: 0
  changes: string
  checks: string
}> = {
  summer: {
    file: '/images/og-source-summer-hetta-pallas-trail.jpg',
    source: 'Wikimedia Commons',
    id: 'Pyhäkero-Sioskuru.jpg (sha1 068b47d857d896a2fba90047227d8661e3253dea, 2048×1254, Canon PowerShot A75)',
    url: 'https://commons.wikimedia.org/wiki/File:Pyh%C3%A4kero-Sioskuru.jpg',
    author: 'Havesj',
    license: 'Public domain ({{PD-self}}: tekijän oma luovutus, ei nimeämisvaatimusta)',
    taken: '2005-08-02',
    place: 'Hetta–Pallas-vaellusreitti, Pyhäkeron ja Sioskurun väli (Pallas-Yllästunturin kansallispuisto, Enontekiö)',
    placeNote: 'Commonsin kuvaus ja luokat',
    retrieved: '2026-09-27',
    priceEur: 0,
    changes: 'uudelleenpakattu JPEG q88 (1 980 028 → 457 995 tavua), ei rajausta eikä pienennystä',
    checks: 'lisenssi Commonsin API:sta (PD-self, AttributionRequired false); ei ihmisiä, ei kylttejä; verkoston nimi- ja 64×36-pikselihaku 27.9.2026: ei muualla (lähin 28,6/255)',
  },
  winter: {
    file: '/images/og-source-winter-aurora-forest.jpg',
    source: 'Pexels',
    id: '36628426 (Markku, "Vibrant Aurora Borealis Over Snowy Finnish Forest", 7008×4672)',
    url: 'https://www.pexels.com/photo/vibrant-aurora-borealis-over-snowy-finnish-forest-36628426/',
    author: 'Markku (Pexels)',
    license: 'Pexels License (kaupallinen käyttö ja muokkaus sallittu, ei nimeämisvaatimusta)',
    taken: 'ladattu Pexelsiin 2026-03-18',
    place: '',
    placeNote: 'ei vahvistettu: Pexelsin kuvaus sanoo Kemi, lataajan tunnisteissa myös Rovaniemi ja Sweden ⇒ kortti eikä alt väitä paikkaa',
    retrieved: '2026-09-27',
    priceEur: 0,
    changes: 'pienennetty 7008×4672 → 2400×1600, JPEG q84, ei rajausta',
    checks: 'katsottu täydellä koolla: aito pitkä valotus (satelliitin juova, värikohina, kuuma pikseli, johdonmukainen lumi), ei ihmisiä, ei kylttejä eikä merkkejä; verkoston tunniste- ja 64×36-pikselihaku 27.9.2026: ei muualla (lähin 29,4/255)',
  },
}

/**
 * Uutisjuttujen jakokorttien omat lähdekuvat, 5.10.2026.
 *
 * Molempien juttujen herot ovat CC BY-SA 4.0 (Viiankiaapa: TuomoS, Oahujoki: Markus Säynevirta; kuitit jutun
 * meta.jsonissa), ja jakokortti on kuvasta tehty muunnelma ilman tekijää ⇒ kortille oma nimeämisvapaa kuva
 * (lv_permanent_rules §34.2). Kytkentä: jutun meta.json `ogCard.hero`; scripts/news-prerender.mjs kaataa buildin,
 * jos BY-SA-herolla ei ole omaa kortin kuvaa. Kuvat eivät näy millään sivulla. Älä poista tiedostoja.
 */
export const NEWS_OG_CARD_SOURCES: Record<string, {
  file: string
  source: string
  id: string
  url: string
  author: string
  license: string
  taken: string
  place: string
  /** Sisäinen muistiinpano paikan lähteestä tai varmuudesta. EI piirretä sivulle (julkinen teksti ei ole työpäiväkirja). */
  placeNote?: string
  retrieved: string
  priceEur: 0
  changes: string
  checks: string
}> = {
  'sakatti-mine-viiankiaapa-compensation': {
    file: '/images/og-source-news-martimoaapa.jpg',
    source: 'Wikimedia Commons',
    id: 'Martimoaapa.JPG (sha1 laskettu tiedostosta = API, 3264×2448)',
    url: 'https://commons.wikimedia.org/wiki/File:Martimoaapa.JPG',
    author: 'SeppVei',
    license: 'Public domain (tekijän oma luovutus, ei nimeämisvaatimusta)',
    taken: '2010-05-07',
    place: 'Martimoaapa, Tervola',
    placeNote: 'aapasuo Lapissa, Commonsin kuvaus; kortti ei väitä paikkaa',
    retrieved: '2026-10-05',
    priceEur: 0,
    changes: 'pienennetty 3264×2448 → 2400×1800, JPEG q86, ei rajausta',
    checks: 'lisenssi Commonsin API:sta; ei ihmisiä eikä kylttejä; verkoston nimihaku 29 repoon + 64×36-pikselihaku 8 860 kuvaan 5.10.2026: ei muualla (lähin 23,4/255)',
  },
  'wilderness-huts-tour-groups-metsahallitus': {
    file: '/images/og-source-news-piltuanjoki-hut.jpg',
    source: 'Wikimedia Commons',
    id: 'Piltuanjoki hut.JPG (sha1 = API, 3264×2448)',
    url: 'https://commons.wikimedia.org/wiki/File:Piltuanjoki_hut.JPG',
    author: 'SeppVei',
    license: 'CC0 1.0 (ei nimeämisvaatimusta)',
    taken: '2012-08-20',
    place: 'Saunakankaan autiotupa Piltuanjoella, Pudasjärvi',
    placeNote: 'Commonsin kuvaus; kortti ei väitä paikkaa',
    retrieved: '2026-10-05',
    priceEur: 0,
    changes: 'pienennetty 3264×2448 → 2400×1800, JPEG q86, ei rajausta',
    checks: 'lisenssi Commonsin API:sta; ei ihmisiä eikä kylttejä; verkoston nimihaku 29 repoon + 64×36-pikselihaku 8 860 kuvaan 5.10.2026: ei muualla (lähin 42,0/255)',
  },
}
