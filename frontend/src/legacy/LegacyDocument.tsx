import type { ComponentType, ReactNode } from 'react';
import LegacyScripts from './LegacyScripts';
import type { LegacyScript } from './types';

type Props = {
  htmlAttrs: Record<string, string>;
  bodyClass: string;
  pageWrapAttrs: Record<string, string>;
  jsonLd: string[];
  scripts: LegacyScript[];
  HeadAssets: ComponentType;
  header: ReactNode;
  footer: ReactNode;
  tail: ReactNode;
  children: ReactNode;
};

/**
 * The page shell of the Avantage theme: <html>/<body> with the original attributes and classes,
 * stylesheets in the original cascade order, the #top page wrapper, and the legacy scripts.
 */
export default function LegacyDocument({
  htmlAttrs,
  bodyClass,
  pageWrapAttrs,
  jsonLd,
  scripts,
  HeadAssets,
  header,
  footer,
  tail,
  children,
}: Props) {
  return (
    <html {...htmlAttrs}>
      {/* App Router root layout: <head> is allowed; the stylesheets must stay in WordPress order. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <HeadAssets />
        {jsonLd.map((json, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
        ))}
      </head>
      <body className={bodyClass}>
        <div {...pageWrapAttrs}>
          {header}
          {children}
          {footer}
        </div>
        {tail}
        <LegacyScripts scripts={scripts} />
      </body>
    </html>
  );
}
