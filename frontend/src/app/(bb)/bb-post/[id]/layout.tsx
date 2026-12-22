import type { ReactNode } from 'react';
import { PostLayout, postMetadata } from '@/legacy/bbPage';
import { servedPosts } from '@/content/posts/served';

// Internal route: src/proxy.ts rewrites the post's real URL here (own root layout, as for pages).
export const dynamicParams = false;
export const generateStaticParams = () => servedPosts().map((e) => ({ id: String(e.wpId) }));

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params) {
  return postMetadata((await params).id);
}

export default async function Layout({ children, params }: Params & { children: ReactNode }) {
  return <PostLayout id={(await params).id}>{children}</PostLayout>;
}
