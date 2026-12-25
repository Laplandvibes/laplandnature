import AffiliateCTA from './AffiliateCTA'
import { Nuoli, OsionOtsikko } from './evOsat'
import { KorttiKuva } from './nt'
import { HINNAT_LUETTU, HINTA_VOIMASSA_PV, RETKET, paikkaJaKesto } from '../data/retkikortit'
import { useHtmlLang, useLang } from '../i18n/useLang'
import { COPY } from '../locales/copy'

/** Neljä omaa retkikorttia (Hero 25.12.2026, kohta 3): näkyvät ilman evästelupaa, linkki GetYourGuiden retkelle. */
export default function Retkikortit() {
  const lang = useLang()
  const locale = useHtmlLang()
  const c = COPY[lang].home.retket
  const luettu = new Date(`${HINNAT_LUETTU}T00:00:00Z`)
  const tuore = Date.now() - luettu.getTime() < (HINTA_VOIMASSA_PV + 1) * 864e5
  const pvm = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(luettu)
  const euro = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  // Saksan päiväys päättyy vuosilukuun, suomen lause pisteeseen: piste on kielitiedostossa.
  return (
    <section data-lv-sales-surface="gyg-activities">
      <div className="ev-sisus">
        <OsionOtsikko otsikko={c.h2} johdanto={tuore ? c.lead.replace('{d}', pvm) : c.leadIlman} />
        <ul className="nt-ruudut nt-ruudut-4">
          {RETKET.map((r) => (
            <li key={r.avain}>
              <AffiliateCTA partner="activities" sid={r.sid} destination={r.polku} className="ev-kortti">
                <KorttiKuva nimi={`retki-${r.avain}`} />
                <div className="ev-kortti-teksti">
                  <h3>{c[r.avain]}</h3>
                  <p>{paikkaJaKesto(r, lang)}</p>
                  {tuore && <p className="ev-fakta">{r.alkaen ? c.alkaen.replace('{p}', euro.format(r.hinta)) : euro.format(r.hinta)}</p>}
                  <span className="ev-linkki">{c.cta}<Nuoli suunta="ulos" /></span>
                </div>
              </AffiliateCTA>
            </li>
          ))}
        </ul>
        <p className="nt-selite">{c.ehto}</p>
      </div>
    </section>
  )
}
