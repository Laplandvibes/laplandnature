import { useEffect, useState } from 'react'
import { ArrowUpRight, BedDouble, Maximize2, TreePine, Users } from 'lucide-react'
import { CABINS_API, lomarengasCabinUrl } from '../lib/affiliate'
import { trackAffiliateClick } from '../lib/analytics'
import { useLang, type Lang } from '../i18n/useLang'

// ─────────────────────────────────────────────────────────────────────────────
// ParkGateCabins — three Lomarengas cabins at national park gateways, inside
// the home page's "Plan a wilderness trip" band.
//
// Why (1.12.2026): the band was a heading, a lead and two buttons. The nightly
// sales-surface gate (scripts/audit_myyntipinnat.mjs) failed it every night from
// 11.11.2026: no product, picture or price, only "Find a stay" and "Browse
// guided trips". Vesa saw the proposal on 1.12.2026 and said "Toteuta kaikki".
//
// The SELECTION is ours: one 5-star cabin at each of three national park
// gateways, chosen from the live feed on 30.11.2026. The FACTS on each card are
// read live from the Worker's `/_cabins?ids=` parse of the Lomarengas product
// feed, so a changed or delisted cabin never sells itself here. A card whose id
// the feed no longer carries does not render; with fewer than two left the row
// disappears and the band keeps its two buttons. The ids are also checked by the
// nightly cabin gate (scripts/audit_cabins_live.mjs in lv-ops): change both.
//
// The feed carries no weekly prices since 26.9.2026 (withheld by the Worker),
// so the card shows size, bedrooms and capacity, and the source note says where
// the price for the reader's own dates is.
//
// The park line is our claim and it is geography, checkable on a map:
// Saariselkä is the main gateway to Urho Kekkonen National Park, Pyhätunturi
// village sits at the southern end of Pyhä-Luosto National Park, and
// Ylläsjärvi lies at the foot of Ylläs, the southern end of
// Pallas-Yllästunturi National Park.
// ─────────────────────────────────────────────────────────────────────────────

type Park = 'ukk' | 'pyha' | 'pallas'

const PICKS: ReadonlyArray<{ id: string; park: Park }> = [
  { id: '16454', park: 'ukk' },    // Nilikuru D9, Saariselkä — 5★, 112 m², 3 bedrooms
  { id: '16068', park: 'pyha' },   // Isokuru 3, Pyhätunturi — 5★, 122 m², 4 bedrooms
  { id: '4708', park: 'pallas' },  // Vanamoinen, Ylläsjärvi — 5★, 120 m², 3 bedrooms
]

interface Cabin {
  id: string
  name: string
  img: string
  slug: string
  place: string
  muni: string
  p?: number
  pe?: number
  sqm?: number
  br?: number
  stars?: number
}

interface CabinsPayload {
  updatedAt: string
  cabins?: Cabin[]
  groups?: Record<string, Cabin[]>
}

type Copy = {
  park: Record<Park, string>
  cta: string
  bedrooms: string
  sleeps: string
  sqm: string
  sourceNote: (d: string) => string
}

// cta, bedrooms, sleeps, sqm and sourceNote are laplandluxuryvillas-new
// CabinCarousel's native-read strings; the park lines are new (1.12.2026).
const COPY: Record<Lang, Copy> = {
  fi: {
    park: { ukk: 'Urho Kekkosen kansallispuiston portilla', pyha: 'Pyhä-Luoston kansallispuiston portilla', pallas: 'Pallas-Yllästunturin kansallispuiston portilla' },
    cta: 'Katso mökki', bedrooms: 'makuuhuonetta', sleeps: 'nukkuu', sqm: 'm²',
    sourceNote: (d) => `Tiedot Lomarenkaan omasta tuotesyötteestä, päivitetty ${d}. Hinnan näet valitsemillesi päiville Lomarenkaalla.`,
  },
  en: {
    park: { ukk: 'At the gateway to Urho Kekkonen National Park', pyha: 'At the gateway to Pyhä-Luosto National Park', pallas: 'At the gateway to Pallas-Yllästunturi National Park' },
    cta: 'See the cabin', bedrooms: 'bedrooms', sleeps: 'sleeps', sqm: 'm²',
    sourceNote: (d) => `Details from Lomarengas' own product feed, updated ${d}. See the price for your dates on Lomarengas.`,
  },
  de: {
    park: { ukk: 'Am Tor zum Urho-Kekkonen-Nationalpark', pyha: 'Am Tor zum Pyhä-Luosto-Nationalpark', pallas: 'Am Tor zum Pallas-Yllästunturi-Nationalpark' },
    cta: 'Hütte ansehen', bedrooms: 'Schlafzimmer', sleeps: 'Schlafplätze', sqm: 'm²',
    sourceNote: (d) => `Angaben aus dem Produktfeed von Lomarengas, aktualisiert am ${d}. Den Preis für Ihre Daten sehen Sie bei Lomarengas.`,
  },
  ja: {
    park: { ukk: 'ウルホ・ケッコネン国立公園の入口', pyha: 'ピュハ・ルオスト国立公園の入口', pallas: 'パッラス・ユッラストゥントゥリ国立公園の入口' },
    cta: 'コテージを見る', bedrooms: '寝室', sleeps: '定員', sqm: 'm²',
    sourceNote: (d) => `情報はLomarengasの商品フィードより。更新日 ${d}。ご希望の日程の料金はLomarengasでご確認ください。`,
  },
  es: {
    park: { ukk: 'A las puertas del Parque Nacional Urho Kekkonen', pyha: 'A las puertas del Parque Nacional Pyhä-Luosto', pallas: 'A las puertas del Parque Nacional Pallas-Yllästunturi' },
    cta: 'Ver la cabaña', bedrooms: 'dormitorios', sleeps: 'duerme', sqm: 'm²',
    sourceNote: (d) => `Datos del propio feed de productos de Lomarengas, actualizado el ${d}. Vea el precio para sus fechas en Lomarengas.`,
  },
  'pt-BR': {
    park: { ukk: 'Na entrada do Parque Nacional Urho Kekkonen', pyha: 'Na entrada do Parque Nacional Pyhä-Luosto', pallas: 'Na entrada do Parque Nacional Pallas-Yllästunturi' },
    cta: 'Ver a cabana', bedrooms: 'quartos', sleeps: 'acomoda', sqm: 'm²',
    sourceNote: (d) => `Dados do próprio feed de produtos da Lomarengas, atualizado em ${d}. Veja o preço para as suas datas na Lomarengas.`,
  },
  'zh-CN': {
    park: { ukk: '乌尔霍·凯科宁国家公园入口', pyha: '皮哈-卢奥斯托国家公园入口', pallas: '帕拉斯-于莱斯通图里国家公园入口' },
    cta: '查看小屋', bedrooms: '间卧室', sleeps: '可住', sqm: '平方米',
    sourceNote: (d) => `资料来自 Lomarengas 自有商品数据，更新于 ${d}。所选日期的价格请在 Lomarengas 查看。`,
  },
  ko: {
    park: { ukk: '우르호 케코넨 국립공원 입구', pyha: '퓌해-루오스토 국립공원 입구', pallas: '팔라스-윌래스툰투리 국립공원 입구' },
    cta: '오두막 보기', bedrooms: '침실', sleeps: '숙박', sqm: 'm²',
    sourceNote: (d) => `정보는 Lomarengas 자체 상품 피드 기준, ${d} 갱신. 원하는 날짜의 가격은 Lomarengas에서 확인하세요.`,
  },
  fr: {
    park: { ukk: 'Aux portes du parc national Urho Kekkonen', pyha: 'Aux portes du parc national de Pyhä-Luosto', pallas: 'Aux portes du parc national de Pallas-Yllästunturi' },
    cta: 'Voir le chalet', bedrooms: 'chambres', sleeps: 'couche', sqm: 'm²',
    sourceNote: (d) => `Informations issues du flux produits de Lomarengas, mis à jour le ${d}. Voyez le prix pour vos dates sur Lomarengas.`,
  },
  it: {
    park: { ukk: 'Alle porte del Parco nazionale Urho Kekkonen', pyha: 'Alle porte del Parco nazionale Pyhä-Luosto', pallas: 'Alle porte del Parco nazionale Pallas-Yllästunturi' },
    cta: 'Vedi la baita', bedrooms: 'camere', sleeps: 'posti letto', sqm: 'm²',
    sourceNote: (d) => `Dati dal feed prodotti di Lomarengas, aggiornato il ${d}. Il prezzo per le Sue date è su Lomarengas.`,
  },
  nl: {
    park: { ukk: 'Bij de ingang van Nationaal Park Urho Kekkonen', pyha: 'Bij de ingang van Nationaal Park Pyhä-Luosto', pallas: 'Bij de ingang van Nationaal Park Pallas-Yllästunturi' },
    cta: 'Bekijk het huisje', bedrooms: 'slaapkamers', sleeps: 'slaapt', sqm: 'm²',
    sourceNote: (d) => `Gegevens uit de eigen productfeed van Lomarengas, bijgewerkt op ${d}. De prijs voor uw data ziet u bij Lomarengas.`,
  },
  sv: {
    park: { ukk: 'Vid porten till Urho Kekkonens nationalpark', pyha: 'Vid porten till Pyhä-Luosto nationalpark', pallas: 'Vid porten till Pallas-Yllästunturi nationalpark' },
    cta: 'Se stugan', bedrooms: 'sovrum', sleeps: 'sover', sqm: 'm²',
    sourceNote: (d) => `Uppgifter från Lomarengas egen produktfeed, uppdaterad ${d}. Priset för dina datum ser du hos Lomarengas.`,
  },
}

/** The feed spells names as the owner typed them ("Nilikuru d9"); a proper name gets capitals. */
const properName = (s: string) => s.replace(/(^|[\s-])(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase())

/** Feed date in the reader's own date order (the feed gives an ISO timestamp). */
const feedDate = (iso: string, lang: Lang) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Helsinki' }).format(d)
}

export default function ParkGateCabins({ sid }: { sid: string }) {
  const lang = useLang()
  const c = COPY[lang] ?? COPY.en
  const [cabins, setCabins] = useState<Array<Cabin & { park: Park }> | null>(null)
  const [updatedAt, setUpdatedAt] = useState('')

  useEffect(() => {
    let live = true
    fetch(`${CABINS_API}?ids=${PICKS.map((p) => p.id).join(',')}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: CabinsPayload) => {
        if (!live) return
        const all = j.cabins ?? ([] as Cabin[]).concat(...Object.values(j.groups ?? {}))
        const byId = new Map(all.map((x) => [String(x.id), x]))
        setCabins(PICKS.flatMap((p) => {
          const cab = byId.get(p.id)
          return cab ? [{ ...cab, park: p.park }] : []
        }))
        setUpdatedAt(j.updatedAt || '')
      })
      .catch(() => { if (live) setCabins([]) })
    return () => { live = false }
  }, [])

  if (!cabins || cabins.length < 2) return null

  const fmt = (n: number) => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang, { maximumFractionDigits: 0 }).format(n)
  const date = feedDate(updatedAt, lang)

  return (
    <div className="mx-auto mb-8 max-w-5xl text-left">
      {/* Phone: one sideways row, the next card peeking in and the right edge fading
          (gate:asettelu katkaistu-rivi). From sm two across, from lg three; a lone
          third card on a tablet is centred at the same width. Columns follow the
          card count, so two cabins never leave an empty third column. */}
      <div className={`relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [mask-image:linear-gradient(to_right,#000_calc(100%_-_44px),transparent_100%)] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:[mask-image:none] ${cabins.length >= 3 ? 'lg:grid-cols-3 sm:max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 sm:max-lg:[&>*:last-child:nth-child(odd)]:justify-self-center sm:max-lg:[&>*:last-child:nth-child(odd)]:w-[calc(50%_-_0.625rem)]' : ''}`}>
        {cabins.map((cab) => {
          const href = lomarengasCabinUrl(cab.slug, `${sid}_cabin_${cab.id}`, lang)
          const name = properName(cab.name)
          return (
            <a
              key={cab.id}
              href={href}
              target="_blank"
              rel="sponsored nofollow noopener"
              onClick={() => trackAffiliateClick('lomarengas', `${sid}_cabin_${cab.id}`, href)}
              className="group flex min-w-[80%] snap-start flex-col overflow-hidden rounded-2xl border border-deep-night/10 bg-white no-underline shadow-[0_18px_40px_-28px_rgba(15,23,42,0.55)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_28px_56px_-28px_rgba(15,23,42,0.6)] sm:min-w-0"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-deep-night/5">
                <img
                  src={cab.img}
                  alt={`${name}, ${cab.place}`}
                  translate="no"
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-deep-night/65" translate="no">
                  {cab.place === cab.muni ? cab.place : `${cab.place}, ${cab.muni}`}
                </p>
                <p className="mt-1.5 inline-flex items-start gap-1.5 text-[13px] font-semibold leading-snug text-emerald-800">
                  <TreePine className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {c.park[cab.park]}
                </p>
                <h3 className="mt-2 font-heading text-2xl leading-tight tracking-wide text-deep-night" translate="no">{name}</h3>
                <ul className="mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-deep-night/75">
                  {cab.sqm ? (
                    <li className="inline-flex items-center gap-1.5">
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {fmt(cab.sqm)} {c.sqm}
                    </li>
                  ) : null}
                  {cab.br ? (
                    <li className="inline-flex items-center gap-1.5">
                      <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
                      {cab.br} {c.bedrooms}
                    </li>
                  ) : null}
                  {cab.p ? (
                    <li className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {c.sleeps} {cab.p}{cab.pe ? `+${cab.pe}` : ''}
                    </li>
                  ) : null}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#BE185D] group-hover:underline">
                  {c.cta}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </a>
          )
        })}
      </div>
      {date && (
        <p className="mt-3 text-sm leading-relaxed text-deep-night/70 max-lg:w-fit">{c.sourceNote(date)}</p>
      )}
    </div>
  )
}
