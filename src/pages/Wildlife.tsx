import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SEO from '../components/SEO'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { JatkoLinkki, KorttiKuva, Kulku, Loppu, Ohjekortit, Ukk } from '../components/nt'
import { KORTTIKUVAT, type Korttikuva } from '../data/korttikuvat'
import AffiliateCTA from '../components/AffiliateCTA'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import { useLang, useLocalePath } from '../i18n/useLang'
import { talviAlt } from '../lib/talviAlt'
import { COPY } from '../locales/copy'
import { type FaqNavKey } from '../components/FaqLinks'
import AdUnit from '../shared/ads/AdUnit'
import bearKuusamoAd from '../shared/ads/advertisers/bearkuusamo'
import { trackPartnerClick } from '../lib/analytics'

const ELAINKUVAT: readonly Korttikuva[] = ['elain-poro', 'elain-naali', 'elain-karhu', 'elain-ahma', 'elain-tunturipollo', 'elain-laulujoutsen']

const ANIMAL_LATIN = [
  'Rangifer tarandus',
  'Vulpes lagopus',
  'Ursus arctos',
  'Gulo gulo',
  'Bubo scandiacus',
  'Cygnus cygnus',
]

/**
 * Uhanalaisuusmerkin väri lajin JÄRJESTYKSEN mukaan, ei tekstin (25.9.2026).
 * Tekstihaku ei tuntenut suomen "Äärimmäisen uhanalainen" -muotoa, joten naalin
 * merkki näkyi suomeksi vihreänä kuin "Yleinen" laji, ja "Erittäin uhanalainen"
 * (= EN) sai äärimmäisen uhanalaisen (CR) värin. Järjestys = copy.*.ts animals[]:
 * poro, naali, karhu, ahma, tunturipöllö, laulujoutsen. Luokat: Suomen lajien
 * uhanalaisuus 2019 (Punainen kirja).
 */
const STATUS_TONE = [
  'bg-[#DCE9F7] text-[#002F6C]', // poro: yleinen
  'bg-[#FCE7F3] text-[#9D174D]', // naali: CR
  'bg-[#FCE7F3] text-[#9D174D]', // karhu: NT
  'bg-[#FCE7F3] text-[#9D174D]', // ahma: EN
  'bg-[#FCE7F3] text-[#9D174D]', // tunturipöllö: CR (pesimälaji)
  'bg-[#DCE9F7] text-[#002F6C]', // laulujoutsen: kansallislintu
]

const W_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Wildlife of Finnish Lapland: six iconic arctic species',
  description: 'Reindeer, brown bear, wolverine, arctic fox and more: the wildlife you can realistically encounter (or hope to glimpse) across Finnish Lapland\'s wilderness.',
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-04-27',
  dateModified: '2026-09-26',
  mainEntityOfPage: 'https://laplandnature.com/wildlife',

  image: "https://laplandnature.com/og/wildlife-1200x630.jpg",
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned
// with copy.en.ts faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [['seasons'], [], ['conservation'], [], []]

export default function Wildlife() {
  const lang = useLang()
  const c = COPY[lang].wildlife
  const bk = COPY[lang].bearKuusamo
  const to = useLocalePath()
  // LV Media inventory (paid placements) ships only on fi/en/sv — shared/adSlotsCopy.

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
        canonicalPath="/wildlife"
        keywords={['lapland wildlife', 'finnish lapland animals', 'lapland reindeer', 'lapland bear watching', 'arctic fox finland', 'wolverine lapland']}
        jsonLd={[W_JSONLD, faqLd]}
      />

      {/* Poro seisoo kuvassa keskellä: teksti ylös, jotta eläin jää näkyviin sen alle. */}
      <HeroImage
        image="hero-wildlife.webp"
        talvi={{ image: 'hero-wildlife-winter.webp', alt: talviAlt('wildlife', lang) }}
        priority
        objectPosition="center 35%"
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      {/* Bear Kuusamo — PAID PARTNER placement (flat fee, not affiliate/commission).
          Sits immediately under the hero, full content width (matches the animal
          grid below), so it is the first thing a bear-watching visitor sees
          (Vesa 2026-07-25). Locale-gated to fi/en/sv like all LV Media inventory:
          without this the AdUnit's `en` fallback would show an English ad on
          /de, /ja etc.
          🔴 CONTRAST RULE (Vesa 2026-07-25): a paid ad must STAND OUT, never blend
          into the page. This page is cream, so the unit sits in a full-width
          deep-night band — the band itself is the visual break — and uses the
          `dark` variant (which is a translucent glass card, only legible on a dark
          surface) plus the white Bear wordmark. Do NOT switch this to `light`:
          a white card on a cream page disappears. */}
      {/* Maksettu kumppanimainos näkyy KAIKILLA 12 kielellä (Vesa 2026-07-30):
          speksi kantaa nyt täydet käännökset, joten kieliporttia ei tarvita. */}
      {(
        <section className="mt-8 sm:mt-10 mb-12 sm:mb-16 py-10 sm:py-12 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <AdUnit
              spec={bearKuusamoAd}
              sid="wildlife_hero_below"
              lang={lang}
              variant="light"
              imageSrc="/images/hero-bear-kuusamo.webp"
              articleHref={to('/bear-kuusamo/')}
              onArticleClick={(_k, sid) => trackPartnerClick(`ad_article:${sid}`)}
              onCtaClick={(_specKey, sid) => trackPartnerClick(`ad_unit:${sid}`)}
            />
          </div>
        </section>
      )}

      <section>
        <div className="ev-sisus">
          <ul className="nt-ruudut nt-ruudut-3">
            {c.animals.map((animal, i) => (
              <li key={animal.name}>
                <article className="ev-kortti">
                  <KorttiKuva nimi={ELAINKUVAT[i]} />
                  <div className="ev-kortti-teksti">
                    <h2>{animal.name}</h2>
                    <p className="nt-paikka">{ANIMAL_LATIN[i]}</p>
                    <p>{animal.description}</p>
                    <span className={`nt-merkki ${STATUS_TONE[i] ?? ''}`}>{animal.status}</span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.bearH2} />
          <div className="nt-teksti">{c.bearBody.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="nt-napit">
            {/* Bear hides = PAID partner category (Bear Kuusamo, Vesa 2026-07-25): this CTA goes to our own partner feature,
                whose tracked links book directly with Bear Kuusamo. Never restore a GYG search on a bear CTA. */}
            <Link to={to('/bear-kuusamo/')} className="ev-nappi ev-nappi--teko">{c.browseHidesCta}<Nuoli /></Link>
            <AffiliateCTA partner="hotels" sid="wildlife_kuusamo_base" destination="Kuusamo, Finland" className="ev-nappi ev-nappi--toinen">
              {c.preNightCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
          </div>

          {/* Partner feature: Bear Kuusamo (commercial partnership) */}
          <Link
            to={to('/bear-kuusamo/')}
            className="mt-8 group flex flex-col sm:flex-row items-stretch rounded-2xl border border-[#B4C7DD] bg-cream overflow-hidden hover:border-aurora-green/40 hover:shadow-md transition-all"
          >
            <div className="relative sm:w-52 shrink-0 aspect-[16/10] sm:aspect-auto overflow-hidden">
              <img
                src="/images/bear-kuusamo-tree.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                width={1280}
                height={543}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex-1">
              <p className="text-sm font-semibold mb-2" style={{ color: '#002F6C' }}>{bk.wildlifeCardKicker}</p>
              <h3 className="font-heading text-2xl text-deep-night tracking-wide mb-2 leading-tight">{bk.wildlifeCardTitle}</h3>
              <p className="text-[#334155] text-base leading-relaxed mb-3">{bk.wildlifeCardBody}</p>
              <span className="inline-flex items-center gap-1.5 text-vibe-pink font-semibold text-base">
                {bk.wildlifeCardCta}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.bearNightH2} johdanto={c.bearNightLead} />
          <Kulku vaiheet={c.bearNightSteps} />
          <Ohjekortit kortit={c.cards} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Loppu otsikko={c.finalH2} teksti={c.finalLead}>
            <AffiliateCTA partner="activities" sid="wildlife_tour_cta" destination="lappi-suomi-l2652" className="ev-nappi ev-nappi--teko">
              {c.finalCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <JatkoLinkki to={to('/conservation')} teksti={c.crossLinks.conservation} />
            <JatkoLinkki to={to('/national-parks')} teksti={c.crossLinks.parks} />
            <JatkoLinkki hub="https://laplandhuskysafaris.com" placement="wildlife_husky" teksti={c.crossLinks.husky} />
          </Loppu>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Ukk h2={c.faq.h2} items={c.faq.items} links={FAQ_LINKS} />
        </div>
      </section>

      <PhotoCreditsList srcs={['/images/hero-wildlife.webp', '/images/hero-wildlife-winter.webp', '/images/hero-bear-kuusamo.webp', '/images/bear-kuusamo-tree.webp', ...ELAINKUVAT.map((n) => KORTTIKUVAT[n])]} />
    </>
  )
}
