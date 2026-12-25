import SEO from '../components/SEO'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { JatkoLinkki, KorttiKuva, Loppu, Muistilista, Osuudet, Ukk } from '../components/nt'
import { KORTTIKUVAT, type Korttikuva } from '../data/korttikuvat'
import AffiliateCTA from '../components/AffiliateCTA'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import { useLang, useLocalePath } from '../i18n/useLang'
import { talviAlt } from '../lib/talviAlt'
import { COPY } from '../locales/copy'
import { type FaqNavKey } from '../components/FaqLinks'

const PUISTOKUVAT: readonly Korttikuva[] = ['puisto-urho-kekkonen', 'puisto-pallas-yllas', 'puisto-lemmenjoki', 'puisto-riisitunturi', 'puisto-pyha-luosto', 'puisto-perameri', 'puisto-salla']
const PARK_SIDS = ['park_gateway_saariselka', 'park_gateway_muonio', 'park_gateway_inari', 'park_gateway_posio', 'park_gateway_pyha_luosto', 'park_gateway_kemi', 'park_gateway_salla']
const PARK_DESTS = ['Saariselkä, Finland', 'Muonio, Finland', 'Inari, Finland', 'Posio, Finland', 'Pyhä, Finland', 'Kemi, Finland', 'Salla, Finland']

const PARKS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Seven National Parks in Finnish Lapland: a hiker\'s overview',
  description: 'Urho Kekkonen, Pallas-Yllästunturi, Lemmenjoki, Riisitunturi, Pyhä-Luosto, Bothnian Bay and Salla: what makes each Lapland national park distinctive, with gateway villages and best season.',
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-04-27',
  dateModified: '2026-12-25',
  mainEntityOfPage: 'https://laplandnature.com/national-parks',

  image: "https://laplandnature.com/og/national-parks-1200x630.jpg",
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned
// with copy.en.ts faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [[], [], ['conservation'], ['seasons'], []]

export default function NationalParks() {
  const lang = useLang()
  const c = COPY[lang].nationalParks
  const to = useLocalePath()

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  return (
    <>
      <SEO
        title={c.metaTitle}
        description={c.metaDescription}
        canonicalPath="/national-parks"
        keywords={['lapland national parks', 'urho kekkonen national park', 'pallas yllastunturi', 'lemmenjoki', 'riisitunturi', 'pyha luosto', 'salla national park', 'bothnian bay national park']}
        jsonLd={[PARKS_JSONLD, faqLd]}
      />

      <HeroImage
        image="hero-national-parks.webp"
        talvi={{ image: 'hero-national-parks-winter.webp', alt: talviAlt('nationalParks', lang) }}
        priority
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      <section>
        <div className="ev-sisus">
          <ul className="nt-ruudut nt-ruudut-7">
            {c.parks.map((park, i) => (
              <li key={park.name}>
                <article className="ev-kortti">
                  <KorttiKuva nimi={PUISTOKUVAT[i]} />
                  <div className="ev-kortti-teksti">
                    <h2>{park.name}</h2>
                    <p>{park.description}</p>
                    <p><b>{c.weThere}</b> {park.visited}</p>
                    <AffiliateCTA partner="hotels" sid={PARK_SIDS[i]} destination={PARK_DESTS[i]} className="ev-linkki">
                      {c.stayNearby}<Nuoli suunta="ulos" />
                    </AffiliateCTA>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.hettaH2} johdanto={c.hettaLead} />
          <Osuudet osuudet={c.days} />
          <Muistilista otsikko={c.differentlyH3} kohdat={c.differently} />
          <div className="nt-napit">
            <AffiliateCTA partner="hotels" sid="parks_hetta_pre_walk" destination="Enontekiö, Finland" className="ev-nappi ev-nappi--teko">
              {c.preWalkCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <AffiliateCTA partner="hotels" sid="parks_pallas_post_walk" destination="Muonio, Finland" className="ev-nappi ev-nappi--toinen">
              {c.postWalkCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
          </div>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Ukk h2={c.faq.h2} items={c.faq.items} links={FAQ_LINKS} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Loppu otsikko={c.crossH3} teksti={c.crossLead}>
            <JatkoLinkki hub="https://laplandstays.com" placement="parks_stays" teksti={c.crossLinks.stays} pinkki />
            <JatkoLinkki to={to('/hiking-trails')} teksti={c.crossLinks.trails} />
            <JatkoLinkki to={to('/wildlife')} teksti={c.crossLinks.wildlife} />
            <JatkoLinkki to={to('/seasons')} teksti={c.crossLinks.season} />
          </Loppu>
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-national-parks.webp', '/images/hero-national-parks-winter.webp', ...PUISTOKUVAT.map((n) => KORTTIKUVAT[n])]} />
    </>
  )
}
