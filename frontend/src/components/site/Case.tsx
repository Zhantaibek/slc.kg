/**
 * A completed project ("portfolio" post) as the Avantage theme renders it: single-portfolio.php ->
 * views/portfolio/single/standard.php and views/prev_next.php. No sidebar, no share row.
 */
import type { Post } from '@/content/posts/load';
import { attachment } from '@/components/bb/engine/media';
import { PostContent, PostMedia, PrevNext, postClasses } from './Post';

export function CaseArticle({ project }: { project: Post }) {
  const hasMedia = project.gallery.some((id) => attachment(String(id)));
  return (
    <article className={`btPostSingleItemStandard btPortfolioSingle gutter ${postClasses(project, [hasMedia ? '' : 'noPhoto'], 'portfolio')}`}>
      <div className="port">
        <div className="btPostContentHolder">
          {hasMedia && <PostMedia images={project.gallery} />}
          <div className="btArticleContent">
            <div className="btArticleContentInner">
              <PostContent content={project.content} lang={project.lang} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Everything inside the theme's content holder on a project page. */
export function CaseHolder({ project, prev, next }: { project: Post; prev: Post | null; next: Post | null }) {
  return (
    <>
      {'\n\t\t\t\n\t\t\t'}
      <div className="btContent">
        {'\n\t\t\t'}
        <CaseArticle project={project} />
        <PrevNext prev={prev} next={next} lang={project.lang} />
        {'\t\t'}
      </div>
      {'\n \n\t'}
    </>
  );
}
