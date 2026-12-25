import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHtmlLang, useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'
import { KUUKAUDET } from '../data/kuukaudet'
import { isSummerSeason } from '../lib/season'
import { Nuoli } from './evOsat'
import { ilmanNuolta } from './nt'

/**
 * Yläkuva kuukauden mukaan: touko–elo Pallastunturi kesäkuussa, syyskuu ruskainen Paistunturin erämaa, loka–huhti talvikuva.
 * Tietokoneella ja puhelimella oma rajaus, jotta aihe näkyy kummassakin.
 */
export function etusivunKuva(): { src: string; mobiili?: string; kohta?: string } {
  const m = new Date().getMonth() + 1
  if (m === 9) return { src: '/images/hero-home-autumn.webp' }
  if (isSummerSeason()) return { src: '/images/hero-home.webp' }
  return { src: '/images/hero-koti-talvi.webp', mobiili: '/images/hero-koti-talvi-m.webp' }
}

const etumerkki = (n: number) => String(n).replace('-', '−')

/** Koko leveyden yläosa ja kuukauden valinta: mitä luonnossa näkee, päivän pituus, lämpötila, revontulet ja yksi sääntö. */
export default function EtusivunYlaosa() {
  const lang = useLang()
  const locale = useHtmlLang()
  const to = useLocalePath()
  const c = COPY[lang].home
  const k = c.kuukausi
  const [kk, setKk] = useState(() => new Date().getMonth())
  const luvut = KUUKAUDET[kk]
  const teksti = k.months[kk]
  const kuva = etusivunKuva()
  const kuut = Array.from({ length: 12 }, (_, i) => {
    const nimi = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, i, 15)))
    return nimi.charAt(0).toLocaleUpperCase(locale) + nimi.slice(1)
  })
  const tunnit = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(luvut.tunnit)
  const liitos = lang === 'ja' || lang === 'zh-CN' ? '' : ' '

  return (
    <section className="sk-hero sk-hero--iso nt-etu">
      <div className="sk-hero-kuva">
        <picture>
          {kuva.mobiili && <source media="(max-width: 1023.98px)" srcSet={kuva.mobiili} />}
          <img src={kuva.src} alt={c.hero.alt ?? ''} loading="eager" decoding="async" fetchPriority="high" width={2560} height={1440} style={kuva.kohta ? { objectPosition: kuva.kohta } : undefined} />
        </picture>
      </div>
      <div className="ev-sisus">
        <div className="sk-levy">
          <h1>{c.hero.title}{liitos}{c.hero.subtitle}</h1>
          <p className="sk-levy-johdanto">{c.hero.description}</p>
          <div className="nt-kk">
            <div className="nt-kk-valinta">
              <label htmlFor="nt-kk">{k.label}</label>
              <select id="nt-kk" value={kk} onChange={(e) => setKk(Number(e.target.value))}>
                {kuut.map((n, i) => <option key={n} value={i}>{n}</option>)}
              </select>
            </div>
            <div aria-live="polite">
              <p className="nt-kk-nakee">{teksti.see}</p>
              <dl>
                <div><dt>{k.day}</dt><dd>{luvut.tunnit === 24 ? k.dayAll : k.dayValue.replace('{h}', tunnit)}</dd></div>
                <div><dt>{k.temp}</dt><dd>{k.tempValue.replace('{max}', etumerkki(luvut.max)).replace('{min}', etumerkki(luvut.min))}</dd></div>
                <div><dt>{k.aurora}</dt><dd>{teksti.aurora}</dd></div>
                <div className="nt-kk-saanto"><dt>{k.rule}</dt><dd>{teksti.rule}</dd></div>
              </dl>
            </div>
          </div>
          <div className="sk-teko">
            <Link to={`${to('/seasons')}#${luvut.kausi}`} className="ev-nappi ev-nappi--teko">{k.cta}<Nuoli /></Link>
            <Link to={to('/national-parks')} className="ev-nappi sk-nappi-reuna">{ilmanNuolta(c.hero.secondaryCta)}<Nuoli /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}
