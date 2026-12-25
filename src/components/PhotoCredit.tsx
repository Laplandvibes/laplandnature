import { creditFor } from '../data/photoCredits'
import { useLang } from '../i18n/useLang'

const OTSIKKO: Record<string, string> = {
  en: 'Photo credits',
  fi: 'Kuvien tekijät',
  de: 'Bildnachweise',
  ja: '写真のクレジット',
  es: 'Créditos de las fotos',
  'pt-BR': 'Créditos das fotos',
  'zh-CN': '图片来源',
  ko: '사진 출처',
  fr: 'Crédits photo',
  it: 'Crediti fotografici',
  nl: 'Fotocredits',
  sv: 'Fotografer',
}

/**
 * Kuvien tekijät yhtenä avattavana rivinä sivun lopussa (SAANNOT 15, 83 c, 121).
 * Kuvan päällä ei näytetä kuvatekstiä, tekijää eikä lisenssiä. Jokainen sivu antaa
 * näkyvien kuvien polut; saman kuvan tekijä näytetään vain kerran.
 */
export function PhotoCreditsList({ srcs }: { srcs: string[] }) {
  const lang = useLang()
  const seen = new Set<string>()
  const rows = srcs
    .map((s) => ({ s, c: creditFor(s) }))
    .filter((r) => {
      const c = r.c
      if (!c || seen.has(c.sourceId)) return false
      seen.add(c.sourceId)
      return true
    })
  if (rows.length === 0) return null
  const sep = lang === 'ja' || lang === 'zh-CN' ? '、' : ', '
  return (
    <section className="nt-kuvat px-4 py-4">
      <div className="ev-sisus">
        <details className="sk-tekijat">
          <summary>{OTSIKKO[lang] ?? OTSIKKO.en} ({rows.length})</summary>
          <ul>
            {rows.map(({ c }) => (
              <li key={c!.sourceId}>
                {c!.place && <><span lang="fi">{c!.place}</span>{sep}</>}
                {c!.author}
                {c!.license && c!.license !== 'own' && c!.license !== 'partner' && (
                  <>
                    {sep}
                    {c!.licenseUrl ? (
                      <a href={c!.licenseUrl} target="_blank" rel="license noopener">{c!.license}</a>
                    ) : c!.license}
                  </>
                )}
                {c!.sourceUrl && (
                  <>
                    {sep}
                    <a href={c!.sourceUrl} target="_blank" rel="noopener">{lang === 'fi' ? 'lähde' : 'source'}</a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}
