import { useId, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Karttakerrokset samasta rajauksesta (Lappi ylhäältä, 1.12.2026).
 *
 * Ensimmäinen kerros on pohja (ilmakuva). Kun lukija valitsee toisen kerroksen, se piirtyy pohjan päälle
 * ja liukusäädin kuvan alla siirtää rajaa: vasemmalla pohja, oikealla valittu kerros.
 * Säädin on kuvan ALLA eikä kuvan päällä, jotta puhelimella kuvan kohdalta voi vierittää sivua.
 *
 * Numerot ovat kuvassa pelkkiä merkkejä (aria-hidden); teksti on kuvan alla listana, koska kuvan päälle
 * kirjoitettu nimi olisi puhelimella liian pieni luettavaksi. Paikat (x, y) ovat prosentteja rajauksesta,
 * luettu Maanmittauslaitoksen peruskartasta, ei silmämääräisesti ilmakuvasta.
 *
 * Ei animaatiokirjastoa: kerroksen vaihto on CSS:n opacity-siirtymä, raja on clip-path.
 */
export interface ViewerLayer {
  key: string
  label: string
  /** Polku ilman kokoa ja päätettä, esim. /images/from-above/viiankiaapa/kuvio-ilmakuva */
  src: string
  alt: string
  credit: string
  legend?: ReactNode
}
export interface ViewerMarker { n: number; x: number; y: number; text: string }
export interface ViewerArea { label: string; x0: number; y0: number; x1: number; y1: number }

export default function LayerViewer({
  layers, ratio, markers = [], areas = [], ui, priority = false, className = '',
}: {
  layers: ViewerLayer[]
  ratio: string
  markers?: ViewerMarker[]
  areas?: ViewerArea[]
  ui: { choose: string; compare: string; left: string; right: string }
  priority?: boolean
  className?: string
}) {
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(50)
  const id = useId()
  const base = layers[0]
  const top = layers[active]
  const comparing = active > 0
  // Kuva ja säädin mahtuvat yhtä aikaa näytölle: kehyksen korkeus enintään ~72 % näytön korkeudesta.
  const [rw, rh] = ratio.split('/').map((v) => Number(v.trim()))
  const maxWidth = `min(100%, calc(72svh * ${rw / rh}))`

  const img = (l: ViewerLayer, extra: string, style?: CSSProperties, eager = false) => (
    <img
      src={`${l.src}-1600.webp`}
      srcSet={`${l.src}-800.webp 800w, ${l.src}-1600.webp 1600w`}
      sizes="(min-width: 1024px) 960px, 100vw"
      alt={l.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${extra}`}
      style={style}
    />
  )

  return (
    <figure className={`lv-layerviewer mx-auto w-full ${className}`} style={{ maxWidth }}>
      <div role="group" aria-label={ui.choose} className="mb-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${layers.length}, minmax(0, 1fr))` }}>
        {layers.map((l, i) => (
          <button
            key={l.key}
            type="button"
            aria-pressed={i === active}
            aria-controls={`${id}-frame`}
            onClick={() => setActive(i)}
            className={`min-h-11 rounded-full border px-3 py-2 text-sm font-semibold leading-tight transition-colors ${
              i === active
                ? 'border-deep-night bg-deep-night text-snow'
                : 'border-deep-night/20 bg-snow text-deep-night hover:border-deep-night/50'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div id={`${id}-frame`} className="relative overflow-hidden rounded-2xl bg-mist" style={{ aspectRatio: ratio }}>
        {img(base, '', undefined, priority)}
        {layers.slice(1).map((l, i) => (
          <div
            key={l.key}
            aria-hidden={active !== i + 1}
            className={`absolute inset-0 transition-opacity duration-200 ${active === i + 1 ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          >
            {active === i + 1 && img(l, '')}
          </div>
        ))}

        {comparing && (
          <>
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.35)]" style={{ left: `${pos}%` }} />
            <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 rounded bg-[rgba(15,23,42,0.82)] px-2 py-1 text-xs font-semibold text-white">{base.label}</span>
            <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 rounded bg-[rgba(15,23,42,0.82)] px-2 py-1 text-xs font-semibold text-white">{top.label}</span>
          </>
        )}

        {areas.map((a) => (
          <div
            key={a.label}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-sm border-2 border-dashed border-white shadow-[0_0_0_1px_rgba(15,23,42,0.4)]"
            style={{ left: `${a.x0}%`, top: `${a.y0}%`, width: `${a.x1 - a.x0}%`, height: `${a.y1 - a.y0}%` }}
          >
            <span className="absolute bottom-0 left-0 whitespace-nowrap rounded-tr-sm bg-[rgba(15,23,42,0.82)] px-1.5 py-0.5 text-xs font-semibold text-white">{a.label}</span>
          </div>
        ))}

        {markers.map((m) => (
          <span
            key={m.n}
            aria-hidden="true"
            className="pointer-events-none absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm font-bold text-deep-night shadow-[0_1px_4px_rgba(0,0,0,0.5)] ring-2 ring-deep-night"
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
          >
            {m.n}
          </span>
        ))}

        <span className="pointer-events-none absolute bottom-0 right-0 z-10 max-w-[85%] rounded-tl bg-black/55 px-1.5 py-[2px] text-right text-[9px] leading-tight text-white sm:text-[10px]">
          {comparing ? <>{base.credit}<br />{top.credit}</> : base.credit}
        </span>
      </div>

      {comparing && (
        <div className="mt-3 flex items-center gap-3">
          <span className="shrink-0 text-xs font-semibold text-deep-night/70">{base.label}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label={ui.compare}
            aria-controls={`${id}-frame`}
            className="lv-compare-range h-11 w-full cursor-ew-resize accent-[#0F172A]"
          />
          <span className="shrink-0 text-xs font-semibold text-deep-night/70">{top.label}</span>
        </div>
      )}

      {top.legend && <div className="mt-3">{top.legend}</div>}

      {markers.length > 0 && (
        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {markers.map((m) => (
            <li key={m.n} className="flex items-start gap-3 text-sm leading-relaxed text-deep-night/80">
              <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-deep-night text-xs font-bold text-snow">{m.n}</span>
              <span>{m.text}</span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  )
}
