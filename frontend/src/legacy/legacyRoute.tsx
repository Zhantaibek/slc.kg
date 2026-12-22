import type { ComponentType, ReactNode } from 'react';
import type { Metadata } from 'next';
import LegacyDocument from './LegacyDocument';
import { legacyMetadata } from './metadata';
import type { LegacyScript } from './types';
import type { Lang } from '@/content/types';
import { header, socialLinks } from '@/content/header';
import { MainHeader, VerticalHeaderTop } from '@/components/site/Header';
import { footer } from '@/content/footer';
import { SiteFooter } from '@/components/site/Footer';

/** Shape of a page imported by scripts/legacy/import-page.mjs (src/legacy/generated/<lang>/<slug>). */
export type LegacyPageModule = {
  htmlAttrs: Record<string, string>;
  bodyClass: string;
  pageWrapAttrs: Record<string, string>;
  meta: Parameters<typeof legacyMetadata>[0];
  jsonLd: string[];
  scripts: LegacyScript[];
  HeadAssets: ComponentType;
  Content: ComponentType<{ replace?: Record<string, ReactNode> }>;
  SiteFooter: ComponentType;
  BodyTail: ComponentType;
};

/** Parts of an imported page already rewritten as components. */
export type PageReplacements = {
  /** Imported content sections to render instead, by generated name (Section06, …). */
  replace?: Record<string, ReactNode>;
  /** Ids of legacy scripts the replacements make obsolete (or that would break them). */
  dropScripts?: string[];
};

/**
 * Builds the root layout, page and metadata for one migrated page.
 * Each migrated URL gets its own root layout (html/body differ per page and language),
 * so moving between them is a full page load, exactly like on WordPress.
 */
export function legacyRoute(
  p: LegacyPageModule,
  { lang, path, replace, dropScripts = [] }: { lang: Lang; path: string } & PageReplacements,
) {
  const scripts = p.scripts.filter((s) => !s.id || !dropScripts.includes(s.id));

  async function generateMetadata(): Promise<Metadata> {
    return legacyMetadata(p.meta);
  }

  function Layout({ children }: { children: ReactNode }) {
    return (
      <LegacyDocument
        htmlAttrs={p.htmlAttrs}
        bodyClass={p.bodyClass}
        pageWrapAttrs={p.pageWrapAttrs}
        jsonLd={p.jsonLd}
        scripts={scripts}
        HeadAssets={p.HeadAssets}
        header={
          <>
            <VerticalHeaderTop content={header[lang]} />
            <MainHeader content={header[lang]} social={socialLinks} currentPath={path} />
          </>
        }
        footer={<SiteFooter content={footer[lang]} currentPath={path} homeHref={header[lang].homeHref} />}
        tail={<p.BodyTail />}
      >
        {children}
      </LegacyDocument>
    );
  }

  function Page() {
    return <p.Content replace={replace} />;
  }

  return { generateMetadata, Layout, Page };
}
