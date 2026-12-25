import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import EcosystemMenu from '../shared/EcosystemMenu'
import LanguageSwitcher from '../i18n/LanguageSwitcher'
import { useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'
import '../shared/uusiIlme/ylapalkki.css'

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
const NEWS_LABEL: Record<string, string> = {
  en: 'News', fi: 'Uutiset', de: 'Nachrichten', ja: 'ニュース', es: 'Noticias', 'pt-BR': 'Notícias',
  'zh-CN': '新闻', ko: '뉴스', fr: 'Actualités', it: 'Notizie', nl: 'Nieuws', sv: 'Nyheter',
}
const samePath = (a: string, b: string) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '')
const WM_STYLE = { ['--lv-wm-k' as string]: 9.06 }

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const lang = useLang()
  const to = useLocalePath()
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
    const handler = () => setScrolled(window.scrollY > 24)
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])
  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <>
      <header className={`yp${scrolled ? ' yp--vieritetty' : ''} fixed top-0 inset-x-0 z-50`}>
        <div className="lv-navrivi max-w-screen-2xl mx-auto px-4 sm:px-6 xl:px-8 flex items-center justify-between gap-4 h-16">
          <div className="lv-navvasen flex items-center gap-2 sm:gap-5 min-w-0">
            <EcosystemMenu lang={lang} currentDomain="laplandnature.com" variant="light" />
            <div className="lv-wm-paikka">
              <Link to={to('/')} className="flex items-center shrink-0 min-h-11" aria-label={HOME_LABEL[lang] ?? HOME_LABEL.en}>
                <span translate="no" className="notranslate lv-wm text-2xl sm:text-3xl leading-none inline-block" data-lv-sanamerkki="" style={WM_STYLE}>
                  <img src="/brand/laplandnature-tummalle.svg" alt="" width={1283} height={142} className="lv-merkki" />
                  <span className="sr-only">#LAPLANDNATURE</span>
                </span>
              </Link>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-0.5" aria-label={c.openMenu || 'Menu'}>
            {links.map((l) => {
              const active = samePath(location.pathname, l.href)
              return (
                <Link
                  key={l.href}
                  to={l.href}
                  className={`whitespace-nowrap px-2 py-1.5 text-[13px] font-semibold rounded-lg no-underline transition-colors ${active ? 'text-[#BE185D] bg-[#EAF2FB]' : 'text-[#0F172A] hover:text-[#002F6C] hover:bg-[#EAF2FB]'}`}
                >
                  {l.label}
                </Link>
              )
            })}
            <div className="ml-2">
              <LanguageSwitcher tone="light" />
            </div>
          </nav>

          <div className="xl:hidden flex items-center gap-2 shrink-0">
            <LanguageSwitcher tone="light" />
            <button
              type="button"
              className="yp-nappi inline-flex items-center justify-center min-h-11 min-w-11 p-2.5 rounded-full transition-colors"
              onClick={() => setOpen(!open)}
              aria-label={TOGGLE_MENU[lang] ?? TOGGLE_MENU.en}
              aria-expanded={open}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="yp-peite xl:hidden fixed inset-0 z-40 pt-16 overflow-y-auto">
          <nav className="flex flex-col p-5 gap-1">
            {links.map((l) => {
              const active = samePath(location.pathname, l.href)
              return (
                <Link
                  key={l.href}
                  to={l.href}
                  className={`px-4 py-3.5 text-base font-semibold rounded-xl no-underline transition-colors ${active ? 'text-[#BE185D] bg-[#EAF2FB]' : 'text-[#0F172A] hover:bg-[#EAF2FB]'}`}
                >
                  {l.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </>
  )
}
