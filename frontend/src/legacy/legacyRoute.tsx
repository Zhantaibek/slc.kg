import type { ComponentType, ReactNode } from 'react';
import type { Metadata } from 'next';
import LegacyDocument from './LegacyDocument';
import { legacyMetadata } from './metadata';
import type { LegacyScript } from './types';
import type { Lang } from '@/content/types';
import { header, socialLinks } from '@/content/header';
import { MainHeader, VerticalHeaderTop } from '@/components/site/Header';

/** Shape of a page imported by scripts/legacy/import-page.mjs (src/legacy/generated/<lang>/<slug>). */
export type LegacyPageModule = {
  htmlAttrs: Record<string, string>;
  bodyClass: string;
  pageWrapAttrs: Record<string, string>;
  meta: Parameters<typeof legacyMetadata>[0];
  jsonLd: string[];
  scripts: LegacyScript[];
  HeadAssets: ComponentType;
  Content: ComponentType;
  SiteFooter: ComponentType;
  BodyTail: ComponentType;
};

/**
 * Builds the root layout, page and metadata for one migrated page.
 * Each migrated URL gets its own root layout (html/body differ per page and language),
 * so moving between them is a full page load, exactly like on WordPress.
 */
export function legacyRoute(p: LegacyPageModule, { lang, path }: { lang: Lang; path: string }) {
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
        scripts={p.scripts}
        HeadAssets={p.HeadAssets}
        header={
          <>
            <VerticalHeaderTop content={header[lang]} />
            <MainHeader content={header[lang]} social={socialLinks} currentPath={path} />
          </>
        }
        footer={<p.SiteFooter />}
        tail={<p.BodyTail />}
      >
        {children}
      </LegacyDocument>
    );
  }

  function Page() {
    return <p.Content />;
  }

  return { generateMetadata, Layout, Page };
}
