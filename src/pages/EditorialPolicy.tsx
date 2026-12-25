import SEO from '../components/SEO'
import { useLang } from '../i18n/useLang'
import { COPY } from '../locales/copy'

export default function EditorialPolicy() {
  const lang = useLang()
  const c = COPY[lang].editorial
  return (
    <>
      <SEO
        title={c.metaTitle}
        description={c.metaDescription}
        canonicalPath="/editorial-policy"
      />
      <div className="bg-deep-night pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-snow tracking-wide leading-tight mb-2 break-words">
            {c.h1}
          </h1>
          <p className="text-snow/70 text-sm mb-10">{c.lastUpdated}</p>
          <div className="space-y-8 text-snow/80 leading-relaxed">
            {c.sections.map((s) => (
              <section key={s.h2}>
                <h2 className="font-heading font-semibold text-2xl text-snow tracking-wide mb-3">{s.h2}</h2>
                <p>{s.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
