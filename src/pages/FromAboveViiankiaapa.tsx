import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BedDouble, GraduationCap } from 'lucide-react'
import SEO from '../components/SEO'
import HeroImage from '../components/HeroImage'
import { PhotoCreditsList } from '../components/PhotoCredit'
import LayerViewer, { type ViewerLayer } from '../components/LayerViewer'
import { useLang, useLocalePath } from '../i18n/useLang'
import { buildAffiliateUrl } from '../lib/affiliate'
import { VIIANKIAAPA, MARKERS, SOURCES, DATA_LINKS, type FaContent } from '../data/fromAbove/viiankiaapa'

const IMG = '/images/from-above/viiankiaapa'

/** Kerroksen selite: värijana (korkeus, korkeuserot) tai värilista (maaperä). */
function Ramp({ from, to, low, high, note }: { from: string; to: string; low: string; high: string; note?: string }) {
  return (
    <div className="rounded-xl border border-[#B4C7DD] bg-snow p-3 text-xs text-deep-night/80">
      <div className="h-2.5 rounded-full" style={{ background: `linear-gradient(90deg, ${from}, #E2DECE, ${to})` }} />
      <div className="mt-1.5 flex justify-between gap-4 font-semibold"><span>{low}</span><span className="text-right">{high}</span></div>
      {note && <p className="mt-1.5 leading-relaxed">{note}</p>}
    </div>
  )
}

function SoilLegend({ items }: { items: [string, string][] }) {
  return (
    <ul className="grid gap-1.5 rounded-xl border border-[#B4C7DD] bg-snow p-3 text-xs text-deep-night/80 sm:grid-cols-2">
      {items.map(([color, text]) => (
        <li key={text} className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm border border-deep-night/20" style={{ background: color }} />
          <span className="leading-snug">{text}</span>
        </li>
      ))}
    </ul>
  )
}

function Section({ id, h2, lead, children }: { id: string; h2: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} className="px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-heading text-3xl tracking-wider text-deep-night [text-wrap:balance] sm:text-4xl">{h2}</h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-deep-night/80 [text-wrap:pretty] sm:text-lg">{lead}</p>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  )
}

function Body({ paras, className = '' }: { paras: string[]; className?: string }) {
  return (
    <div className={`mt-6 max-w-3xl space-y-4 ${className}`}>
      {paras.map((t) => (
        <p key={t.slice(0, 40)} className="text-base leading-relaxed text-deep-night/85 [text-wrap:pretty]">{t}</p>
      ))}
    </div>
  )
}

export default function FromAboveViiankiaapa() {
  const lang = useLang()
  const c: FaContent = VIIANKIAAPA[lang === 'fi' ? 'fi' : 'en']
  const to = useLocalePath()
  const L = c.layers
  const legendKorkeus = <Ramp from="#2E6080" to="#F0ECE6" low={c.legends.korkeus.low} high={c.legends.korkeus.high} />
  const legendErot = <Ramp from="#285A82" to="#965F37" low={c.legends.korkeuserot.low} high={c.legends.korkeuserot.high} note={c.legends.korkeuserot.note} />

  const layer = (key: string, label: string, credit: string, legend?: ReactNode): ViewerLayer => ({
    key, label, src: `${IMG}/${key}`, alt: c.alts[key], credit, legend,
  })

  const s1Layers = [
    layer('yleis-ilmakuva', L.ilmakuva, c.credits.ortho),
    layer('yleis-korkeus', L.korkeus, c.credits.dem, legendKorkeus),
    layer('yleis-maapera', L.maapera, c.credits.gtk, <SoilLegend items={c.legends.maapera.items} />),
  ]
  const s2Layers = [
    layer('kuvio-ilmakuva', L.ilmakuva, c.credits.ortho),
    layer('kuvio-korkeuserot', L.korkeuserot, c.credits.dem, legendErot),
    layer('kuvio-kartta', L.kartta, c.credits.pk),
  ]
  const s3Layers = [
    layer('polku-ilmakuva', L.ilmakuva, c.credits.ortho),
    layer('polku-kartta', L.kartta, c.credits.pk),
  ]
  const markers = (pos: [number, number][], texts: string[]) => pos.map(([x, y], i) => ({ n: i + 1, x, y, text: texts[i] }))
  const a1 = MARKERS.s1Areas.closeup1
  const a2 = MARKERS.s1Areas.closeup2

  const stayHref = buildAffiliateUrl({ partner: 'hotels', sid: 'from_above_viiankiaapa_stay', destination: 'Sodankylä, Finland', lang })

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: c.h1,
    description: c.metaDescription,
    author: { '@type': 'Organization', name: 'LaplandNature editorial' },
    publisher: { '@type': 'Organization', name: 'LaPeso Oy' },
    datePublished: '2026-12-01',
    dateModified: '2026-12-01',
    mainEntityOfPage: 'https://laplandnature.com/from-above/viiankiaapa',
    image: 'https://laplandnature.com/images/hero-viiankiaapa-ylhaalta-1920.webp',
    about: { '@type': 'Place', name: 'Viiankiaapa', geo: { '@type': 'GeoCoordinates', latitude: 67.5414, longitude: 26.7707 } },
  }

  return (
    <>
      <SEO
        title={c.metaTitle}
        description={c.metaDescription}
        canonicalPath="/from-above/viiankiaapa"
        ogImage="/images/hero-viiankiaapa-ylhaalta-1200.webp"
        jsonLd={[articleLd]}
      />

      <HeroImage
        image="hero-viiankiaapa-ylhaalta.webp"
        priority
        alt={c.alts['kuvio-ilmakuva']}
        eyebrow={c.kicker}
        title={c.h1}
        description={c.dek}
        crumbLabel={c.crumb}
      />

      {/* Lyhyesti: luvut korttiin, tarina tekstiin (_jobs/15 §4h) */}
      <section className="px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#B4C7DD] bg-snow p-5 sm:p-7">
          <h2 className="font-heading text-2xl tracking-wider text-deep-night">{c.factsTitle}</h2>
          <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {c.facts.map((f) => (
              <div key={f.label} className="border-t border-[#B4C7DD] pt-3">
                <dt className="text-sm font-semibold text-[#002F6C]">{f.label}</dt>
                <dd className="mt-0.5 text-base leading-snug text-deep-night">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section id="koko-suo" h2={c.s1.h2} lead={c.s1.lead}>
        {/* Pystykuva: tietokoneella kuva vasemmalle ja teksti viereen, ettei oikealle jää tyhjää. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <LayerViewer
          className="lg:mx-0"
          layers={s1Layers}
          ratio="1600 / 1818"
          markers={markers(MARKERS.s1, c.s1.markers)}
          areas={[
            { label: c.ui.closeup1, x0: a1[0], y0: a1[1], x1: a1[2], y1: a1[3] },
            { label: c.ui.closeup2, x0: a2[0], y0: a2[1], x1: a2[2], y1: a2[3] },
          ]}
          ui={c.ui}
        />
        <Body paras={c.s1.body} className="lg:mt-14" />
        </div>
      </Section>

      <Section id="lahikuva" h2={c.s2.h2} lead={c.s2.lead}>
        <LayerViewer layers={s2Layers} ratio="3 / 2" markers={markers(MARKERS.s2, c.s2.markers)} ui={c.ui} />
        <Body paras={c.s2.body} />
      </Section>

      <Section id="nae-itse" h2={c.s3.h2} lead={c.s3.lead}>
        <LayerViewer layers={s3Layers} ratio="3 / 2" markers={markers(MARKERS.s3, c.s3.markers)} ui={c.ui} />
        <Body paras={c.s3.body} />
        <div className="mt-8 flex max-w-3xl flex-col items-start gap-2 rounded-2xl border border-[#B4C7DD] bg-snow p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="text-sm leading-relaxed text-deep-night/80">{c.s3.ctaNote}</p>
          <a
            href={stayHref}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#DB2777] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]"
          >
            <BedDouble className="h-4 w-4" aria-hidden="true" />
            {c.s3.cta}
          </a>
        </div>
      </Section>

      <section className="px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-heading text-3xl tracking-wider text-deep-night sm:text-4xl">{c.sakatti.h2}</h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-deep-night/85 [text-wrap:pretty]">{c.sakatti.body}</p>
          <Link
            to={to('/news/sakatti-mine-viiankiaapa-compensation')}
            className="mt-4 inline-flex min-h-11 items-center rounded-full border border-deep-night/20 bg-snow px-4 py-2 text-sm font-semibold text-deep-night hover:border-deep-night/50"
          >
            {c.sakatti.link}
          </Link>
        </div>
      </section>

      {/* Opettajalle: tehtävät, joihin vastataan tämän sivun kuvista */}
      <section className="px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#B4C7DD] bg-[#EAF2FB] p-5 sm:p-7">
          <h2 className="flex items-center gap-2 font-heading text-3xl tracking-wider text-deep-night">
            <GraduationCap className="h-6 w-6 text-[#002F6C]" aria-hidden="true" />
            {c.teacher.h2}
          </h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-relaxed text-deep-night/85 marker:font-bold marker:text-[#002F6C]">
            {c.teacher.tasks.map((t) => <li key={t.slice(0, 30)} className="[text-wrap:pretty]">{t}</li>)}
          </ol>
          <p className="mt-5 border-t border-[#B4C7DD] pt-4 text-sm leading-relaxed text-deep-night/75">{c.teacher.use}</p>
        </div>
      </section>

      {/* Lähteet ja aineistot loppuun (_jobs/15 §4i) */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-5xl border-t border-[#B4C7DD] pt-8">
          <h2 className="font-heading text-2xl tracking-wider text-deep-night">{c.sources.h2}</h2>
          <h3 className="mt-4 text-sm font-semibold text-deep-night">{c.sources.dataTitle}</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-deep-night/75">
            {c.sources.data.map((d) => <li key={d.slice(0, 30)}>{d}</li>)}
            <li>
              <a className="underline underline-offset-2 hover:text-deep-night" href={DATA_LINKS.mml} target="_blank" rel="noopener">Maanmittauslaitos: CC BY 4.0</a>
              {' '}
              <a className="ml-3 underline underline-offset-2 hover:text-deep-night" href={DATA_LINKS.gtk} target="_blank" rel="noopener">GTK: CC BY 4.0</a>
            </li>
          </ul>
          <h3 className="mt-5 text-sm font-semibold text-deep-night">{c.sources.textTitle}</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-deep-night/75">
            {SOURCES.map((s) => (
              <li key={s.url}>
                {s.publisher}:{' '}
                <a className="underline underline-offset-2 hover:text-deep-night" href={s.url} target="_blank" rel="noopener">{s.title}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <PhotoCreditsList srcs={['/images/hero-viiankiaapa-ylhaalta.webp']} />
    </>
  )
}
