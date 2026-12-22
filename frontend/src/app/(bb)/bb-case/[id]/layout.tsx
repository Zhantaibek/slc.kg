import type { ReactNode } from 'react';
import { CaseLayout, caseMetadata } from '@/legacy/bbPage';
import { servedCases } from '@/content/cases/served';

// Internal route: src/proxy.ts rewrites project URLs here (own root layout, as for pages).
export const dynamicParams = false;
export const generateStaticParams = () => servedCases().map((e) => ({ id: String(e.wpId) }));

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params) {
  return caseMetadata((await params).id);
}

export default async function Layout({ children, params }: Params & { children: ReactNode }) {
  return <CaseLayout id={(await params).id}>{children}</CaseLayout>;
}
