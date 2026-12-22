/**
 * Site footer of the Avantage theme, rendered from content data (src/content/footer.ts).
 *
 * The upper part is a Bold Builder template (contacts, address, logo, social links, licence line);
 * below it the theme's optional link bar. Equivalence with the imported WordPress markup is
 * checked by Footer.test.tsx. Whitespace string literals reproduce the theme's template output.
 */
import type { BbSection, FooterContent, Menu } from '@/content/types';
import { Section } from '@/components/bb/BoldBuilder';
import { MenuEntry, type MenuContext } from './MenuEntry';

type Props = {
  content: FooterContent;
  /** Path of the current page — highlights the matching link in the bottom bar. */
  currentPath: string;
  /** Home page of the current language (for WordPress' menu-item-home class). */
  homeHref: string;
  /**
   * Images WordPress counted earlier on the page: it lazy-loads every image after the third, so the
   * footer logos are lazy only on pages with enough images above them. Default: many.
   */
  imagesBefore?: number;
  /**
   * Pages not built with Bold Builder (posts, post lists, projects): WordPress runs the footer
   * template through wpautop there instead of the Bold Builder wrapper.
   */
  autop?: boolean;
};

const EAGER_THRESHOLD = 3;

/** The footer's sections with each image's loading decided by its position on the page. */
function withImageLoading(sections: BbSection[], imagesBefore: number): BbSection[] {
  let n = imagesBefore;
  return sections.map((s) => ({
    ...s,
    rows: s.rows.map((r) => ({
      ...r,
      columns: r.columns.map((c) => ({
        ...c,
        elements: c.elements.map((el) => (el.type === 'image' ? { ...el, lazy: ++n > EAGER_THRESHOLD } : el)),
      })),
    })),
  }));
}

/** Bottom link bar ("Back to top" is turned into a scroll-to-top button by the theme JS). */
function CopyMenu({ menu, ctx }: { menu: Menu; ctx: MenuContext }) {
  return (
    <>
      {'   '}
      <section className="gutter btSiteFooterCopyMenu">
        {'\n           '}
        <div className="port">
          {'\n                   '}
          <div className="">
            {'\n                                                      '}
            <div className="btFooterMenu">
              {'\n                                   '}
              <div className="bt_bb_column_content">
                {'\n                                           '}
                <ul id={menu.htmlId} className="menu">
                  {menu.items.map((item) => [<MenuEntry key={item.id} item={item} depth={0} ctx={ctx} withId={!menu.repeated} />, '\n'])}
                </ul>
                {'                                   '}
              </div>
              {'\n                           '}
            </div>
            {'\n                   '}
          </div>
          {'\n           '}
        </div>
        {'\n   '}
      </section>
      {'\n'}
    </>
  );
}

export function SiteFooter({ content, currentPath, homeHref, imagesBefore = Infinity, autop = false }: Props) {
  const sections = withImageLoading(content.sections, imagesBefore).map((section) => (
    <Section key={section.id} section={section} autop={autop} />
  ));
  return (
    <div className="btSiteFooter">
      {'\n\n'}
      {autop ? (
        // wpautop wraps the sections in <p>…</p>; the browser closes it before the first section and
        // opens an empty one after the last.
        <>
          <p />
          {sections}
          <p />
          {'\n'}
        </>
      ) : (
        <div className="bt_bb_wrapper">{sections}</div>
      )}
      <footer className="btLightSkin">{content.menu && <CopyMenu menu={content.menu} ctx={{ currentPath, homeHref }} />}</footer>
      {'\n'}
    </div>
  );
}
