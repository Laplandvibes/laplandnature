import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import FaqLinks, { type FaqNavKey } from './FaqLinks'
import HubLink from './HubLink'
import { Kysymykset, Nuoli, OsionOtsikko } from './evOsat'
import { KORTTIKUVAT, KORTTIKUVA_KOHTA, type Korttikuva } from '../data/korttikuvat'

/** Linkkiteksteissä on vanhasta ilmeestä perua "→". Nuoli piirretään nyt kuvana. */
export const ilmanNuolta = (s: string) => s.replace(/\s*[→➔➜]\s*$/, '').trim()

/** Kortin kuva 3:2. Koristeellinen: kortin otsikko kertoo saman paikan tai lajin. */
export function KorttiKuva({ nimi }: { nimi: Korttikuva }) {
  return (
    <div className="ev-kortti-kuva">
      <img
        src={KORTTIKUVAT[nimi]}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        width={1200}
        height={800}
        style={KORTTIKUVA_KOHTA[nimi] ? { objectPosition: KORTTIKUVA_KOHTA[nimi] } : undefined}
      />
    </div>
  )
}

export function Ukk({ h2, items, links }: { h2: string; items: readonly { q: string; a: string }[]; links?: FaqNavKey[][] }) {
  return (
    <>
      <OsionOtsikko otsikko={h2} />
      <Kysymykset items={items.map((f, i) => ({ q: f.q, a: <><p>{f.a}</p><FaqLinks keys={links?.[i]} /></> }))} />
    </>
  )
}

/** Sivun lopun jatkolinkit. Yhdessä rivissä on enintään yksi pinkki nappi (Hero 25.12.2026, kohta 18). */
export function JatkoLinkki({ to, hub, placement, teksti, pinkki, kevyt }: { to?: string; hub?: string; placement?: string; teksti: string; pinkki?: boolean; kevyt?: boolean }) {
  const luokka = kevyt ? 'ev-linkki' : `ev-nappi ${pinkki ? 'ev-nappi--teko' : 'ev-nappi--toinen'}`
  const sisus: ReactNode = <>{ilmanNuolta(teksti)}<Nuoli suunta={hub ? 'ulos' : 'oikea'} /></>
  return hub
    ? <HubLink href={hub} placement={placement ?? ''} className={luokka}>{sisus}</HubLink>
    : <Link to={to ?? '/'} className={luokka}>{sisus}</Link>
}

/** Muistilista ennen lähtöä: otsikko ja pinkit pallot, ei viivakuvaketta. */
export function Muistilista({ otsikko, kohdat }: { otsikko: string; kohdat: readonly string[] }) {
  return (
    <div className="nt-muisti">
      <h3>{otsikko}</h3>
      <ul>{kohdat.map((k) => <li key={k}>{k}</li>)}</ul>
    </div>
  )
}

/** Yön tai illan kulku ajan mukaan. */
export function Kulku({ vaiheet }: { vaiheet: readonly { time: string; title: string; body: string; highlight?: boolean }[] }) {
  return (
    <ol className="nt-kulku">
      {vaiheet.map((s) => (
        <li key={s.time} className={s.highlight ? 'nt-kulku-huippu' : undefined}>
          <span className="nt-kulku-aika">{s.time}</span>
          <div>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Ohjekortit({ kortit }: { kortit: readonly { title: string; body: string }[] }) {
  return (
    <div className="nt-ohjeet">
      {kortit.map((k) => (
        <div key={k.title}>
          <h3>{k.title}</h3>
          <p>{k.body}</p>
        </div>
      ))}
    </div>
  )
}

/** Pitkän reitin osuudet: 2 x 2 tietokoneella. Osuuden tuvat ja levähdyspaikat viimeisellä rivillä. */
export function Osuudet({ osuudet }: { osuudet: readonly { day: string; title: string; body: string; note: string }[] }) {
  return (
    <ol className="nt-osuudet">
      {osuudet.map((d) => (
        <li key={d.day}>
          <p className="nt-osuus-nro">{d.day.replace(/\s+·\s+/g, ', ')}</p>
          <h3>{d.title}</h3>
          <p>{d.body}</p>
          <p className="nt-paikka">{d.note}</p>
        </li>
      ))}
    </ol>
  )
}

/** Sivun lopun paneeli: otsikko, yksi lause ja nappirivi. Teksti on napin yläpuolella, joten rivi mahtuu yhdelle riville. */
export function Loppu({ otsikko, teksti, children, lisaa }: { otsikko: string; teksti: string; children: ReactNode; lisaa?: ReactNode }) {
  return (
    <div className="ev-paneeli nt-loppu">
      <h2 className="ev-h2">{otsikko}</h2>
      <p>{teksti}</p>
      <div className="nt-napit">{children}</div>
      {lisaa && <div className="nt-lisaa">{lisaa}</div>}
    </div>
  )
}
