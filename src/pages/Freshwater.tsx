import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { JatkoLinkki, Loppu, Ukk, ilmanNuolta } from '../components/nt'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import { useLang, useLocalePath, type Lang } from '../i18n/useLang'
import { sisterHref } from '../lib/sisterHref'
import { COPY } from '../locales/copy'
import { type FaqNavKey } from '../components/FaqLinks'

const FRESHWATER_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Freshwater Lapland: lakes, free-flowing rivers, aapa mires and the fish they support',
  description:
    "Why clean cold water is Lapland's rarest asset: 188,000 lakes (SYKE), the unregulated Tornio-Muonio river system, aapa mires and the forests that keep the water cold.",
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-07-11',
  dateModified: '2026-09-26',
  mainEntityOfPage: 'https://laplandnature.com/freshwater',
  image: 'https://laplandnature.com/images/hero-freshwater.webp',
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned with
// copy.en.ts freshwater.faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [[], ['conservation'], ['conservation'], [], ['conservation']]

/**
 * Kuvien vaihtoehtoiset tekstit kielittäin (26.9.2026). Aiemmin nämä olivat kovakoodattuna
 * englanniksi kaikilla 12 kielellä, ja ne kuvasivat tekoälykuvia. Järjestys: lakes, rivers,
 * mires, forests. Kuvien lähteet: src/data/photoCredits.ts.
 */
const CHAPTER_ALTS: Record<string, [string, string, string, string]> = {
  "en": [
    "Islands in Lake Inari seen from Ukko island",
    "The Tornio river at the Kattilakoski rapids in Pello in July",
    "Sunset over a bog pond in Kemijärvi in September",
    "The Alajoki river in snowy forest in Inari in November"
  ],
  "fi": [
    "Inarijärven saaria Ukonsaaren näköalapaikalta",
    "Tornionjoki Kattilakoskella Pellossa heinäkuussa",
    "Auringonlasku suolammen yllä Kemijärvellä syyskuussa",
    "Alajoki lumisessa metsässä Inarissa marraskuussa"
  ],
  "de": [
    "Inseln im Inarisee, von der Insel Ukko aus gesehen",
    "Der Tornionjoki an der Stromschnelle Kattilakoski in Pello im Juli",
    "Sonnenuntergang über einem Moorteich in Kemijärvi im September",
    "Der Fluss Alajoki im verschneiten Wald in Inari im November"
  ],
  "sv": [
    "Öar i Enare träsk sedda från ön Ukko",
    "Torne älv vid forsen Kattilakoski i Pello i juli",
    "Solnedgång över en myrtjärn i Kemijärvi i september",
    "Alajoki i snöig skog i Enare i november"
  ],
  "fr": [
    "Îles du lac Inari vues depuis l'île d'Ukko",
    "La Tornionjoki aux rapides de Kattilakoski, à Pello, en juillet",
    "Coucher de soleil sur un étang de tourbière à Kemijärvi en septembre",
    "La rivière Alajoki dans une forêt enneigée à Inari en novembre"
  ],
  "it": [
    "Isole del lago Inari viste dall'isola di Ukko",
    "Il fiume Tornionjoki alle rapide di Kattilakoski, a Pello, a luglio",
    "Tramonto su uno stagno di torbiera a Kemijärvi a settembre",
    "Il fiume Alajoki in un bosco innevato a Inari a novembre"
  ],
  "es": [
    "Islas del lago Inari vistas desde la isla de Ukko",
    "El río Tornionjoki en los rápidos de Kattilakoski, en Pello, en julio",
    "Atardecer sobre una laguna de turbera en Kemijärvi en septiembre",
    "El río Alajoki en un bosque nevado en Inari en noviembre"
  ],
  "pt-BR": [
    "Ilhas do lago Inari vistas da ilha de Ukko",
    "O rio Tornionjoki nas corredeiras de Kattilakoski, em Pello, em julho",
    "Pôr do sol sobre um lago de turfeira em Kemijärvi em setembro",
    "O rio Alajoki em uma floresta nevada em Inari em novembro"
  ],
  "nl": [
    "Eilanden in het Inarimeer, gezien vanaf het eiland Ukko",
    "De Tornionjoki bij de stroomversnelling Kattilakoski in Pello in juli",
    "Zonsondergang boven een veenplas in Kemijärvi in september",
    "De rivier Alajoki in besneeuwd bos in Inari in november"
  ],
  "ja": [
    "ウッコ島から見たイナリ湖の島々",
    "7月、ペッロのカッティラコスキ急流を流れるトルニオ川",
    "9月、ケミヤルヴィの沼の池に沈む夕日",
    "11月、イナリの雪の森を流れるアラヨキ川"
  ],
  "ko": [
    "우코섬에서 바라본 이나리 호수의 섬들",
    "7월 펠로의 카틸라코스키 급류를 지나는 토르니오강",
    "9월 케미야르비 늪 연못 위의 일몰",
    "11월 이나리의 눈 덮인 숲을 흐르는 알라요키강"
  ],
  "zh-CN": [
    "从 Ukko 岛眺望伊纳里湖中的岛屿",
    "7 月，佩洛 Kattilakoski 急流处的托尔尼奥河",
    "9 月，Kemijärvi 沼泽池塘上空的日落",
    "11 月，伊纳里雪林中的 Alajoki 河"
  ]
}

/** Lappi ylhäältä -juttu on vain fi + en (muut kielet kysyntämittauksen jälkeen), joten linkki näkyy vain niillä. */
const FROM_ABOVE_LINK: Partial<Record<Lang, string>> = {
  fi: 'Katso, miltä Viiankiaapa näyttää ylhäältä',
  en: 'See Viiankiaapa from above',
}

export default function Freshwater() {
  const lang = useLang()
  const c = COPY[lang].freshwater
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

  const alts = CHAPTER_ALTS[lang] ?? CHAPTER_ALTS.en
  const chapters = [
    { key: 'lakes' as const, data: c.lakes, alt: alts[0] },
    { key: 'rivers' as const, data: c.rivers, alt: alts[1] },
    { key: 'mires' as const, data: c.mires, alt: alts[2] },
    { key: 'forests' as const, data: c.forests, alt: alts[3] },
  ]

  return (
    <>
      <SEO
        title={c.metaTitle}
        description={c.metaDescription}
        canonicalPath="/freshwater"
        keywords={['lapland lakes', 'finland number of lakes', 'tornionjoki free flowing river', 'aapa mires ramsar', 'lapland fishing conservation', 'teno salmon 2026', 'clean water lapland']}
        jsonLd={[FRESHWATER_JSONLD, faqLd]}
      />

      <HeroImage
        image="hero-freshwater.webp"
        priority
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      {/* Neljä osaa: järvet, joet, suot ja metsät */}
      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.introH2} johdanto={c.introLead} />
          <ul className="nt-ruudut nt-ruudut-4">
            {chapters.map((ch) => (
              <li key={ch.key}>
                <article className="ev-kortti">
                  <div className="ev-kortti-kuva">
                    <img src={`/images/freshwater-${ch.key}.webp`} alt={ch.alt} loading="lazy" decoding="async" width={1400} height={875} />
                  </div>
                  <div className="ev-kortti-teksti">
                    <h3>{ch.data.title}</h3>
                    <p>{ch.data.body1}</p>
                    <p>{ch.data.body2}</p>
                    {ch.key === 'mires' && FROM_ABOVE_LINK[lang] && (
                      <Link to={to('/from-above/viiankiaapa')} data-umami-event="ylhaalta_vesistot" className="ev-linkki">
                        {FROM_ABOVE_LINK[lang]}<Nuoli />
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Kalakannat ja säännöt */}
      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.fish.title} johdanto={c.fish.lead} />
          <ol className="nt-periaatteet">
            {c.fish.stories.map((x) => (
              <li key={x.title}>
                <h3>{x.title}</h3>
                <p>{x.body}</p>
              </li>
            ))}
          </ol>
          <p className="nt-selite">{c.fish.feeNote}</p>
          <div className="nt-napit">
            <a href={sisterHref('https://laplandactivities.fi/fishing/', lang)} target="_blank" rel="noopener" className="ev-nappi ev-nappi--teko">
              {c.fish.pillarCta}<Nuoli suunta="ulos" />
            </a>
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
          <Loppu otsikko={c.finalH2} teksti={c.finalLead}>
            <a href={sisterHref('https://laplandactivities.fi/fishing/', lang)} target="_blank" rel="noopener" className="ev-nappi ev-nappi--teko">
              {ilmanNuolta(c.crossLinks.fishing)}<Nuoli suunta="ulos" />
            </a>
            <JatkoLinkki to={to('/conservation')} teksti={c.crossLinks.conservation} />
            <JatkoLinkki to={to('/wildlife')} teksti={c.crossLinks.wildlife} />
            <JatkoLinkki hub="https://laplandvibes.com" placement="freshwater_hub_cta" teksti={c.crossLinks.hub} />
          </Loppu>
          <p className="nt-selite">{c.verifyLine}</p>
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-freshwater.webp', '/images/freshwater-lakes.webp', '/images/freshwater-rivers.webp', '/images/freshwater-mires.webp', '/images/freshwater-forests.webp']} />
    </>
  )
}
