import SEO from '../components/SEO'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { JatkoLinkki, Loppu, Ukk } from '../components/nt'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import AffiliateCTA from '../components/AffiliateCTA'
import { useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'
import { type FaqNavKey } from '../components/FaqLinks'
import { withReferral } from '../lib/referral'

const ORG_URL = ['https://www.metsa.fi/en/', 'https://www.sll.fi/en/', 'https://wwf.fi/en/', 'https://www.samediggi.fi/?lang=en']

const CONSERVATION_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Conservation in Finnish Lapland: who protects the wilderness, and how',
  description: "Who looks after nature in Lapland and what you may do in a protected area.",
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-04-27',
  dateModified: '2026-09-26',
  mainEntityOfPage: 'https://laplandnature.com/conservation',

  image: "https://laplandnature.com/og/conservation-1200x630.jpg",
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned
// with copy.en.ts faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [[], ['nationalParks'], ['nationalParks'], ['wildlife'], []]

export default function Conservation() {
  const lang = useLang()
  const c = COPY[lang].conservation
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
        canonicalPath="/conservation"
        keywords={['lapland conservation', 'metsahallitus', 'sll finland', 'everymans right finland', 'sami parliament', 'arctic fox finland', 'lapland national parks management']}
        jsonLd={[CONSERVATION_JSONLD, faqLd]}
      />

      <HeroImage
        image="hero-conservation.webp"
        priority
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.orgsH2} johdanto={c.orgsLead} />
          <ul className="nt-ruudut nt-ruudut-4">
            {c.orgs.map((o, i) => (
              <li key={o.name}>
                <article className="ev-kortti">
                  <div className="ev-kortti-teksti">
                    <h3>{o.name}</h3>
                    <p className="ev-fakta">{o.summary}</p>
                    <p>{o.body}</p>
                    <a href={withReferral(ORG_URL[i], 'nature_conservation')} target="_blank" rel="noopener noreferrer" className="ev-linkki">
                      {c.visitSite}<Nuoli suunta="ulos" />
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.responsibilityH2} />
          <ol className="nt-periaatteet">
            {c.principles.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Ukk h2={c.faq.h2} items={c.faq.items} links={FAQ_LINKS} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Loppu
            otsikko={c.finalH2}
            teksti={c.finalLead}
            lisaa={<>
              <JatkoLinkki kevyt to={to('/wildlife')} teksti={c.crossLinks.wildlife} />
              <JatkoLinkki kevyt hub="https://laplandvibes.com" placement="conservation_hub_cta" teksti={c.crossLinks.hub} />
            </>}
          >
            <AffiliateCTA partner="hotels" sid="conservation_local_stay" destination="Inari, Finland" className="ev-nappi ev-nappi--teko">
              {c.samiVillageCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <AffiliateCTA partner="activities" sid="conservation_local_tour" destination="lappi-suomi-l2652" className="ev-nappi ev-nappi--toinen">
              {c.localTourCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <JatkoLinkki to={to('/national-parks')} teksti={c.crossLinks.parks} />
            <JatkoLinkki to={to('/freshwater')} teksti={c.crossLinks.freshwater} />
          </Loppu>
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-conservation.webp']} />
    </>
  )
}
