import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import EtusivunYlaosa, { etusivunKuva } from '../components/EtusivunYlaosa'
import Retkikortit from '../components/Retkikortit'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { KORTTIKUVAT } from '../data/korttikuvat'
import { RETKET } from '../data/retkikortit'
import AffiliateCTA from '../components/AffiliateCTA'
import { PhotoCreditsList } from '../components/PhotoCredit'
import LaplandMap from '../components/LaplandMap'
import { useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'
import HomeAdSlots, { MainPartnerBanner } from '../shared/HomeAdSlots'
import { AD_SLOTS } from '../data/adSlots'
import FeaturedArticle from '../components/FeaturedArticle';
import ParkGateCabins from '../components/ParkGateCabins';
import { AppPromoHero } from '../components/AppPromo';

/**
 * Uutisosion nosto etusivulle (24.9.2026). Laiskasti ladattu ja oma .nw-juuri, jotta
 * etusivun nippu ei kanna uutisosion koodia eikä 12 kielen tekstejä; varattu korkeus
 * pitää CLS:n nollassa myös silloin kun kortit tulevat verkosta.
 */
const LatestNews = lazy(() => import('../news/LatestNews'))

const cardImages = [
  'card-national-parks.webp',
  'card-wildlife.webp',
  'card-northern-lights.webp',
  'card-hiking.webp',
  'card-conservation.webp',
  'card-midnight-sun.webp',
  'card-freshwater.webp',
]

const cardHrefs = [
  '/national-parks',
  '/wildlife',
  '/northern-lights',
  '/hiking-trails',
  '/conservation',
  '/seasons',
  '/freshwater',
]

const HOME_JSONLD = [
  {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: 'Finnish Lapland: Arctic Wilderness',
    description:
      'Finnish Lapland: 100,367 km² of arctic country, most of it above the Arctic Circle. Northern lights, seven national parks, wildlife, hiking trails and four distinct seasons.',
    touristType: ['Nature lovers', 'Hikers', 'Aurora chasers', 'Wildlife photographers'],
    url: 'https://laplandnature.com/',
    geo: { '@type': 'GeoCoordinates', latitude: 67.5, longitude: 26.0 },
    containsPlace: [
      { '@type': 'TouristAttraction', name: 'Urho Kekkonen National Park' },
      { '@type': 'TouristAttraction', name: 'Pallas-Yllästunturi National Park' },
      { '@type': 'TouristAttraction', name: 'Lemmenjoki National Park' },
      { '@type': 'TouristAttraction', name: 'Riisitunturi National Park' },
      { '@type': 'TouristAttraction', name: 'Pyhä-Luosto National Park' },
      { '@type': 'TouristAttraction', name: 'Bothnian Bay National Park' },
      { '@type': 'TouristAttraction', name: 'Salla National Park' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: 'https://laplandnature.com/',
    name: 'LaplandNature',
    publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  },
]

export default function Home() {
  const lang = useLang()
  const c = COPY[lang].home
  const to = useLocalePath()

  return (
    <>
      <SEO
        title={c.metaTitle}
        description={c.metaDescription}
        canonicalPath="/"
        keywords={['lapland nature', 'finnish lapland wilderness', 'arctic circle finland', 'lapland national parks', 'lapland northern lights', 'lapland hiking trails']}
        jsonLd={HOME_JSONLD}
      />

      <EtusivunYlaosa />

      {/* Pääkumppanipaikka heron alla vain kun se on oikeasti myyty (Vesa 25.9.2026:
          "mainos voisi hero-osion alta poistua kunnes siinä on aito mainos"). Tyhjänä
          se oli "Haluatko mainoksesi tähän?" -talon mainos sivun parhaalla paikalla. */}
      {(AD_SLOTS.mainPartner ?? AD_SLOTS.sponsors?.[0]) && (
        <MainPartnerBanner config={AD_SLOTS} locale={lang} surface="light" />
      )}

      {/* Seitsemän opasta: 4 + 3 leveämpää, rivi on aina täysi. Koko kortti on linkki. */}
      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.featured.h2} johdanto={c.featured.lead} />
          <ul className="nt-ruudut nt-ruudut-7">
            {c.featured.items.map((f, i) => (
              <li key={cardHrefs[i]}>
                <Link to={to(cardHrefs[i])} className="ev-kortti">
                  <div className="ev-kortti-kuva">
                    {/* Koonti lisää kuvan osoitteeseen ?v=, joten avif-lähteestä se pudotetaan pois. */}
                    <picture>
                      <source type="image/avif" srcSet={`/images/${cardImages[i].replace(/\.webp(\?.*)?$/, '.avif')}`} />
                      <img src={`/images/${cardImages[i]}`} alt="" aria-hidden="true" loading="lazy" decoding="async" width={1280} height={800} />
                    </picture>
                  </div>
                  <div className="ev-kortti-teksti">
                    <h3>{f.title}</h3>
                    <p>{f.blurb}</p>
                    <span className="ev-linkki">{f.cta}<Nuoli /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <p className="nt-iso-lause">{c.band.h}<b>{c.band.hHighlight}</b>{c.band.hSuffix}</p>
          <ul className="nt-luvut">
            {c.band.stats.map((x) => (
              <li key={x.primary}>
                <b>{x.value}</b>
                <span>{x.primary}</span>
                <p>{x.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Kumppanikortit (Bear Kuusamo + Aurora Holidays) sisällön ja tilastokaistan jälkeen.
          Cream-tausta → surface="light". */}
      <HomeAdSlots config={AD_SLOTS} locale={lang} surface="light" />

      <Retkikortit />

      {/* Bear Kuusamon toinen mainos (tumma AdUnit-kaista, sid home_featured_below) poistettu
          (Vesa 4.10.2026: "bear kuusamo mainos kaksi kertaa. poista alempi"): kumppanikortti A
          yllä riittää. Tilalle toimituksellinen nosto kumppanijuttuun, jonne etusivulta ei
          muuten olisi enää linkkiä. */}
      <FeaturedArticle />

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.map.h2} johdanto={c.map.lead} />
          <LaplandMap />
          <p className="nt-selite">{c.map.foot}</p>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.ctaBand.h2} johdanto={c.ctaBand.lead} />
          {/* Kolme mökkiä kansallispuistojen porteilla (1.12.2026, Vesa: "Toteuta kaikki"): ilman niitä osio oli
              pelkät kaksi nappia, ja yöportti myyntipinnat kaatoi sen joka yö 11.11. alkaen. */}
          <ParkGateCabins sid="home_cta_base" />
          <div className="nt-napit">
            <AffiliateCTA partner="hotels" sid="home_cta_base" destination="Saariselkä, Finland" className="ev-nappi ev-nappi--teko">
              {c.ctaBand.primary}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <AffiliateCTA partner="activities" sid="home_cta_activity" destination="lappi-suomi-l2652" className="ev-nappi ev-nappi--toinen">
              {c.ctaBand.secondary}<Nuoli suunta="ulos" />
            </AffiliateCTA>
          </div>
        </div>
      </section>

      <div className="nw">
        <Suspense fallback={<div style={{ minHeight: 420 }} />}>
          <LatestNews />
        </Suspense>
      </div>

      {/* Sovellusmainos sisällön jälkeen. */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AppPromoHero />
      </div>

      <PhotoCreditsList srcs={[etusivunKuva().src, ...cardImages.map((f) => `/images/${f}`), ...RETKET.map((r) => KORTTIKUVAT[`retki-${r.avain}`]), '/images/bear-kuusamo-tree.webp']} />
    </>
  )
}
