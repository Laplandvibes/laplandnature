import ProductRail from '../shared/ads/ProductRail'
import scandinavianoutdoorRail from '../shared/ads/rails/scandinavianoutdoor'
import scandinavianoutdoorPicks from '../shared/ads/data/scandinavianoutdoorPicks'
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
import { trackAffiliateClick } from '../lib/analytics'
import { type FaqNavKey } from '../components/FaqLinks'

const REITTIKUVAT: readonly Korttikuva[] = ['reitti-hetta-pallas', 'reitti-karhunkierros', 'reitti-saariselka', 'reitti-halti', 'reitti-pyha', 'reitti-lemmenjoki']
const TRAIL_HEADS = [
  // Sembo "Hetta" polygon = 1 property; the municipality Enontekiö = 7.
  { dest: 'Enontekiö, Finland', sid: 'trailhead_hetta' },
  { dest: 'Ruka, Finland', sid: 'trailhead_oulanka' },
  { dest: 'Saariselkä, Finland', sid: 'trailhead_saariselka' },
  { dest: 'Kilpisjärvi, Finland', sid: 'trailhead_kilpisjarvi' },
  { dest: 'Pyhä, Finland', sid: 'trailhead_pyha' },
  { dest: 'Inari, Finland', sid: 'trailhead_lemmenjoki' },
]

const HIKING_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Six hiking trails in and around Finnish Lapland: from day loops to 81 km',
  description: 'Karhunkierros, Hetta–Pallas, Halti and three more: the trails worth planning a Lapland trip around, with distance, duration and difficulty for each.',
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-04-27',
  dateModified: '2026-09-26',
  mainEntityOfPage: 'https://laplandnature.com/hiking-trails',

  image: "https://laplandnature.com/og/hiking-trails-1200x630.jpg",
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned
// with copy.en.ts faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [['nationalParks'], ['nationalParks'], [], [], ['seasons']]

export default function HikingTrails() {
  const lang = useLang()
  const c = COPY[lang].hiking
  const to = useLocalePath()
  // Puistojen nimet sivun kielellä puistosivun teksteistä (Hero 25.12.2026, kohta 16).
  const np = COPY[lang].nationalParks
  const paikat = [np.parks[1].name, np.oulanka, np.parks[0].name, COPY[lang].northernLights.spots[3].name, np.parks[4].name, np.parks[2].name]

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
        canonicalPath="/hiking-trails"
        keywords={['lapland hiking', 'karhunkierros', 'hetta pallas trail', 'halti finland', 'lemmenjoki hike', 'pyhakuru gorge']}
        jsonLd={[HIKING_JSONLD, faqLd]}
      />

      <HeroImage
        image="hero-hiking.webp"
        talvi={{ image: 'hero-hiking-winter.webp', alt: talviAlt('hiking', lang) }}
        priority
        // Kiutaköngäs (26.9.2026): keep the forest along the top edge in the wide crop, so the
        // hero reads as a trail through the woods to the rapids, not a close-up of wet rock.
        objectPosition="center 18%"
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.karhuH2} johdanto={c.karhuLead} />
          <Osuudet osuudet={c.days} />
          <Muistilista otsikko={c.differentlyH3} kohdat={c.differently} />
          <div className="nt-napit">
            <AffiliateCTA partner="hotels" sid="trip_report_ruka_post_walk" destination="Ruka, Finland" className="ev-nappi ev-nappi--teko">
              {c.rukaPostCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <AffiliateCTA partner="activities" sid="trip_report_oulanka_guided" destination="kuusamo-l113322" className="ev-nappi ev-nappi--toinen">
              {c.oulankaGuidedCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
          </div>

          {/* Scandinavian Outdoor ad — gear context after the trail walk-through
              (shared/ads; disclosure lives in the shared Footer bottom strip). */}
          <ProductRail
            partner={scandinavianoutdoorRail}
            snapshot={scandinavianoutdoorPicks}
            lang={lang}
            sid="hiking_trails_gear"
            variant="light"
            className="mt-10"
            onCtaClick={(specKey, sid, url) => trackAffiliateClick(specKey, `ad_unit:${sid}`, url)}
          />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.listH2} johdanto={c.listLead} />
          <ul className="nt-ruudut nt-ruudut-3">
            {c.trails.map((trail, i) => (
              <li key={trail.name}>
                <article className="ev-kortti">
                  <KorttiKuva nimi={REITTIKUVAT[i]} />
                  <div className="ev-kortti-teksti">
                    <h2>{trail.name}</h2>
                    <p className="nt-paikka">{paikat[i]}</p>
                    <p>{trail.description}</p>
                    <p className="ev-fakta">{[trail.distance, trail.duration, trail.difficulty].join(lang === 'ja' ? '、' : lang === 'zh-CN' ? '，' : ', ')}</p>
                    <AffiliateCTA partner="hotels" sid={TRAIL_HEADS[i].sid} destination={TRAIL_HEADS[i].dest} className="ev-linkki">
                      {c.trailheadStays}<Nuoli suunta="ulos" />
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
          <Ukk h2={c.faq.h2} items={c.faq.items} links={FAQ_LINKS} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Loppu otsikko={c.planRestH3} teksti={c.planRestLead}>
            <JatkoLinkki hub="https://laplandstays.com" placement="hiking_stays" teksti={c.crossLinks.stays} pinkki />
            <JatkoLinkki hub="https://laplandtransport.com" placement="hiking_transport" teksti={c.crossLinks.transport} />
            <JatkoLinkki to={to('/seasons')} teksti={c.crossLinks.when} />
            <JatkoLinkki to={to('/national-parks')} teksti={c.crossLinks.parks} />
          </Loppu>
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-hiking.webp', '/images/hero-hiking-winter.webp', ...REITTIKUVAT.map((n) => KORTTIKUVAT[n])]} />
    </>
  )
}
