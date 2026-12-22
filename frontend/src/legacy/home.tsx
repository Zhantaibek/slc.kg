import type { ReactNode } from 'react';
import type { Lang } from '@/content/types';
import { homeNews, homeProjects } from '@/content/home';
import { homePage, sectionsOf } from '@/content/pages';
import { ProjectsSection } from '@/components/site/ProjectsSection';
import { NewsSection } from '@/components/site/NewsSection';
import { BbSection } from '@/components/bb/engine/BbSection';
import type { PageReplacements } from './legacyRoute';

/** Home sections built from live data (WordPress filled them with queries / AJAX), by section index. */
const DYNAMIC: Record<number, (lang: Lang) => ReactNode> = {
  5: (lang) => <ProjectsSection content={homeProjects[lang]} />,
  6: (lang) => <NewsSection content={homeNews[lang]} />,
};

/**
 * The home pages no longer use imported markup for their content: every section is rendered from the
 * page's Bold Builder content (src/content/pages) by the engine, except the dynamic ones above.
 */
export function homeReplacements(lang: Lang): PageReplacements {
  const page = homePage[lang];
  const replace: Record<string, ReactNode> = {};
  sectionsOf(page).forEach((_, i) => {
    replace[`Section${String(i + 1).padStart(2, '0')}`] = DYNAMIC[i] ? DYNAMIC[i](lang) : <BbSection page={page} lang={lang} index={i} />;
  });
  return {
    replace,
    // Would delete the server-rendered tiles and refetch them by AJAX (see PortfolioTiles).
    dropScripts: ['bt_bb_portfolio_tiles-js'],
  };
}
