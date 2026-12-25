import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { Nuoli, OsionOtsikko } from '../components/evOsat'
import { JatkoLinkki, Loppu, Muistilista, Ohjekortit, Ukk } from '../components/nt'
import { KAUSI_JARJESTYS } from '../data/kuukaudet'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import AffiliateCTA from '../components/AffiliateCTA'
import { useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'
import { type FaqNavKey } from '../components/FaqLinks'

// `image` is index-aligned with copy.seasons.seasons: ruska, kaamos, midnight
// sun, spring. The four files had been sitting unused in public/images/ since
// the site was built — the most visual topic on the site was the only pillar
// with no photography below the hero.
const SEASON_IMAGE = ['season-ruska', 'season-kaamos', 'season-midnight-sun', 'season-spring']

const SEASONS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Four seasons of Finnish Lapland: ruska, kaamos, midnight sun, spring',
  description: 'Each season above the Arctic Circle is a distinct world: ruska autumn colour, kaamos polar night, midnight sun summer, and spring snow.',
  author: { '@type': 'Organization', name: 'LaplandNature editorial' },
  publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
  datePublished: '2026-04-27',
  dateModified: '2026-09-26',
  mainEntityOfPage: 'https://laplandnature.com/seasons',

  image: "https://laplandnature.com/og/seasons-1200x630.jpg",
}

// Per-question cross-pillar links backing each FAQ answer (index-aligned
// with copy.en.ts faq.items; see FaqLinks.tsx).
const FAQ_LINKS: FaqNavKey[][] = [['northernLights'], [], ['hiking'], ['nationalParks', 'hiking'], []]

export default function Seasons() {
  const lang = useLang()
  const c = COPY[lang].seasons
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
        canonicalPath="/seasons"
        keywords={['lapland seasons', 'kaamos polar night', 'ruska autumn lapland', 'midnight sun finland', 'lapland spring snow']}
        jsonLd={[SEASONS_JSONLD, faqLd]}
      />

      <HeroImage
        image="hero-seasons.webp"
        priority
        alt={c.hero.alt}
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        description={c.hero.description}
      />

      <section>
        <div className="ev-sisus">
          <ul className="nt-ruudut nt-ruudut-4">
            {c.seasons.map((season, i) => (
              // Ankkuri etusivun kuukauden valinnalle: /seasons#kaamos.
              <li key={season.name} id={KAUSI_JARJESTYS[i]} className="nt-ankkuri">
                <article className="ev-kortti">
                  <div className="ev-kortti-kuva">
                    <picture>
                      <source type="image/avif" srcSet={`/images/${SEASON_IMAGE[i]}.avif`} />
                      <img src={`/images/${SEASON_IMAGE[i]}.webp`} alt="" aria-hidden="true" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" width={1280} height={720} />
                    </picture>
                  </div>
                  <div className="ev-kortti-teksti">
                    <h2>{season.name}</h2>
                    <p className="ev-fakta">{season.period}</p>
                    <p>{season.description}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={c.ruskaH2} johdanto={c.ruskaLead} />
          <ol className="nt-viikot">
            {c.ruskaWeeks.map((w, i) => (
              <li key={w.week}>
                <div>
                  <h3>{w.week}</h3>
                  <p>{w.region}</p>
                </div>
                <p>
                  {w.body}
                  {i === 2 && (
                    <>{c.ruskaWeek3Suffix}<Link to={to('/national-parks')}>{c.ruskaWeek3SuffixLink}</Link>).</>
                  )}
                  {i === 3 && (
                    <>{c.ruskaWeek4Suffix}<Link to={to('/hiking-trails')}>{c.ruskaWeek4SuffixLink}</Link>).</>
                  )}
                  {i === 4 && (
                    <>{c.ruskaWeek5Suffix}<Link to={to('/northern-lights')}>{c.ruskaWeek5SuffixLink}</Link>{lang === 'ja' || lang === 'zh-CN' ? '。' : '.'}</>
                  )}
                </p>
              </li>
            ))}
          </ol>
          <Muistilista otsikko={c.bookingH3} kohdat={c.bookingItems} />
          <Ohjekortit kortit={[{ title: c.photoNoteTitle, body: c.photoNoteBody }]} />
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Loppu
            otsikko={c.matchH3}
            teksti={c.matchLead}
            lisaa={<>
              <JatkoLinkki kevyt to={to('/wildlife')} teksti={c.crossLinks.wildlife} />
              <JatkoLinkki kevyt hub="https://laplandsnowmobile.com" placement="seasons_snowmobile" teksti={c.crossLinks.snowmobile} />
              <JatkoLinkki kevyt hub="https://laplandskiresorts.com" placement="seasons_skiresorts" teksti={c.crossLinks.xcski} />
            </>}
          >
            <AffiliateCTA partner="hotels-seasonal" sid="seasons_book_seasonal" destination="Saariselkä, Finland" className="ev-nappi ev-nappi--teko">
              {c.seasonalBaseCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <AffiliateCTA partner="activities" sid="seasons_browse_activity" destination="lappi-suomi-l2652" className="ev-nappi ev-nappi--toinen">
              {c.seasonMatchedCta}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <JatkoLinkki to={to('/northern-lights')} teksti={c.crossLinks.aurora} />
            <JatkoLinkki to={to('/hiking-trails')} teksti={c.crossLinks.ruska} />
          </Loppu>
        </div>
      </section>

      <section>
        <div className="ev-sisus">
          <Ukk h2={c.faq.h2} items={c.faq.items} links={FAQ_LINKS} />
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-seasons.webp', '/images/season-ruska.webp', '/images/season-kaamos.webp', '/images/season-midnight-sun.webp', '/images/season-spring.webp']} />
    </>
  )
}
