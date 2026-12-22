import type { NewsSectionContent } from '@/content/types';
import { LatestPosts } from '@/components/bb/LatestPosts';
import { HomeSection } from './HomeSection';

/** Home page "Latest news": the 6 newest posts. */
export function NewsSection({ content }: { content: NewsSectionContent }) {
  return (
    <HomeSection id="news" heading={content} contentAlign="left">
      <LatestPosts posts={content.news} />
    </HomeSection>
  );
}
