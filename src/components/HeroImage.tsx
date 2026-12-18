import type { ReactNode } from 'react'
import PageBreadcrumb from './PageBreadcrumb'
import PhotoCredit from './PhotoCredit'
import { useLang } from '../i18n/useLang'
import { bebasEm, Fraasit, ilmanValeja } from '../lib/otsikkoRivit'
import { Erotinrivi, erotinOsat } from '../shared/Erotin';

interface HeroImageProps {
  /** Path under /images/, e.g. `hero-northern-lights.webp` */
  image: string
  /** Pre-headline pill text, e.g. "Pillar guide". Optional. */
  eyebrow?: ReactNode
  /** Main headline (bold). */
  title: ReactNode
  /** Secondary headline (cyan→pink gradient by default). Optional. */
  subtitle?: ReactNode
  /** One-paragraph description below headlines. Optional. */
  description?: ReactNode
  /** Visual height — homepage hero gets `xl`, pillar pages get `lg`. */
  size?: 'lg' | 'xl'
  children?: ReactNode
  /** True for the largest-contentful-paint image (homepage hero). */
  priority?: boolean
  /**
   * Descriptive alt text for the hero photo. These heroes are meaningful
   * full-bleed content images (image-SEO + a11y), not decorative — pass a
   * specific description. Falls back to a title-derived string. Pass `null`
   * to mark the image purely decorative (`alt=""` + `aria-hidden`).
   */
  alt?: string | null
  /**
   * Overlay scrim intensity. `default` (the standard for every pillar/topic
   * page) keeps the full deep-night wash that fades to solid dark at the bottom
   * so the hero merges into the next dark section. `feature` is a lighter,
   * top-weighted scrim: dark enough at the very top for the nav + headline to
   * read, then near-clear over the lower two-thirds so a photographic subject
   * (e.g. the backlit Bear Kuusamo family + golden light) stays visible. Used
   * only on photo-led partner features. Backward-compatible default.
   */
  overlay?: 'default' | 'feature'
  /**
   * Vertical placement of the typographic stack. `center` (default) keeps the
   * standard centered hero. `top` anchors the headline near the top of the
   * frame — used when the photo's subject sits low and must stay unobstructed.
   */
  align?: 'center' | 'top'
  /**
   * CSS `object-position` for the hero `<img>` (e.g. `'center 80%'`). Lets a
   * page pull a low subject into the letterboxed crop. Omit for the default
   * centered cover behaviour.
   */
  objectPosition?: string
  /** Breadcrumb label for a route PageBreadcrumb does not map from COPY (e.g. /news). */
  crumbLabel?: string
}

/**
 * Heroes that have 800 px and 1200 px AVIF + WebP siblings in public/images/.
 *
 * 🔴 Those 32 files shipped on 2026-08-22 but nothing ever referenced them: the
 * `<picture>` this component's docblock promised did not exist, so every device
 * downloaded the full-width original. A phone was pulling 231 kB of
 * `hero-home.webp` where `hero-home-800.avif` is 68 kB — on the LCP image of
 * every pillar page. The list below is what turns them on.
 *
 * Only add a name here after all four sibling files exist, or the srcset will
 * point at 404s. `hero-bear-kuusamo` deliberately stays out: it has no variants.
 *
 * 26.9.2026: `hero-home-winter` left the list on purpose. It is now a Commons panorama
 * (Pallastunturi, 3.8:1) that may not be cropped, and a width ladder is wrong for a panorama:
 * on a phone the hero is ~740 px tall, so object-cover needs ~2 800 px of width, not 800.
 * The single 3 000 px file is served everywhere instead.
 *
 * 🔴 26.9.2026: the ladder had not worked since the image-versioning build step (9.9.). It
 * appends `?v=<hash>` to every image string in the JS bundle, `image` included, so the old
 * `.webp$` test never matched, `hasVariants` was always false and every phone loaded the
 * 1 600 px file (same bug as laplandsnowmobile 25.9.). The name is now read without the query,
 * and the srcsets are written out as literal strings so that the build versions each rung with
 * its own hash — the same URLs index.html's homepage preload asks for, so it is fetched once.
 *
 * 🔴 26.9.2026 (Vesa: "ei ole tarpeeksi korkealaatuinen kuva, pikselöityy"): above `md` every device
 * got the single 1 600 px file, so a 2 000 px wide browser stretched it. Desktop now has its own
 * 1 920 / 2 560 px ladder (avif + webp) made straight from the originals; the 1 600 px file stays as the
 * plain <img> fallback.
 */
const RESPONSIVE_HEROES: Record<string, { avif: string; webp: string; avifDesk: string; webpDesk: string }> = {
  'hero-conservation': {
    avif: '/images/hero-conservation-800.avif 800w, /images/hero-conservation-1200.avif 1200w',
    webp: '/images/hero-conservation-800.webp 800w, /images/hero-conservation-1200.webp 1200w',
    avifDesk: '/images/hero-conservation-1920.avif 1920w, /images/hero-conservation-2560.avif 2560w',
    webpDesk: '/images/hero-conservation-1920.webp 1920w, /images/hero-conservation-2560.webp 2560w',
  },
  'hero-freshwater': {
    avif: '/images/hero-freshwater-800.avif 800w, /images/hero-freshwater-1200.avif 1200w',
    webp: '/images/hero-freshwater-800.webp 800w, /images/hero-freshwater-1200.webp 1200w',
    avifDesk: '/images/hero-freshwater-1920.avif 1920w, /images/hero-freshwater-2560.avif 2560w',
    webpDesk: '/images/hero-freshwater-1920.webp 1920w, /images/hero-freshwater-2560.webp 2560w',
  },
  // Lappi ylhäältä: Viiankiaapa (1.12.2026). Maanmittauslaitoksen ortokuva 2026, rajaus 2,36:1.
  'hero-viiankiaapa-ylhaalta': {
    avif: '/images/hero-viiankiaapa-ylhaalta-800.avif 800w, /images/hero-viiankiaapa-ylhaalta-1200.avif 1200w',
    webp: '/images/hero-viiankiaapa-ylhaalta-800.webp 800w, /images/hero-viiankiaapa-ylhaalta-1200.webp 1200w',
    avifDesk: '/images/hero-viiankiaapa-ylhaalta-1920.avif 1920w, /images/hero-viiankiaapa-ylhaalta-2560.avif 2560w',
    webpDesk: '/images/hero-viiankiaapa-ylhaalta-1920.webp 1920w, /images/hero-viiankiaapa-ylhaalta-2560.webp 2560w',
  },
  'hero-hiking': {
    avif: '/images/hero-hiking-800.avif 800w, /images/hero-hiking-1200.avif 1200w',
    webp: '/images/hero-hiking-800.webp 800w, /images/hero-hiking-1200.webp 1200w',
    avifDesk: '/images/hero-hiking-1920.avif 1920w, /images/hero-hiking-2560.avif 2560w',
    webpDesk: '/images/hero-hiking-1920.webp 1920w, /images/hero-hiking-2560.webp 2560w',
  },
  'hero-home': {
    avif: '/images/hero-home-800.avif 800w, /images/hero-home-1200.avif 1200w',
    webp: '/images/hero-home-800.webp 800w, /images/hero-home-1200.webp 1200w',
    avifDesk: '/images/hero-home-1920.avif 1920w, /images/hero-home-2560.avif 2560w',
    webpDesk: '/images/hero-home-1920.webp 1920w, /images/hero-home-2560.webp 2560w',
  },
  // 24.10.2026: talvihero on taas 3:2-valokuva (Pexels 30433172), ei rajaamatonta panoraamaa, joten portaat palasivat.
  'hero-home-winter': {
    avif: '/images/hero-home-winter-800.avif 800w, /images/hero-home-winter-1200.avif 1200w',
    webp: '/images/hero-home-winter-800.webp 800w, /images/hero-home-winter-1200.webp 1200w',
    avifDesk: '/images/hero-home-winter-1920.avif 1920w, /images/hero-home-winter-2560.avif 2560w',
    webpDesk: '/images/hero-home-winter-1920.webp 1920w, /images/hero-home-winter-2560.webp 2560w',
  },
  'hero-home-autumn': {
    avif: '/images/hero-home-autumn-800.avif 800w, /images/hero-home-autumn-1200.avif 1200w',
    webp: '/images/hero-home-autumn-800.webp 800w, /images/hero-home-autumn-1200.webp 1200w',
    avifDesk: '/images/hero-home-autumn-1920.avif 1920w, /images/hero-home-autumn-2560.avif 2560w',
    webpDesk: '/images/hero-home-autumn-1920.webp 1920w, /images/hero-home-autumn-2560.webp 2560w',
  },
  'hero-national-parks': {
    avif: '/images/hero-national-parks-800.avif 800w, /images/hero-national-parks-1200.avif 1200w',
    webp: '/images/hero-national-parks-800.webp 800w, /images/hero-national-parks-1200.webp 1200w',
    avifDesk: '/images/hero-national-parks-1920.avif 1920w, /images/hero-national-parks-2560.avif 2560w',
    webpDesk: '/images/hero-national-parks-1920.webp 1920w, /images/hero-national-parks-2560.webp 2560w',
  },
  'hero-news': {
    avif: '/images/hero-news-800.avif 800w, /images/hero-news-1200.avif 1200w',
    webp: '/images/hero-news-800.webp 800w, /images/hero-news-1200.webp 1200w',
    avifDesk: '/images/hero-news-1920.avif 1920w, /images/hero-news-2560.avif 2560w',
    webpDesk: '/images/hero-news-1920.webp 1920w, /images/hero-news-2560.webp 2560w',
  },
  'hero-northern-lights': {
    avif: '/images/hero-northern-lights-800.avif 800w, /images/hero-northern-lights-1200.avif 1200w',
    webp: '/images/hero-northern-lights-800.webp 800w, /images/hero-northern-lights-1200.webp 1200w',
    avifDesk: '/images/hero-northern-lights-1920.avif 1920w, /images/hero-northern-lights-2560.avif 2560w',
    webpDesk: '/images/hero-northern-lights-1920.webp 1920w, /images/hero-northern-lights-2560.webp 2560w',
  },
  'hero-seasons': {
    avif: '/images/hero-seasons-800.avif 800w, /images/hero-seasons-1200.avif 1200w',
    webp: '/images/hero-seasons-800.webp 800w, /images/hero-seasons-1200.webp 1200w',
    avifDesk: '/images/hero-seasons-1920.avif 1920w, /images/hero-seasons-2560.avif 2560w',
    webpDesk: '/images/hero-seasons-1920.webp 1920w, /images/hero-seasons-2560.webp 2560w',
  },
  'hero-wildlife': {
    avif: '/images/hero-wildlife-800.avif 800w, /images/hero-wildlife-1200.avif 1200w',
    webp: '/images/hero-wildlife-800.webp 800w, /images/hero-wildlife-1200.webp 1200w',
    avifDesk: '/images/hero-wildlife-1920.avif 1920w, /images/hero-wildlife-2560.avif 2560w',
    webpDesk: '/images/hero-wildlife-1920.webp 1920w, /images/hero-wildlife-2560.webp 2560w',
  },
}

/**
 * Phones get the 800 / 1200 px ladder. Above the `md` breakpoint the 1920 / 2560 px
 * ladder takes over (26.9.2026): a 1280 px screen at DPR 2 or a 2 000 px wide browser
 * wants ~2 560 px, and the single 1 600 px file it used to get was visibly stretched.
 */
const RESPONSIVE_MEDIA = '(max-width: 767px)'
const DESKTOP_MEDIA = '(min-width: 768px)'

/**
 * Full-bleed image hero with deep-night overlay + LV typographic stack.
 * Photo is rendered as a `<picture>`/`<img>` (NOT background-image) so it
 * benefits from `loading=eager fetchpriority=high` for LCP, and Lighthouse
 * scores the image properly.
 */
export default function HeroImage({
  image,
  eyebrow,
  title,
  subtitle,
  description,
  size = 'lg',
  children,
  priority = false,
  alt,
  overlay = 'default',
  align = 'center',
  objectPosition,
  crumbLabel,
}: HeroImageProps) {
  const minH = size === 'xl' ? 'min-h-[88vh]' : 'min-h-[68vh] sm:min-h-[72vh]'

  // Overlay scrim. `default` keeps the original wash that fades to solid dark at
  // the bottom; `feature` is a lighter top-weighted scrim so a photographic
  // subject in the lower two-thirds (and the golden light) reads clearly.
  const overlayGradient =
    overlay === 'feature'
      ? 'linear-gradient(to bottom, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.55) 22%, rgba(15,23,42,0.28) 42%, rgba(15,23,42,0.10) 64%, rgba(15,23,42,0.05) 100%)'
      : // 25.9.2026 (Vesa: "hero tekstien tausta ei ole hyvä, peittää kuvia liikaa"): the old
        // wash was 45–55 % over the whole photo and faded to solid night at the bottom, and a
        // second 60 % box sat on top of it behind the text. The page below the hero is cream,
        // so there is nothing dark to merge into. Now: nav band at the top, the photo nearly
        // clear in the middle and lower frame, the text carried by its own feathered backdrop.
        'linear-gradient(180deg, rgba(15,23,42,0.50) 0%, rgba(15,23,42,0.16) 18%, rgba(15,23,42,0.08) 55%, rgba(15,23,42,0.22) 85%, rgba(15,23,42,0.40) 100%)'

  const alignClass =
    align === 'top' ? 'items-start' : 'items-center'
  // When the stack is top-anchored, give it room to clear the fixed nav.
  const contentAlignClass = align === 'top' ? 'pt-24 sm:pt-28 pb-14' : ''

  // Treat the hero as a meaningful content image unless explicitly marked
  // decorative (alt === null). Derive a sensible default from the title when
  // no specific alt is supplied and the title is a plain string.
  const derivedAlt =
    typeof title === 'string' ? `${title} in Finnish Lapland` : ''
  const decorative = alt === null
  const altText = decorative ? '' : (alt ?? derivedAlt)

  // ── Otsikon rivit tietokoneella (Vesa 3.10.2026: "tehdään turhaan kolmirivisiä") ──────────────────────────
  // Mitattu livenä 3.10.: etusivun otsikko "UNTOUCHED ARCTIC / WILDERNESS" jätti 8 kielellä yhden sanan toiselle
  // riville ja de 1920 px:llä kolme riviä, koska koko kasvoi 106 px:iin ja palsta pysyi 864 px:ssä.
  //  • Yhden sanan alaotsikko jatkaa otsikon lausetta ("arktinen erämaa"), joten xl+ se tulee samalle riville.
  //    Monisanainen alaotsikko ("Aurora borealis", "Of Lapland") on oma rivinsä kuten ennen. Yksi rivi vasta xl:stä:
  //    1024 px:ssä rivi täyttäisi koko leveyden ja pinkki loppu osuisi kuvan vaaleaan reunaan (laplandfood 3.10.).
  //  • lg+ koko = pienempi kahdesta, suunniteltu --h1-max tai koko jolla pisin rivi mahtuu 72rem - 4rem leveyteen
  //    (100vw-pohjainen, koska palsta kutistuu tekstin mittaiseksi eikä kelpaa kyselysäiliöksi).
  //  • ja/zh: keep-all + <wbr> fraasien väliin, ei katkoa kesken sanan.
  const lang = useLang()
  const cjk = ilmanValeja(lang)
  const titleStr = typeof title === 'string' ? title : null
  const subStr = typeof subtitle === 'string' ? subtitle : null
  const TRACKING = 0.05 // tracking-wider
  const kaksiEm = titleStr !== null && (subtitle == null || subStr !== null)
    ? Math.max(bebasEm(titleStr, TRACKING), subStr ? bebasEm(subStr, TRACKING) : 0)
    : null
  const yksiRivi = kaksiEm !== null && !cjk && subStr !== null && !/\s/.test(subStr.trim())
    && bebasEm(`${titleStr} ${subStr}`, TRACKING) <= 14
  const xlEm = yksiRivi ? bebasEm(`${titleStr} ${subStr}`, TRACKING) : kaksiEm
  const sovitus = kaksiEm === null
    ? ''
    : size === 'xl'
      ? 'lg:[--h1-max:6rem] xl:[--h1-max:clamp(96px,1.5vw_+_76.8px,115.2px)] lg:[font-size:min(var(--h1-max),calc((min(100vw,72rem)_-_4rem)/var(--h1-em-lg)))] xl:[font-size:min(var(--h1-max),calc((min(100vw,72rem)_-_4rem)/var(--h1-em-xl)))]'
      : 'lg:[--h1-max:4.5rem] xl:[--h1-max:clamp(96px,1.5vw_+_76.8px,115.2px)] lg:[font-size:min(var(--h1-max),calc((min(100vw,72rem)_-_4rem)/var(--h1-em-lg)))] xl:[font-size:min(var(--h1-max),calc((min(100vw,72rem)_-_4rem)/var(--h1-em-xl)))]'

  const base = image.split('?')[0].replace(/\.(avif|webp|jpe?g|png)$/i, '')
  const variants = RESPONSIVE_HEROES[base]

  return (
    <>
    <section className={`relative ${minH} flex ${alignClass} justify-center overflow-hidden`}>
      <picture>
        {variants && (
          <>
            <source
              type="image/avif"
              media={RESPONSIVE_MEDIA}
              sizes="100vw"
              srcSet={variants.avif}
            />
            <source
              type="image/webp"
              media={RESPONSIVE_MEDIA}
              sizes="100vw"
              srcSet={variants.webp}
            />
            <source type="image/avif" media={DESKTOP_MEDIA} sizes="100vw" srcSet={variants.avifDesk} />
            <source type="image/webp" media={DESKTOP_MEDIA} sizes="100vw" srcSet={variants.webpDesk} />
          </>
        )}
        <img
          src={`/images/${image}`}
          alt={altText}
          {...(decorative || altText === '' ? { 'aria-hidden': true } : {})}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          className="absolute inset-0 w-full h-full object-cover"
          style={objectPosition ? { objectPosition } : undefined}
          width={1920}
          height={815}
        />
      </picture>

      {/* Gradient overlay — see `overlayGradient` above. `default` fades to solid
          dark at the bottom to merge into the next dark section; `feature` stays
          light over the lower frame so the photo subject reads. */}
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{ background: overlayGradient }}
      />

      {/* Tekijä + lisenssi oikeaan alakulmaan (Commons-kuvat) tai "Kuva: LaplandVibes" (omat). */}
      <PhotoCredit src={`/images/${image}`} />

      <div className={`relative isolate text-center px-4 max-w-4xl lg:max-w-6xl ${contentAlignClass}`}>
        {/* Reading backdrop behind the text stack only (23.9.2026). The deploy gates
            measure the pixels under each text line, and a text-shadow does not count.
            25.9.2026: the first version was a clipped rounded box whose gradient was
            sized to the box CORNERS (ellipse farthest-corner), so at the side edges it
            was still ~35 % dark and read as a visible rectangle over the photo.
            `closest-side` reaches zero at the element's own edges, and the element
            reaches well past the text, so the darkening feathers out with no edge. */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-28 sm:-inset-x-40 -inset-y-20 -z-10 bg-[radial-gradient(closest-side,rgba(15,23,42,0.80)_0%,rgba(15,23,42,0.74)_50%,rgba(15,23,42,0.45)_78%,rgba(15,23,42,0)_100%)] sm:bg-[radial-gradient(closest-side,rgba(15,23,42,0.66)_0%,rgba(15,23,42,0.58)_50%,rgba(15,23,42,0.3)_78%,rgba(15,23,42,0)_100%)]"
        />
        {eyebrow && (
          <p className="inline-block rounded-2xl sm:rounded-full bg-deep-night/75 px-3 py-1 text-snow uppercase tracking-[0.3em] text-xs sm:text-sm mb-5">
            <Erotinrivi as="span" pino osat={typeof eyebrow === 'string' ? erotinOsat(eyebrow) : [eyebrow]} />
          </p>
        )}
        <h1
          className={`font-heading text-5xl sm:text-6xl md:text-7xl ${sovitus || (size === 'xl' ? 'lg:text-8xl xl:text-[clamp(96px,1.5vw_+_76.8px,115.2px)]' : 'xl:text-[clamp(96px,1.5vw_+_76.8px,115.2px)]')} text-snow tracking-wider leading-[0.95] mb-4 drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]${cjk ? ' [word-break:keep-all] [overflow-wrap:anywhere]' : ''}`}
          style={kaksiEm === null ? undefined : { ['--h1-em-lg' as string]: kaksiEm.toFixed(2), ['--h1-em-xl' as string]: (xlEm ?? kaksiEm).toFixed(2) }}
        >
          {titleStr !== null ? <Fraasit text={titleStr} lang={lang} /> : title}
          {yksiRivi && ' '}
          {subtitle && (
            <span
              className={`${yksiRivi ? 'block xl:inline xl:mt-0' : 'block'} mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]`}
              style={{
                background: 'linear-gradient(90deg, #EC4899 0%, #F472B6 50%, #EC4899 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {subStr !== null ? <Fraasit text={subStr} lang={lang} /> : subtitle}
            </span>
          )}
        </h1>
        {description && (
          <p className="text-snow/90 text-lg md:text-xl max-w-2xl xl:max-w-4xl mx-auto max-lg:w-fit max-lg:text-left font-body leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] xl:text-2xl rounded-3xl bg-[rgba(15,23,42,0.35)] shadow-[0_0_36px_20px_rgba(15,23,42,0.35)]">
            {description}
          </p>
        )}
        {children && <div className="mt-9">{children}</div>}
      </div>
    </section>
    <PageBreadcrumb currentLabel={crumbLabel} />
    </>
  )
}
