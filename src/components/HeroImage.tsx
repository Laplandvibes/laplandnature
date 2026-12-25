import type { ReactNode } from 'react'
import PageBreadcrumb from './PageBreadcrumb'
import { useLang } from '../i18n/useLang'

interface HeroImageProps {
  image: string
  eyebrow?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  description?: ReactNode
  size?: 'lg' | 'xl'
  children?: ReactNode
  priority?: boolean
  alt?: string | null
  overlay?: 'default' | 'feature'
  align?: 'center' | 'top'
  objectPosition?: string
  crumbLabel?: string
  pictureClass?: string
  imgClass?: string
  style?: React.CSSProperties
}

/**
 * Uuden ilmeen yläosa: valokuva puhtaana omana lohkonaan ja teksti alla vaalealla pohjalla.
 * Ei tummennusta eikä tekstiä kuvan päälle.
 */
export default function HeroImage({
  image,
  eyebrow,
  title,
  subtitle,
  description,
  children,
  priority = false,
  alt,
  objectPosition,
  crumbLabel,
}: HeroImageProps) {
  const lang = useLang()
  const liitos = lang === 'ja' || lang === 'zh-CN' ? '' : ' '
  const derivedAlt = typeof title === 'string' ? `${title} in Finnish Lapland` : ''
  const decorative = alt === null
  const altText = decorative ? '' : (alt ?? derivedAlt)
  return (
    <>
      <section className="pt-5 sm:pt-8 pb-2">
        <div className="ev-sisus">
          <div className="grid overflow-hidden rounded-[26px] border border-[#B4C7DD] bg-white shadow-[var(--ev-varjo)] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
            <div className="order-1 relative min-h-[220px] sm:min-h-[340px] lg:order-2 lg:min-h-[430px] bg-[#DCE9F7]">
              <picture>
                <img
                  src={`/images/${image}`}
                  alt={altText}
                  {...(decorative || altText === '' ? { 'aria-hidden': true } : {})}
                  loading={priority ? 'eager' : 'lazy'}
                  fetchPriority={priority ? 'high' : 'auto'}
                  decoding={priority ? 'sync' : 'async'}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={objectPosition ? { objectPosition } : undefined}
                  width={1600}
                  height={1000}
                />
              </picture>
            </div>
            <div className="order-2 flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-11 lg:order-1 lg:px-12">
              {eyebrow && (
                <p className="m-0 mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#002F6C] sm:text-sm">
                  {eyebrow}
                </p>
              )}
              <h1 className="m-0 font-heading text-[clamp(32px,5vw,58px)] font-bold leading-[1.04] tracking-[-0.03em] text-[#0F172A] text-balance">
                {title}
                {subtitle ? <>{liitos}{subtitle}</> : null}
              </h1>
              {description && (
                <p className="mt-4 mb-0 max-w-[62ch] text-[17px] leading-[1.6] text-[#0F172A] sm:text-[19px]">
                  {description}
                </p>
              )}
              {children && <div className="mt-6">{children}</div>}
            </div>
          </div>
        </div>
      </section>
      <PageBreadcrumb currentLabel={crumbLabel} />
    </>
  )
}
