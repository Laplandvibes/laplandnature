import ProductRail, { type RailLang } from '../shared/ads/ProductRail'
import northoutdoorRail from '../shared/ads/rails/northoutdoor'
import northoutdoorPicks from '../shared/ads/data/northoutdoorPicks'
import SEO from '../components/SEO'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { JatkoLinkki, KorttiKuva, Kulku, Loppu, Ohjekortit, Ukk } from '../components/nt'
import { KORTTIKUVAT, type Korttikuva } from '../data/korttikuvat'
import AffiliateCTA from '../components/AffiliateCTA'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import { useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'
import { type FaqNavKey } from '../components/FaqLinks'
import { AppPromoAurora } from '../components/AppPromo'

const spotSids = ['aurora_spot_inari', 'aurora_spot_utsjoki', 'aurora_spot_kilpisjarvi', 'aurora_spot_enontekio']
const spotDestinations = ['Inari, Finland', 'Utsjoki, Finland', 'Kilpisjärvi, Finland', 'Enontekiö, Finland']

const NL_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Northern Lights in Finnish Lapland: where, when and how to see them',
  description: 'A practical guide to seeing the aurora borealis in Finnish Lapland: best viewing spots, season timing and viewing tips, with frequencies from the Finnish Meteorological Institute.',
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-04-27',
  dateModified: '2026-09-26',
  mainEntityOfPage: 'https://laplandnature.com/northern-lights',

  image: "https://laplandnature.com/og/northern-lights-1200x630.jpg",
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned
// with copy.en.ts faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [[], ['seasons'], [], ['seasons'], ['nationalParks']]

const PAIKKAKUVAT: readonly Korttikuva[] = ['paikka-inari', 'paikka-utsjoki', 'paikka-kilpisjarvi', 'paikka-enontekio']

export default function NorthernLights() {
  const lang = useLang()
  const c = COPY[lang].northernLights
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
        canonicalPath="/northern-lights"
        keywords={['northern lights lapland', 'aurora borealis finland', 'aurora viewing inari', 'kilpisjarvi aurora', 'lapland aurora season']}
        jsonLd={[NL_JSONLD, faqLd]}
      />

      <HeroImage
        image="hero-northern-lights.webp"
        priority
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      <section>
        <div className="ev-sisus">
          <p className="nt-kausi">{c.bestSeason} <b>{c.bestSeasonValue}</b>{c.bestSeasonSuffix.replace(/\s+·\s+/g, lang === 'ja' ? '、' : lang === 'zh-CN' ? '，' : ', ')}</p>
          {/* Appin revontuliyksikkö johdannon perään: nappi avaa appin revontulinäkymän (tämän yön todennäköisyys
              tunneittain, Kp-indeksi, pilvisyys). 🔴 Vesa 20.10.2026: "aivan liian alhaalla". */}
          <AppPromoAurora placement="aurora_intro" />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.spotsH2} johdanto={c.spotsLead} />
          <ul className="nt-ruudut nt-ruudut-4">
            {c.spots.map((spot, i) => (
              <li key={spot.name}>
                <article className="ev-kortti">
                  <KorttiKuva nimi={PAIKKAKUVAT[i]} />
                  <div className="ev-kortti-teksti">
                    <h3>{spot.name}</h3>
                    <p>{spot.description}</p>
                    <AffiliateCTA partner="hotels" sid={spotSids[i]} destination={spotDestinations[i]} className="ev-linkki">
                      {c.stays[i]}<Nuoli suunta="ulos" />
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
          <OsionOtsikko otsikko={c.tipsH2} />
          <ol className="nt-vinkit">{c.tips.map((t) => <li key={t}>{t}</li>)}</ol>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.oneNightH2} johdanto={c.oneNightLead} />
          <Kulku vaiheet={c.oneNightSteps} />
          <Ohjekortit kortit={c.cards} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Ukk h2={c.faq.h2} items={c.faq.items} links={FAQ_LINKS} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Loppu otsikko={c.finalH2} teksti={c.finalLead}>
            <AffiliateCTA partner="activities" sid="aurora_tour_cta" destination="lappi-suomi-l2652" className="ev-nappi ev-nappi--teko">
              {c.finalCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <JatkoLinkki to={to('/seasons')} teksti={c.crossLinks.aurora} />
            <JatkoLinkki to={to('/national-parks')} teksti={c.crossLinks.parks} />
            <JatkoLinkki hub="https://laplandstays.com" placement="aurora_stays" teksti={c.crossLinks.igloos} />
          </Loppu>
        </div>
      </section>
      {/* Tuoterivi sivulle jolla ei ollut yhtään mainosta (Vesa 4.9.: lisää potentiaalisille sivuille). */}
      <section className="px-4 sm:px-6 py-10">
        <div className="max-w-6xl mx-auto">
          <ProductRail partner={northoutdoorRail} snapshot={northoutdoorPicks} lang={lang as RailLang} sid="aurora_merino" variant="light" />
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-northern-lights.webp', ...PAIKKAKUVAT.map((n) => KORTTIKUVAT[n])]} />
    </>
  )
}
