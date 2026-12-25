import Breadcrumbs from '../shared/Breadcrumbs'
import { useLang, useLocalePath } from '../i18n/useLang'
import { COPY } from '../locales/copy'

/** Murupolku yläkortin sisällä, otsikon yläpuolella (Hero 25.12.2026, kohta 17). Piilossa etusivulla ja sivuilla ilman nimeä. */
export default function PageBreadcrumb({ currentLabel }: { currentLabel?: string } = {}) {
  const lang = useLang()
  const c = COPY[lang]
  const to = useLocalePath()
  const labelMap: Record<string, string> = {
    '/national-parks': c.nav.nationalParks,
    '/hiking-trails': c.nav.hiking,
    '/wildlife': c.nav.wildlife,
    '/northern-lights': c.nav.northernLights,
    '/seasons': c.nav.seasons,
    '/conservation': c.nav.conservation,
    // 26.9.2026: /freshwater was missing, so the Vesistöt page had no breadcrumb at all.
    '/freshwater': c.nav.freshwater,
  }
  return (
    <Breadcrumbs
      lang={lang}
      to={to}
      labelMap={labelMap}
      currentLabel={currentLabel}
      className="text-[#334155]"
      accentClassName="hover:text-[#002F6C]"
      containerClassName="p-0"
    />
  )
}
