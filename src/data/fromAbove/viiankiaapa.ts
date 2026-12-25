/**
 * Lappi ylhäältä: Viiankiaapa (kokeilujuttu 1.12.2026, Vesan pyyntö).
 *
 * Kuvat: public/images/from-above/viiankiaapa/<kerros>-<800|1600>.webp, tehty skriptillä
 * scripts/from-above/viiankiaapa.py (Maanmittauslaitoksen avoin data Funetin peilistä + GTK:n WMS).
 * Merkkien paikat (x, y prosentteina rajauksesta) on luettu Maanmittauslaitoksen peruskartasta 2025.
 * Mitatut luvut (kaltevuus, korkeudet) on laskettu Maanmittauslaitoksen 2 m korkeusmallista samoista rajauksista.
 *
 * Luonnos: suomi ja englanti. Muut kielet natiivikäännöksenä ennen julkaisua (_jobs/08-natiivikaannos.md).
 */

export type FaLang = 'fi' | 'en'

export interface FaContent {
  metaTitle: string
  metaDescription: string
  crumb: string
  kicker: string
  h1: string
  dek: string
  facts: { label: string; value: string }[]
  factsTitle: string
  ui: { choose: string; compare: string; left: string; right: string; closeup1: string; closeup2: string }
  layers: Record<'ilmakuva' | 'korkeus' | 'maapera' | 'korkeuserot' | 'kartta', string>
  alts: Record<string, string>
  credits: { ortho: string; dem: string; pk: string; gtk: string }
  legends: {
    korkeus: { low: string; high: string }
    korkeuserot: { low: string; high: string; note: string }
    maapera: { items: [string, string][] }
  }
  s1: { h2: string; lead: string; markers: string[]; body: string[] }
  s2: { h2: string; lead: string; markers: string[]; body: string[] }
  s3: { h2: string; lead: string; markers: string[]; body: string[]; cta: string; ctaNote: string }
  sakatti: { h2: string; body: string; link: string }
  teacher: { h2: string; tasks: string[]; use: string }
  sources: { h2: string; dataTitle: string; data: string[]; textTitle: string }
}

export const SOURCES = [
  { publisher: 'Metsähallitus', title: 'Viiankiaavan hoito- ja käyttösuunnitelma (julkaisusarja C 11, 2006)', url: 'https://julkaisut.metsa.fi/assets/pdf/lp/Csarja/c11.pdf' },
  { publisher: 'Metsähallitus', title: 'Natura 2000 -tietolomake FI1301706 Viiankiaapa', url: 'https://finland.angloamerican.com/~/media/Files/A/Anglo-American-Group-v9/Finland/yva-selostuksen-taydennysasiakirja-2023/alaliitteet-6/liite-6-liite-4-viiankiaavan-natura-alueen-tietolomake.pdf' },
  { publisher: 'Metsähallitus', title: 'Viiankiaavan luontopolku', url: 'https://www.luontoon.fi/fi/reitit/viiankiaavan-luontopolku-sodankyla-16731' },
  { publisher: 'Metsähallitus', title: 'Soidensuojelualue Viiankiaapa (retkeilyesite)', url: 'https://julkaisut.metsa.fi/wp-content/uploads/sites/2/2023/02/viiankiaapafin.pdf' },
  { publisher: 'Metsähallitus', title: 'Aapasuot: kasvien maailma (esite)', url: 'https://julkaisut.metsa.fi/wp-content/uploads/sites/2/2021/02/aapasuot_kasvit.pdf' },
  { publisher: 'Suomen Kansallinen Geologian Komitea', title: 'Geologian sanasto: jänne ja rimpi', url: 'https://www.geologia.fi/glossary/janne/' },
  { publisher: 'Geologian tutkimuskeskus', title: 'Opas 52 (2007): turpeen kertymisnopeus', url: 'https://tupa.gtk.fi/julkaisu/opas/op_052.pdf' },
  { publisher: 'Anglo American', title: 'Tietoa Sakatista', url: 'https://finland.angloamerican.com/fi-fi/tietoa-sakatista' },
  { publisher: 'Metsähallitus', title: 'Sakatin kaivoshankkeen Natura-korvaussuunnitelma ei riitä (tiedote 2.10.2026)', url: 'https://www.metsa.fi/tiedotteet/metsahallitus-sakatin-kaivoshankkeen-natura-korvaussuunnitelma-ei-riita-taysimaaraisesti-korvaamaan-kaikkia-viiankiaavan-heikennyksia/' },
]

export const DATA_LINKS = {
  mml: 'https://www.maanmittauslaitos.fi/en/opendata-licence-cc40',
  gtk: 'https://www.gtk.fi/en/open-licence/',
}

const fi: FaContent = {
  metaTitle: 'Viiankiaapa ylhäältä. Aapasuo ilmakuvassa ja kartalla',
  metaDescription:
    'Miksi Sodankylän Viiankiaapa näyttää ylhäältä sormenjäljeltä? Vertaa ilmakuvaa, peruskarttaa, korkeusmallia ja maaperäkarttaa samasta paikasta.',
  crumb: 'Viiankiaapa ylhäältä',
  kicker: 'Lappi ylhäältä',
  h1: 'Viiankiaapa ylhäältä',
  dek:
    'Sodankylän Viiankiaavalla suon pinta laskee vain noin metrin kilometrillä, ja silti vesi on järjestänyt koko suon riveihin. Kuviot näkee kunnolla vasta ylhäältä.',
  factsTitle: 'Lyhyesti',
  facts: [
    { label: 'Missä', value: 'Sodankylä, noin 15 km keskustasta koilliseen' },
    { label: 'Natura 2000 -alueen pinta-ala', value: '6 595 hehtaaria, josta aapasuota 4 950 hehtaaria' },
    { label: 'Soidensuojelualue', value: 'pääosa perustettu vuonna 1988' },
    { label: 'Turvetta', value: 'pääosin noin 2 metriä, enimmillään 4 metriä' },
    { label: 'Suon pinta merenpinnasta', value: 'noin 189–191 metriä (lähikuvan alue)' },
    { label: 'Kaltevuus lähikuvan alueella', value: 'noin 1,2 metriä kilometrillä koilliseen' },
    { label: 'Luontopolku', value: '6,3 kilometriä, suuri osa pitkospuilla' },
  ],
  ui: {
    choose: 'Valitse karttakerros',
    compare: 'Siirrä rajaa ilmakuvan ja valitun kerroksen välillä',
    left: 'Ilmakuva',
    right: 'Valittu',
    closeup1: 'Lähikuva 1',
    closeup2: 'Lähikuva 2',
  },
  layers: { ilmakuva: 'Ilmakuva', korkeus: 'Korkeus', maapera: 'Maaperä', korkeuserot: 'Korkeuserot', kartta: 'Kartta' },
  alts: {
    'yleis-ilmakuva': 'Ilmakuva Viiankiaavasta: tumma, kuvioitu suo Kitisen joen ja metsäisten vaarojen välissä.',
    'yleis-korkeus': 'Korkeusmalli samasta alueesta: suo on matalassa altaassa, vaarat nousevat sen reunoilla.',
    'yleis-maapera': 'Maaperäkartta samasta alueesta: lähes koko suo on paksua turvetta, joen varressa hiekkaa ja soraa.',
    'kuvio-ilmakuva': 'Lähikuva aapasuosta: vaaleat, mutkittelevat jänteet ja niiden välissä tummat, märät rimmet.',
    'kuvio-korkeuserot': 'Korkeuserokuva samasta kohdasta: jänteet näkyvät ruskeina harjanteina, rimmet sinisinä painanteina.',
    'kuvio-kartta': 'Peruskartta samasta kohdasta: suo on piirretty vaakaviivoituksella.',
    'polku-ilmakuva': 'Ilmakuva luontopolun alueelta: pitkospuut näkyvät ohuena viivana suon poikki Viiankijärven rannalle.',
    'polku-kartta': 'Peruskartta luontopolun alueelta: pitkospuut, kota, laavu ja lintutorni karttamerkkeinä.',
  },
  credits: {
    ortho: 'Ilmakuva: Maanmittauslaitos 2026, CC BY 4.0',
    dem: 'Korkeusmalli 2 m: Maanmittauslaitos, CC BY 4.0',
    pk: 'Peruskartta: Maanmittauslaitos 2025, CC BY 4.0',
    gtk: 'Maaperä 1:200 000: GTK, CC BY 4.0',
  },
  legends: {
    korkeus: { low: 'noin 182 m', high: 'yli 240 m' },
    korkeuserot: { low: 'painanne (rimpi)', high: 'koholla (jänne)', note: 'Värit näyttävät vain paikalliset erot. Ne ovat tällä kohtaa alle puoli metriä.' },
    maapera: {
      items: [
        ['#D2D2D2', 'Paksu turvekerros, yleensä yli 60 cm'],
        ['#F5DCB4', 'Sekalajitteinen maa: kiviä, soraa, hiekkaa ja hienoainesta sekaisin'],
        ['#73B273', 'Karkearakeinen maa: hiekkaa ja soraa'],
        ['#E16464', 'Kalliota'],
      ],
    },
  },
  s1: {
    h2: 'Koko suo yhdellä silmäyksellä',
    lead:
      'Yleiskuva kattaa noin 11 × 12,5 kilometrin alueen. Valitse kerros ja siirrä rajaa: sama maasto näyttää jokaisessa kerroksessa eri asian.',
    markers: [
      'Kitinen, suon länsipuolella virtaava joki.',
      'Viiankijärvi. Sen länsirannalla on kota, ja luontopolku kulkee sen ohi.',
      'Lintutorni. Sinne vie luontopolun sivupolku.',
      'Särkivaara. Sen laki on noin 287 metrin korkeudella, lähes sata metriä suon pintaa ylempänä.',
      'Ojitettua suota Alajoen itäpuolella. Suorat ojat ja lohkot erottuvat jänteiden rinnalla.',
    ],
    body: [
      'Ilmakuvassa suo on tumma ja kuvioitu, ja sen keskellä on puustoisia saarekkeita. Korkeusmallissa näkyy, miksi suo on juuri tässä: se täyttää laakean altaan, jonka reunoilla vaarat nousevat.',
      'Maaperäkartta kertoo, mitä pinnan alla on. Harmaa tarkoittaa yli 60 sentin turvekerrosta, ja sitä on lähes koko suon alalla. Metsähallituksen hoitosuunnitelman mukaan turvetta on pääosin noin kaksi metriä ja syvimmillään neljä. Suo syntyi, kun jääkauden jälkeen syntynyt järviallas kasvoi vähitellen umpeen.',
    ],
  },
  s2: {
    h2: 'Sormenjälki lähempää',
    lead:
      'Lähikuva on 2,4 × 1,6 kilometriä suon eteläosasta. Vaaleat, mutkittelevat juovat ovat jänteitä, tummat alueet niiden välissä rimpiä.',
    markers: [
      'Jänne: pitkä ja kapea mätäsvyö, rimpeä kuivempi. Ilmakuvassa sen päällä erottuu yksittäisiä pieniä puita.',
      'Rimpi: vetinen painanne jänteiden välissä, suon keskipintaa alempana.',
      'Lampi suon keskellä.',
      'Puustoisia saarekkeita. Korkeusmallissa ne erottuvat suon pintaa korkeampina.',
    ],
    body: [
      'Maanmittauslaitoksen korkeusmallin mukaan suon pinta laskee tällä kohtaa noin 1,2 metriä kilometrillä kohti koillista. Se on niin loiva, ettei sitä huomaa suolla kävellessä, mutta vesi huomaa. Jänteet kulkevat lähes poikittain tähän suuntaan nähden, kuin portaat. Juuri niin jänteet aapasuolla asettuvat: poikittain veden valumissuuntaan, ja ne patoavat vettä taakseen rimpiin.',
      'Viiankiaavan Natura-tietolomakkeen mukaan jänteet jatkuvat täällä katkeamatta kilometrien matkan, ja rimmet ovat pitkiä ja leveitä. Suon reunoilla kuvio on heikoimmin kehittynyt, ja sen näkee yleiskuvastakin.',
      'Korkeuserokuvassa jänteet näkyvät ruskeina harjanteina ja rimmet sinisinä painanteina. Ero on tällä kohtaa alle puoli metriä. Peruskartassa sama alue on pelkkää suoviivoitusta, eikä kartasta näe kuviota lainkaan.',
    ],
  },
  s3: {
    h2: 'Näin näet sen itse',
    lead:
      'Toinen lähikuva näyttää suon pohjoisosan, jossa kulkee merkitty luontopolku. Pitkospuut näkyvät ilmakuvassakin ohuena viivana.',
    markers: [
      'Polun lähtöpaikka ja pieni pysäköintialue tien varressa.',
      'Pitkospuut suon poikki. Kartassa ne on merkitty ristiviivalla.',
      'Kota Viiankijärven rannalla.',
      'Laavu.',
      'Lintutorni.',
    ],
    body: [
      'Polun lähtöpaikalle on Sodankylän keskustasta 25 kilometriä, ja pysäköintialueelle mahtuu 3–4 autoa. Reitti on 6,3 kilometriä pitkä ja helppo, ja suuri osa siitä kulkee pitkospuilla. Noin 4 kilometrin rengas sopii lyhyeksi päiväretkeksi, ja sivupolku vie lintutornille.',
      'Pitkospuilta jänteet ja rimmet näkyvät maan tasalta: jänne on kuivempi mätäsvyö, rimpi se, jossa vesi kimaltaa. Reitillä ei ole talvikunnossapitoa eikä jäteastioita, joten vie roskat mennessäsi.',
      'Karttakerrokset on koottu samasta rajauksesta. Ilmakuva ja peruskartta ovat Maanmittauslaitoksen avointa aineistoa, korkeusmalli 2 metriä ja maaperäkartta GTK:n aineistoa. Korkeuserot on laskettu korkeusmallista, ja merkkien paikat on luettu peruskartasta. Luontopolku on 6,3 kilometriä pitkä, ja suuri osa siitä kulkee pitkospuilla. Lintutornille johtaa sivupolku. Aineistot on haettu joulukuussa 2026, ja ne havainnollistavat suon rakennetta. Maastossa tarvitset erillisen kartan.',
    ],
    cta: 'Katso majoitus Sodankylästä',
    ctaNote: 'Sodankylästä on luontopolulle 25 kilometriä.',
  },
  sakatti: {
    h2: 'Turpeen alla on malmio',
    body:
      'Suojelualueen länsireunalla, turpeen ja moreenin alla, on Sakatin esiintymä, joka löydettiin vuonna 2009. Siinä on kuparia, nikkeliä ja kobolttia sekä platinaa, palladiumia, kultaa ja hopeaa. AA Sakatti Mining suunnittelee kaivosta, ja Metsähallituksen ja Lupa- ja valvontaviraston mukaan kaivos heikentäisi suon suojeltuja luontotyyppejä. Poikkeamisesta Natura-suojelusta päättää valtioneuvosto.',
    link: 'Lue tuorein tilanne uutisestamme',
  },
  teacher: {
    h2: 'Opettajalle',
    tasks: [
      'Etsi lähikuvasta yksi jänne ja yksi rimpi. Mistä tunnistat, kumpi on märempi?',
      'Korkeusmallin mukaan suo laskee koilliseen. Piirrä ilmakuvaan nuoli veden kulkusuunnasta. Miten jänteet asettuvat nuoleen nähden?',
      'Vertaa yleiskuvan luonnontilaista suota Alajoen itäpuolen ojitettuun suohon. Mitä ojitus muuttaa?',
      'Aapasoilla turvetta on kertynyt viimeisen tuhannen vuoden aikana keskimäärin puoli millimetriä vuodessa. Kuinka monta vuotta kahden metrin turvekerroksen kertyminen kestäisi tällä tahdilla?',
    ],
    use: 'Saat käyttää tämän sivun karttakuvia opetuksessa, kun mainitset lähteen: LaplandNature, aineistot Maanmittauslaitos ja GTK.',
  },
  sources: {
    h2: 'Lähteet ja aineistot',
    dataTitle: 'Karttakerrokset',
    data: [
      'Sisältää Maanmittauslaitoksen Ortokuva-, Korkeusmalli 2 m- ja Peruskarttarasteri-aineistoja 12/2026 (CC BY 4.0).',
      'GTK Avoin lisenssi Nimeä CC 4.0, sisältää GTK:n Maaperä 1:200 000 -aineistoa, irrotettu 1.12.2026 GTK:n karttapalvelusta. Värejä on vaalennettu ja kartta on yhdistetty varjostettuun korkeusmalliin.',
      'Korkeuserokuva ja kaltevuus on laskettu korkeusmallista. Merkkien paikat on luettu peruskartasta.',
    ],
    textTitle: 'Tekstin lähteet',
  },
}

const en: FaContent = {
  metaTitle: 'Viiankiaapa from Above. An Aapa Mire in Photo, Map and Lidar',
  metaDescription:
    "Why does Viiankiaapa in Sodankylä look like a fingerprint from above? Compare an aerial photo, topographic map, lidar relief and soil map of the same spot.",
  crumb: 'Viiankiaapa from above',
  kicker: 'Lapland from above',
  h1: 'Viiankiaapa from above',
  dek:
    'At Viiankiaapa in Sodankylä the surface drops only about a metre per kilometre, yet water has arranged the whole mire into rows. You only see the pattern properly from above.',
  factsTitle: 'At a glance',
  facts: [
    { label: 'Where', value: 'Sodankylä, about 15 km north-east of the centre' },
    { label: 'Natura 2000 site area', value: '6,595 hectares, of which aapa mire 4,950 hectares' },
    { label: 'Mire conservation area', value: 'main part established in 1988' },
    { label: 'Peat', value: 'mostly about 2 metres, up to 4 metres' },
    { label: 'Mire surface above sea level', value: 'about 189–191 metres (close-up area)' },
    { label: 'Slope in the close-up area', value: 'about 1.2 metres per kilometre, towards the north-east' },
    { label: 'Nature trail', value: '6.3 kilometres, much of it on duckboards' },
  ],
  ui: {
    choose: 'Choose a map layer',
    compare: 'Move the divider between the aerial photo and the chosen layer',
    left: 'Aerial photo',
    right: 'Chosen layer',
    closeup1: 'Close-up 1',
    closeup2: 'Close-up 2',
  },
  layers: { ilmakuva: 'Aerial photo', korkeus: 'Elevation', maapera: 'Soil', korkeuserot: 'Relief', kartta: 'Map' },
  alts: {
    'yleis-ilmakuva': 'Aerial photo of Viiankiaapa: a dark, patterned mire between the Kitinen river and forested hills.',
    'yleis-korkeus': 'Elevation model of the same area: the mire lies in a shallow basin with hills rising at its edges.',
    'yleis-maapera': 'Soil map of the same area: almost the whole mire is thick peat, with sand and gravel along the river.',
    'kuvio-ilmakuva': 'Close-up of the aapa mire: pale, winding strings with dark, wet flarks between them.',
    'kuvio-korkeuserot': 'Relief image of the same spot: strings show as brown ridges, flarks as blue hollows.',
    'kuvio-kartta': 'Topographic map of the same spot: the mire is drawn with horizontal hatching.',
    'polku-ilmakuva': 'Aerial photo of the nature trail area: the duckboards show as a thin line across the mire to Lake Viiankijärvi.',
    'polku-kartta': 'Topographic map of the trail area: duckboards, hut, lean-to shelter and bird tower as map symbols.',
  },
  credits: {
    ortho: 'Aerial photo: National Land Survey of Finland 2026, CC BY 4.0',
    dem: 'Elevation model 2 m: National Land Survey of Finland, CC BY 4.0',
    pk: 'Topographic map: National Land Survey of Finland 2025, CC BY 4.0',
    gtk: 'Soil 1:200,000: Geological Survey of Finland, CC BY 4.0',
  },
  legends: {
    korkeus: { low: 'about 182 m', high: 'over 240 m' },
    korkeuserot: { low: 'hollow (flark)', high: 'raised (string)', note: 'The colours show local differences only. Here they are less than half a metre.' },
    maapera: {
      items: [
        ['#D2D2D2', 'Thick peat, usually more than 60 cm'],
        ['#F5DCB4', 'Mixed soil: stones, gravel, sand and fines together'],
        ['#73B273', 'Coarse soil: sand and gravel'],
        ['#E16464', 'Bedrock'],
      ],
    },
  },
  s1: {
    h2: 'The whole mire at a glance',
    lead:
      'The overview covers about 11 × 12.5 kilometres. Pick a layer and move the divider: the same ground tells a different story in each layer.',
    markers: [
      'The Kitinen, the river west of the mire.',
      'Lake Viiankijärvi. There is a hut on its west shore, and the nature trail passes it.',
      'Bird tower, reached by a side path of the nature trail.',
      'Särkivaara hill. Its top is about 287 metres above sea level, nearly a hundred metres above the mire.',
      'Drained mire east of the Alajoki river. Straight ditches and blocks stand out next to the strings.',
    ],
    body: [
      'In the aerial photo the mire is dark and patterned, with wooded islands in the middle. The elevation model shows why the mire is right here: it fills a shallow basin with hills rising around it.',
      "The soil map shows what lies beneath. Grey means a peat layer thicker than 60 cm, and it covers almost the whole mire. According to Metsähallitus' management plan, the peat is mostly about two metres deep and four at most. The mire formed as a lake basin left after the Ice Age slowly filled in.",
    ],
  },
  s2: {
    h2: 'The fingerprint up close',
    lead:
      'The close-up is 2.4 × 1.6 kilometres from the southern part of the mire. The pale, winding lines are strings, the dark areas between them are flarks.',
    markers: [
      'String: a long, narrow belt of hummocks, drier than the flark. In the aerial photo you can pick out single small trees on it.',
      'Flark: a waterlogged hollow between the strings, lower than the average surface of the mire.',
      'A pond in the middle of the mire.',
      'Wooded islands. In the elevation model they stand higher than the mire surface.',
    ],
    body: [
      "According to the National Land Survey's elevation model, the mire surface here drops about 1.2 metres per kilometre towards the north-east. You would not notice it walking on the mire, but the water does. The strings run almost across that direction, like steps. That is how strings sit on an aapa mire: across the direction the water drains, damming water into the flarks behind them.",
      "Viiankiaapa's Natura 2000 data form says the strings here run unbroken for kilometres and the flarks are long and wide. The pattern is weakest at the edges of the mire, and you can see that in the overview too.",
      'In the relief image the strings show as brown ridges and the flarks as blue hollows. Here the difference is less than half a metre. On the topographic map the same area is plain mire hatching, and the pattern does not show at all.',
    ],
  },
  s3: {
    h2: 'See it for yourself',
    lead:
      'The second close-up shows the northern part of the mire, where a marked nature trail runs. The duckboards show even in the aerial photo, as a thin line.',
    markers: [
      'Trailhead and a small car park by the road.',
      'Duckboards across the mire. On the map they are drawn as a line with crosses.',
      'Hut on the shore of Lake Viiankijärvi.',
      'Lean-to shelter.',
      'Bird tower.',
    ],
    body: [
      'The trailhead is 25 kilometres from the centre of Sodankylä, and the car park takes 3–4 cars. The trail is 6.3 kilometres long and easy, much of it on duckboards. A loop of about 4 kilometres suits a short day trip, and a side path leads to the bird tower.',
      'From the duckboards you see strings and flarks at ground level: the string is the drier belt of hummocks, the flark is where water glints. The trail has no winter maintenance and no bins, so take your rubbish with you.',
      'The layers cover the same area. The aerial photo and topographic map are open data from the National Land Survey of Finland, the 2 m elevation model and soil map are from GTK. Height differences are calculated from the elevation model, and the marker positions are read from the topographic map. The nature trail is 6.3 kilometres long, and much of it runs on duckboards. A side path leads to the bird tower. The data was retrieved in December 2026 and illustrates the structure of the mire. On the ground you need a separate map.',
    ],
    cta: 'See places to stay in Sodankylä',
    ctaNote: 'The trailhead is 25 kilometres from Sodankylä.',
  },
  sakatti: {
    h2: 'An ore deposit under the peat',
    body:
      'At the western edge of the protected area, under the peat and till, lies the Sakatti deposit, discovered in 2009. It holds copper, nickel and cobalt as well as platinum, palladium, gold and silver. AA Sakatti Mining plans a mine, and according to Metsähallitus and the Permit and Supervision Agency it would degrade the protected habitats of the mire. The Finnish Government decides whether the Natura protection can be overridden.',
    link: 'Read the latest in our news story',
  },
  teacher: {
    h2: 'For teachers',
    tasks: [
      'Find one string and one flark in the close-up. How can you tell which one is wetter?',
      'The elevation model says the mire slopes to the north-east. Draw an arrow on the aerial photo for the direction the water moves. How do the strings sit in relation to the arrow?',
      'Compare the natural mire in the overview with the drained mire east of the Alajoki river. What does draining change?',
      'On aapa mires, peat has built up by an average of half a millimetre a year over the last thousand years. At that rate, how many years would a two-metre peat layer take to form?',
    ],
    use: 'You may use the map images on this page in teaching, as long as you credit the source: LaplandNature, data from the National Land Survey of Finland and the Geological Survey of Finland.',
  },
  sources: {
    h2: 'Sources and data',
    dataTitle: 'Map layers',
    data: [
      'Contains data from the National Land Survey of Finland Orthophotos, Elevation model 2 m and Topographic map raster, 12/2026 (CC BY 4.0).',
      'GTK Open Licence CC BY 4.0, contains data from the Geological Survey of Finland Superficial deposits 1:200 000, extracted 1 December 2026 from the GTK map service. Colours lightened and combined with a shaded elevation model.',
      'The relief image and slope are calculated from the elevation model. Marker positions are read from the topographic map.',
    ],
    textTitle: 'Text sources',
  },
}

export const VIIANKIAAPA: Record<FaLang, FaContent> = { fi, en }

/** Merkkien paikat (% rajauksesta). Järjestys = tekstien järjestys yllä. */
export const MARKERS = {
  s1: [ [20.8, 44.0], [43.2, 21.6], [48.6, 35.4], [92.3, 30.4], [90.8, 85.5] ] as [number, number][],
  s1Areas: { closeup1: [41.8, 59.2, 63.6, 72.0], closeup2: [24.1, 20.0, 54.1, 37.6] } as Record<string, [number, number, number, number]>,
  s2: [ [43.75, 53.3], [46.9, 59.7], [58.1, 24.8], [35.0, 6.6] ] as [number, number][],
  s3: [ [11.5, 4.5], [47.9, 42.7], [55.5, 18.2], [82.1, 64.7], [77.3, 88.2] ] as [number, number][],
}
