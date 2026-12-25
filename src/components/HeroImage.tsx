import type { ReactNode } from 'react'
import PageBreadcrumb from './PageBreadcrumb'
import { useLang } from '../i18n/useLang'
import { isSummerSeason } from '../lib/season'

interface HeroImageProps {
  image: string
  /** Talvikuva marras–huhtikuulle (Hero 25.12.2026, kohta 13). Kesä- ja syyskuva omalla kaudellaan. */
  talvi?: { image: string; alt: string; objectPosition?: string }
  title: ReactNode
  subtitle?: ReactNode
  description?: ReactNode
  children?: ReactNode
  priority?: boolean
  alt?: string | null
  objectPosition?: string
  crumbLabel?: string
}

/** Marras–huhtikuu. `seasonal()` vaihtaa jo lokakuussa, jolloin maa on vielä usein lumeton. */
const onTalvi = () => !isSummerSeason() && new Date().getMonth() !== 9

/**
 * Alasivun yläosa, sama kuin mallissa (laplandskiresorts PageHero): puhelimella kuva ylhäällä liukuen pohjaan ja teksti alla,
 * tietokoneella valkoinen kortti, jossa teksti vasemmalla ja puhdas valokuva oikealla. Murupolku on kortin sisällä.
 */
export default function HeroImage({ image, talvi, title, subtitle, description, children, priority = false, alt, objectPosition, crumbLabel }: HeroImageProps) {
  const lang = useLang()
  const liitos = lang === 'ja' || lang === 'zh-CN' ? '' : ' '
  const kuva = talvi && onTalvi() ? talvi : { image, alt, objectPosition }
  const altText = kuva.alt ?? ''
  return (
    <section className="sk-hero">
      <div className="ev-sisus">
        <div className="sk-hero-kortti">
          <div className="sk-hero-kuva">
            <img
              src={`/images/${kuva.image}`}
              alt={altText}
              {...(altText === '' ? { 'aria-hidden': true } : {})}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding={priority ? 'sync' : 'async'}
              style={kuva.objectPosition ? { objectPosition: kuva.objectPosition } : undefined}
              width={1600}
              height={1000}
            />
          </div>
          <div className="sk-levy">
            <div className="sk-murut"><PageBreadcrumb currentLabel={crumbLabel} /></div>
            <h1>{title}{subtitle ? <>{liitos}{subtitle}</> : null}</h1>
            {description && <p className="sk-levy-johdanto">{description}</p>}
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
