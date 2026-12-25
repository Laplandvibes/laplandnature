import { use } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang, useLocalePath } from '../i18n/useLang';
import { ARTICLE_BY_SLUG, ARTICLES, loadAllTexts, loadText, loadUi } from './registry';
import { formatDate, labelPrefix } from './format';
import Prose from './Prose';
import NewsCard from './NewsCard';
import { NewsAds, NewsChrome, NotFoundPage, SITE, useNewsHead } from './site';
import type { NewsMeta } from './types';
import ShareBar, { ShareButton } from '../shared/ShareBar/ShareBar';
import { Erotinrivi } from '../shared/Erotin';

export default function NewsArticle() {
  const { slug = '' } = useParams();
  const meta = ARTICLE_BY_SLUG[slug];
  if (!meta) return <NotFoundPage />;
  return <ArticleView key={meta.slug} meta={meta} />;
}

function ArticleView({ meta }: { meta: NewsMeta }) {
  const lang = useLang();
  const to = useLocalePath();
  const text = use(loadText(meta.slug, lang));
  const ui = use(loadUi(lang));
  const all = use(loadAllTexts(lang));
  // 14.10.2026: kaksi juttua kahteen palstaan (oli kolme kolmeen): 299 px:n palstassa 34 px:n otsikko kiersi
  // kolmelle riville useimmilla kielillä (audit_otsikkorivit, feedback_otsikot_ei_turhia_kolmirivisia).
  const others = ARTICLES.filter((a) => a.slug !== meta.slug).slice(0, 2);
  const path = `${SITE.path}/${meta.slug}`;
  const canonical = `${SITE.origin}${to(path)}/`;
  const image = `${SITE.origin}${meta.hero.src}`;
  const credit = meta.hero.credit;

  const head = useNewsHead({
    title: text.seoTitle ?? text.title,
    description: text.description,
    path,
    image,
    breadcrumbs: [
      { name: ui.ui.home, path: to('/') },
      { name: ui.section, path: to(SITE.path) },
      { name: text.title, path: to(path) },
    ],
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: text.title,
      description: text.description,
      image: [image],
      datePublished: meta.date,
      dateModified: meta.updated ?? meta.date,
      author: { '@type': 'Organization', name: SITE.name, url: SITE.origin },
      publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.origin}/favicon.svg` } },
      mainEntityOfPage: canonical,
      citation: meta.sources.map((s) => s.localized?.[lang]?.url ?? s.url),
    }],
  });

  return (
    <NewsChrome current={path}>
      {head}
      {/* Sama hero kuin laplandflightsissa 23.9.2026 alkaen (Vesa: "uutiset-osion hero-osio on
          ihan kamala"): kuva koko leveydelle, otsikko + ingressi kuvan päällä alareunan
          liukuvärin varassa, kirjoittaja- ja kuvatiedot kuvan alla. Kuvatiedostoa ei rajata —
          16:9-kehys on näyttörajaus ja object-position pitää kohteen kuvassa.
          14.10.2026: kuva, liukuväri ja krediitti omassa kääreessään (.nw-art-media), jotta
          verkoston heromalli toimii: alle 1024 px kuva omana kaistanaan ilman tummennusta ja
          teksti sen alla, 1024 px:stä teksti kuvan päällä (news.css). */}
      <header className="nw-art">
        <div className="nw-art-media" data-lv-tp-tausta="hero">
          {/* 26.9.2026: 2400 px -versio ja AVIF, kun jutulla ne on — 1600 px venyi 2 000 px:n näytöllä. */}
          <picture>
            {meta.hero.avif && (
              <source
                type="image/avif"
                sizes="100vw"
                srcSet={`${meta.hero.avif.small} 800w, ${meta.hero.avif.src} 1600w, ${meta.hero.avif.large} 2400w`}
              />
            )}
            {/* webp-sarja omana sourcenaan, <img>:ssä vain src: kun sarja oli img:n srcSetissä,
                puhelin latasi sekä 1600 px webp:n että avifin (mitattu 26.9.2026). */}
            <source
              type="image/webp"
              sizes="100vw"
              srcSet={`${meta.hero.srcSmall} 800w, ${meta.hero.src} 1600w${meta.hero.srcLarge ? `, ${meta.hero.srcLarge} 2400w` : ''}`}
            />
            <img
              className="nw-art-img"
              src={meta.hero.src}
              width={meta.hero.width}
              height={meta.hero.height}
              alt={text.heroAlt}
              fetchPriority="high"
              decoding="async"
              style={meta.hero.position ? { objectPosition: meta.hero.position } : undefined}
            />
          </picture>
          <div className="nw-art-scrim" aria-hidden="true" />
        </div>
        <div className="wrap nw-narrow nw-art-body">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span><Link to={to('/')}>{ui.ui.home}</Link></span>
            <span><span className="sep" aria-hidden="true">›</span><Link to={to(SITE.path)}>{ui.section}</Link></span>
          </nav>
          <p className="nw-kicker">
            <span>{ui.section}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={meta.date}>{formatDate(meta.date, lang)}</time>
          </p>
          <h1 className="serif nw-h1">{text.title}</h1>
          <p className="nw-dek">{text.dek}</p>
        </div>
      </header>
      {/* 26.9.2026 (Vesa: "artikkelin hero osion alla on jotenkin tosi huono, tämä listaus"):
          byline, sources and the photo caption used to hang as loose grey lines between the hero
          and the sheet, on a wider column than the sheet itself. They are now the sheet's own
          header, and the sheet rises over the photo with a shadow. */}
      <article className="nw-sheet nw-sheet-lift">
        {/* Vesa 19.11.2026 tabletilta: "näin paljon kaikkea paskaa ennen kuin juttu edes alkaa". Tekijä ja jakonappi
            samassa kohdassa; julkaisupäivä näkyy jo otsikon yläpuolella, joten sitä ei toisteta; kuvateksti ja
            kuvaajatieto jutun loppuun lähteiden yläpuolelle. Jakonappi pysyy ylhäällä ja lopussa (Vesa 24.10.2026). */}
        <header className="nw-sheet-meta nw-meta-row">
          <p className="nw-byline">
            <span className="nw-by">{ui.ui.byline}</span>
            {meta.updated && (
              <>
                <span aria-hidden="true" className="nw-dot">·</span>
                <span>{ui.ui.updated} <time dateTime={meta.updated}>{formatDate(meta.updated, lang)}</time></span>
              </>
            )}
          </p>
          <ShareButton lang={lang} title={text.title} excerpt={text.dek} tone="light" />
        </header>
        <Prose blocks={text.body} meta={meta} />
        <ShareBar lang={lang} title={text.title} tone="light" />
        <p className="nw-art-cap nw-art-cap-end">
          {text.heroCaption && <span>{text.heroCaption} </span>}
          <span className="nw-art-credit-line">
            {(() => {
              const local = (url: string) => {
                if (!url || !url.startsWith(SITE.origin)) return url;
                const path = new URL(url).pathname.replace(/\/+$/, '') || '/';
                return to(path);
              };
              return <>{labelPrefix(ui.ui.photo, lang)}<a href={local(credit.sourceUrl)} target="_blank" rel="noopener">{credit.author} / {credit.sourceName}</a>,{' '}
              <a href={local(credit.licenseUrl)} target="_blank" rel="noopener license">{credit.license}</a></>;
            })()}
          </span>
        </p>
        <section className="nw-sources" aria-labelledby="nw-sources-h">
          <h2 id="nw-sources-h" className="nw-sources-h">{ui.ui.sources}</h2>
          {(() => {
            const rows = meta.sources.map((s, i) => {
              const loc = s.localized?.[lang];
              const when = s.date ? formatDate(s.date, lang) : s.read ? `${ui.ui.read} ${formatDate(s.read, lang)}` : '';
              return (
                <li key={i}>
                  <Erotinrivi as="span" osat={[<span className="nw-src-pub">{s.publisher}</span>, when ? <span className="nw-src-date">{when}</span> : null]} />
                  {/* Lähteen oma otsikko jää alkuperäiskieleensä: <cite lang> kertoo kielen ruudunlukijalle ja
                      kielipuhtausportille. Lukijan kielinen versio (loc) on sivun kieltä, sille ei merkintää. */}
                  <a href={loc?.url ?? s.url} target="_blank" rel="noopener"><cite lang={loc ? undefined : s.lang}>{loc?.title ?? s.title}</cite></a>
                </li>
              );
            });
            // Pitkästä luettelosta kolme ensimmäistä (tärkein ensin meta.jsonissa), loput napin takana. <details>
            // pitää kaikki linkit sivulla myös hakukoneelle ja toimii ilman tilaa.
            const shown = rows.length > 4 ? 3 : rows.length;
            return (
              <>
                <ol>{rows.slice(0, shown)}</ol>
                {rows.length > shown && (
                  <details className="nw-src-more">
                    <summary>
                      <span className="nw-src-more-open">{ui.ui.allSources} ({rows.length})</span>
                      <span className="nw-src-more-close">{ui.ui.fewerSources}</span>
                    </summary>
                    <ol start={shown + 1}>{rows.slice(shown)}</ol>
                  </details>
                )}
              </>
            );
          })()}
        </section>
      </article>

      {others.length > 0 && (
        <section className="nw-related">
          <div className="wrap">
            <div className="nw-related-head">
              <h2 className="serif">{ui.ui.moreNews}</h2>
              <Link to={to(SITE.path)} className="nw-inlink" data-umami-event="news_open" data-umami-event-surface="related_all">{ui.ui.allNews} →</Link>
            </div>
            {others.length === 1 ? (
              <NewsCard meta={others[0]} text={all[others[0].slug]} ui={ui} surface="related" wide />
            ) : (
              <div className="nw-grid nw-grid-2">
                {others.map((o) => <NewsCard key={o.slug} meta={o} text={all[o.slug]} ui={ui} surface="related" />)}
              </div>
            )}
          </div>
        </section>
      )}

      <NewsAds meta={meta} />
    </NewsChrome>
  );
}
