import type { Lang } from '@/content/types';
import { BVI_EYE_PATH, PORTFOLIO_TILES_CSS, TAIL_STYLES } from '@/legacy/tailAssets';

export type LangLink = { hreflang: string; href: string; current: boolean };

const LANGS: Record<string, { label: string; flag: string }> = {
  ky: { label: 'Кыргызча', flag: 'kg' },
  en: { label: 'English', flag: 'gb' },
  ru: { label: 'Русский', flag: 'ru' },
};

/**
 * End of <body> on every page: the floating language switcher (links to this page's translations)
 * with the "visually impaired" button, and the shared styles that follow it.
 */
export function BodyTail({ links, portfolioTiles = false }: { links: LangLink[]; lang?: Lang; portfolioTiles?: boolean }) {
  return (
    <>
      <nav className="ruslan-lang-switcher" aria-label="Language switcher">
        <div className="rls-bvi">
          <div className="bvi-shortcode">
            <a href="#" className="bvi-open">
              <svg aria-hidden="true" focusable="false" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" className="bvi-svg-eye">
                <path fill="currentColor" d={BVI_EYE_PATH}></path>
              </svg>{' '}
            </a>
          </div>
        </div>
        {links.map((l) => {
          const { label, flag } = LANGS[l.hreflang] ?? { label: l.hreflang, flag: l.hreflang };
          return (
            <a
              key={l.hreflang}
              className={l.current ? 'rls-item is-current' : 'rls-item'}
              href={l.href}
              hrefLang={l.hreflang}
              aria-label={label}
              aria-current={l.current ? 'true' : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="rls-flag" src={`/wp-content/uploads/flags/${flag}.svg`} alt={label} loading="eager" />
            </a>
          );
        })}
      </nav>
      {TAIL_STYLES.map((css, i) => (
        <style key={i} dangerouslySetInnerHTML={{ __html: css }} />
      ))}
      {portfolioTiles && (
        <>
          <link rel="stylesheet" id="bt_bb_portfolio_tiles-css" href={PORTFOLIO_TILES_CSS.href} type="text/css" media={PORTFOLIO_TILES_CSS.media} />
          <style id="bt_bb_portfolio_tiles-inline-css" type="text/css" dangerouslySetInnerHTML={{ __html: PORTFOLIO_TILES_CSS.inline }} />
        </>
      )}
    </>
  );
}
