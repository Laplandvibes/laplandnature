import type { CSSProperties } from 'react';

// Uusi logo (Vesa 20.12.2026): kuva public/brand, virallinen kopio kansiosta Shared/brandi. Leveys / korkeus; koko ja keskilinja: index.css LV-LOGO.
const WM_STYLE = { '--lv-wm-s': 9.064 } as CSSProperties;

interface LogoProps {
  /** "light" = dark text on light bg (default for nav on cream pages).
   *  "dark"  = white text on dark bg (used over Hero gradient). */
  variant?: 'light' | 'dark'
  className?: string
  size?: 'sm' | 'md' | 'lg'
  /** Navin sanamerkki: koko puhelin- ja tablettinavissa vapaan tilan mukaan (index.css LV-NAV-SANAMERKKI). */
  nav?: boolean
}

const SIZE = {
  sm: 'text-xl sm:text-2xl',
  md: 'text-2xl sm:text-[28px] xl:text-3xl',
  lg: 'text-4xl sm:text-5xl md:text-6xl',
}

/**
 * Canonical LV hashtag-logo pattern: pink # + LAPLAND + brand suffix.
 * Uses TEXT spans (no Lucide Hash icon) — required by brand spec.
 */
export default function Logo({ className = '', size = 'md', nav = false }: LogoProps) {
  const base = SIZE[size]
  return (
    <span translate="no"
      className={`notranslate font-heading tracking-wide leading-none ${base}${nav ? ' lv-wm' : ''} ${className}`}
      data-lv-sanamerkki={nav ? '' : undefined}
      style={nav ? WM_STYLE : undefined}
      aria-label="LaplandNature"
    >
      {/* Virallinen logo kuvana, aina yhdellä rivillä (Vesa 20.12.2026). Teksti ruudunlukijalle ja hakukoneelle. */}
      <img src="/brand/laplandnature-tummalle.svg" alt="" width={1283} height={142} className="lv-merkki" draggable={false} />
      <span className="sr-only">#LAPLANDNATURE</span>
    </span>
  )
}
