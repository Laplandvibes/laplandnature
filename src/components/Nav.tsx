import { useState, useEffect} from 'react'
import { Link, useLocation} from 'react-router-dom'
import { Menu, X} from 'lucide-react'
import Logo from './Logo'
import { useLang, useLocalePath } from '../i18n/useLang'

/** Ruudunlukijan nimet (gate:a11y-nimet, verkoston yhteinen sanasto). */
const HOME_LABEL: Record<string, string> = {
  en: 'LaplandNature home', fi: 'LaplandNature, etusivu', sv: 'LaplandNature, startsida', de: 'LaplandNature, Startseite',
  es: 'LaplandNature, página de inicio', fr: 'LaplandNature, page d’accueil', it: 'LaplandNature, pagina iniziale',
  nl: 'LaplandNature, startpagina', 'pt-BR': 'LaplandNature, página inicial', ja: 'LaplandNature ホーム', ko: 'LaplandNature 홈',
  'zh-CN': 'LaplandNature 首页',
}
const TOGGLE_MENU: Record<string, string> = {
  en: 'Toggle menu', fi: 'Avaa tai sulje valikko', sv: 'Öppna eller stäng menyn', de: 'Menü öffnen oder schließen',
  es: 'Abrir o cerrar el menú', fr: 'Ouvrir ou fermer le menu', it: 'Apri o chiudi il menu', nl: 'Menu openen of sluiten',
  'pt-BR': 'Abrir ou fechar o menu', ja: 'メニューを開閉', ko: '메뉴 열기/닫기', 'zh-CN': '打开或关闭菜单',
}
import { COPY } from '../locales/copy'
import EcosystemMenu from '../shared/EcosystemMenu'
import LanguageSwitcher from '../i18n/LanguageSwitcher'

/**
 * Uutisosion nimi navissa. Osion omat käännökset (src/news/i18n/*.json) ladataan laiskasti vasta
 * osiossa, joten yhden sanan taulukko on tässä — sama ratkaisu kuin App.tsx:n toimituslinjalinkissä.
 */
const NEWS_LABEL: Record<string, string> = {
  en: 'News', fi: 'Uutiset', de: 'Nachrichten', ja: 'ニュース', es: 'Noticias', 'pt-BR': 'Notícias',
  'zh-CN': '新闻', ko: '뉴스', fr: 'Actualités', it: 'Notizie', nl: 'Nieuws', sv: 'Nyheter',
}

/** Sama sivu loppukauttaviivasta riippumatta: sisääntulo on `/x/`, linkki voi olla `/x` (18.9.2026). */
const samePath = (a: string, b: string) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '')

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const lang = useLang()
  const to = useLocalePath()
  // Espanja 1280–1439 px: standardinavissa (reunat 32 px, sanamerkki 30 px) linkit
  // ylittivät rivin 5 px:llä (mitattu 2.10.2026), joten sivutila 10 → 8 px vain es:lle.
  const linkPad = lang === 'es' ? 'px-1.5 min-[90rem]:px-2.5' : lang === 'nl' ? 'px-2 min-[90rem]:px-2.5' : 'px-2.5'
  const c = COPY[lang].nav

  const links = [
    { href: to('/national-parks'), label: c.nationalParks },
    { href: to('/hiking-trails'), label: c.hiking },
    { href: to('/wildlife'), label: c.wildlife },
    { href: to('/northern-lights'), label: c.northernLights },
    { href: to('/seasons'), label: c.seasons },
    { href: to('/conservation'), label: c.conservation },
    { href: to('/freshwater'), label: c.freshwater },
    { href: to('/news'), label: NEWS_LABEL[lang] ?? NEWS_LABEL.en },
  ]

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 32)
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => { setOpen(false) }, [location.pathname])


  // Navi on aina tumma (deep-night) kuten verkoston muilla sivustoilla. Etusivun ylälaidassa se oli läpinäkyvä
  // vaalean sivupohjan päällä (hero alkaa vasta navin alta) ⇒ valkoinen sanamerkki ja ohjaimet 1,4:1; kerman
  // värisellä navilla taas vihreä NATURE oli 2,4:1. Tummalla: LAPLAND 17:1, NATURE 6,9:1, # 5:1.
  const logoVariant = 'dark'




  const LangDropdown = ({ dark }: { dark: boolean }) => (
    <div className="relative">
      <LanguageSwitcher tone={dark ? 'dark' : 'light'} />
    </div>
  )

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-deep-night border-b border-white/10 ${
          scrolled ? 'shadow-[0_2px_20px_rgba(15,23,42,0.35)]' : ''
        }`}
      >
        <div className="lv-navrivi max-w-screen-2xl mx-auto px-4 sm:px-6 xl:px-8 flex items-center justify-between h-16">
          <div className="lv-navvasen flex items-center gap-3 sm:gap-5 shrink-0">
            <EcosystemMenu lang={lang} currentDomain="laplandnature.com" variant="dark" />
            <div className="lv-wm-paikka">
              <Link to={to('/')} className="flex items-center shrink-0 min-h-11" aria-label={HOME_LABEL[lang] ?? HOME_LABEL.en}>
                <Logo variant={logoVariant} size="md" nav />
              </Link>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-0.5">
            {links.map((l) => {
              const active = samePath(location.pathname, l.href)
              return (
                <Link
                  key={l.href}
                  to={l.href}
                  // whitespace-nowrap + kapeampi sisennys 25.9.2026: työpöytävalikko alkaa 1280 px:stä,
                  // ja espanjan ja hollannin pidemmät nimet ("Aurora boreal", "Nationale parken")
                  // rivittyivät kahdelle riville juuri siinä leveydessä (7 löydöstä, portti `navi`).
                  className={`whitespace-nowrap ${linkPad} py-1.5 text-sm font-medium rounded-lg transition-colors ${
                    active
                      ? 'text-vibe-pink bg-vibe-pink/10'
                      : 'text-snow/90 hover:text-snow hover:bg-snow/10'
                  }`}
                >
                  {l.label}
                </Link>
              )
            })}
            <div className="ml-2 pl-3 border-l border-snow/20">
              <LangDropdown dark />
            </div>
          </div>

          <div className="xl:hidden flex items-center gap-2">
            <div className="relative inline-flex items-center">
              <LanguageSwitcher tone="dark" />
            </div>
            <button
              className={`inline-flex items-center justify-center min-h-11 min-w-11 p-2.5 rounded-lg transition-colors text-snow`}
              onClick={() => setOpen(!open)}
              aria-label={TOGGLE_MENU[lang] ?? TOGGLE_MENU.en}
              aria-expanded={open}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div className="xl:hidden fixed inset-0 z-40 pt-16 bg-cream overflow-y-auto">
          <div className="flex flex-col p-5 gap-1">
            {links.map((l) => {
              const active = samePath(location.pathname, l.href)
              return (
                <Link
                  key={l.href}
                  to={l.href}
                  className={`px-4 py-3.5 text-base font-medium rounded-xl transition-colors ${
                    active ? 'text-vibe-pink bg-vibe-pink/10' : 'text-deep-night hover:bg-vibe-pink/5'
                  }`}
                >
                  {l.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
