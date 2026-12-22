import type { ReactNode } from 'react';
import { ListLayout, listMetadata } from '@/legacy/bbPage';
import { servedLists } from '@/content/lists/served';

// Internal route: src/proxy.ts rewrites news list URLs here (own root layout, as for pages).
export const dynamicParams = false;
export const generateStaticParams = () => servedLists().map((e) => ({ id: e.id }));

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params) {
  return listMetadata((await params).id);
}

export default async function Layout({ children, params }: Params & { children: ReactNode }) {
  return <ListLayout id={(await params).id}>{children}</ListLayout>;
}
