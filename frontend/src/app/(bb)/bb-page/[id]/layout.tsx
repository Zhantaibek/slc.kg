import type { ReactNode } from 'react';
import { BbPageLayout, bbPageMetadata } from '@/legacy/bbPage';
import { servedPages } from '@/content/pages/served';

// Internal route: src/proxy.ts rewrites the page's real URL here. Its own root layout, because
// <html>/<body> attributes differ per page and language (as for the imported pages).
export const dynamicParams = false;
export const generateStaticParams = () => servedPages().map((e) => ({ id: String(e.wpId) }));

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params) {
  return bbPageMetadata((await params).id);
}

export default async function Layout({ children, params }: Params & { children: ReactNode }) {
  return <BbPageLayout id={(await params).id}>{children}</BbPageLayout>;
}
