import type { ReactNode } from 'react';
import { NotFoundLayout, notFoundLangs, notFoundMetadata } from '@/legacy/bbPage';

// Internal route: the "page not found" page of each language, with status 404. The layout renders the
// whole page. Status 404 is set by src/proxy.ts (notFound() here would make Next render its error shell).
export const dynamicParams = false;
export const generateStaticParams = () => notFoundLangs.map((lang) => ({ lang }));

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  return notFoundMetadata((await params).lang);
}

export default async function Layout({ children, params }: Params & { children: ReactNode }) {
  return <NotFoundLayout lang={(await params).lang}>{children}</NotFoundLayout>;
}
