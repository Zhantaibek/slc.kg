import type { ProjectsSectionContent } from '@/content/types';
import { Separator } from '@/components/bb/BoldBuilder';
import { PortfolioTiles } from '@/components/bb/PortfolioTiles';
import { HomeSection } from './HomeSection';

/** Home page "Our completed projects": project tiles. */
export function ProjectsSection({ content }: { content: ProjectsSectionContent }) {
  return (
    <HomeSection id="projects" heading={content} contentAlign="center">
      <PortfolioTiles projects={content.projects} />
      <Separator top="extra_small" bottom="extra_small" />
    </HomeSection>
  );
}
