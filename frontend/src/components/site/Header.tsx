/**
 * Site header of the Avantage theme, rendered from content data.
 *
 * The markup — including the whitespace text nodes between elements — reproduces WordPress output
 * exactly: the theme lays the menu out with inline-blocks, where whitespace is visible, and its
 * jQuery code walks this DOM. Equivalence with the imported WordPress markup is checked by
 * Header.test.tsx; do not reformat the string literals.
 */
import type { HeaderContent, MenuItem, SocialLink } from '@/content/types';
import { isCurrent, menuItemClasses } from './menuClasses';

type Props = {
  content: HeaderContent;
  social: SocialLink[];
  /** Path of the current page, e.g. "/ru/home/" — highlights the matching menu item. */
  currentPath: string;
};

const GLYPH_MENU = ''; // FontAwesome "bars"

/** Hamburger button: opens the vertical (left) menu on desktop and the menu on mobile. */
function MenuTrigger({ className }: { className: string }) {
  return (
    <div className={className}>
      {' ' /* non-breaking space, as in the theme markup */}
      <div className="bt_bb_icon" data-bt-override-class="null">
        <a href="#" target="_self" data-ico-fa={GLYPH_MENU} className="bt_bb_icon_holder"></a>
      </div>
    </div>
  );
}

/** Light logo on the dark hero, dark logo when the header is sticky or the side menu is open. */
function Logo({ content, indent }: { content: HeaderContent; indent: number }) {
  const t = '\t'.repeat(indent);
  return (
    <div className="logo">
      {`\n${t}\t`}
      <span>
        {`\n${t}\t\t`}
        <a href={content.homeHref} className="btLogoLink">
          {/* Plain <img>: next/image would change the markup the theme CSS/JS expect. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-light" src={content.logo.light} alt="Logo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-dark" src={content.logo.dark} alt="Logo" />
        </a>
        {`${t}\t`}
      </span>
      {`\n${t}`}
    </div>
  );
}

function MenuEntry({ item, depth, ctx }: { item: MenuItem; depth: number; ctx: { currentPath: string; homeHref: string } }) {
  const current = isCurrent(item, ctx.currentPath);
  return (
    <li id={`menu-item-${item.id}`} className={menuItemClasses(item, ctx)}>
      {item.href === null ? (
        <a>{item.label}</a>
      ) : (
        <a href={item.href} aria-current={current ? 'page' : undefined}>
          {item.label}
        </a>
      )}
      {item.children?.length ? (
        <>
          {`\n${'\t'.repeat(depth)}`}
          <ul className="sub-menu">
            {item.children.map((child) => [
              `\n${'\t'.repeat(depth + 1)}`,
              <MenuEntry key={child.id} item={child} depth={depth + 1} ctx={ctx} />,
            ])}
            {`\n${'\t'.repeat(depth)}`}
          </ul>
          {`\n${'\t'.repeat(depth)}`}
        </>
      ) : null}
    </li>
  );
}

function SocialIcons({ links }: { links: SocialLink[] }) {
  return links.map((link) => (
    <a key={link.href} href={link.href} title="" target="_blank" className="btIconWidget btAlternateIconWidget btSmallIconWidget">
      <div className="btIconWidgetIcon">
        <span {...{ [`data-ico-${link.iconSet}`]: link.glyph }} className="bt_bb_icon_holder"></span>
      </div>
    </a>
  ));
}

/** Top bar of the vertical header: menu trigger + logo. */
export function VerticalHeaderTop({ content }: Pick<Props, 'content'>) {
  return (
    <div className="btVerticalHeaderTop">
      {'\n\t\t\t\t'}
      <MenuTrigger className="btVerticalMenuTrigger" />
      {'\n\t\t\t\n\t\t'}
      <div className="btLogoArea">
        {'\n\t\t\t'}
        <Logo content={content} indent={3} />
        {'\n\t\t'}
      </div>
      {'\n\t'}
    </div>
  );
}

/** Main header: logo row and the menu with social icons. */
export function MainHeader({ content, social, currentPath }: Props) {
  const ctx = { currentPath, homeHref: content.homeHref };
  return (
    <header className="mainHeader btClear gutter ">
      {'\n\t\t'}
      <div className="mainHeaderInner">
        {'\n\t\t\t\t\t\t'}
        <div className="btLogoArea menuHolder btClear">
          {'\n\t\t\t\t'}
          <div className="port">
            {'\n\t\t\t\t\t\t\t\t\t\t\t'}
            <MenuTrigger className="btHorizontalMenuTrigger" />
            {'\n\t\t\t\t\t\t\t\t\t\t'}
            <Logo content={content} indent={5} />
            {'\n\t\t\t\t\t\t\t\t\t\t'}
            <div className="topBarInLogoArea">
              {'\n\t\t\t\t\t\t'}
              <div className="topBarInLogoAreaCell">
                {'\n\t\t\t\t\t\t\t'}
                <div className="widget_bt_divider_widget btIconWidget">
                  <span className="widget_bt_divider_widget bt_divider_widget_spacing_round_medium"></span>
                </div>
                {'\t\t\t\t\t\t'}
              </div>
              {'\n\t\t\t\t\t'}
            </div>
            {'\n\t\t\t'}
          </div>
        </div>
        <div className="btBelowLogoArea btClear">
          <div className="port">
            {'\t\t\t\t\t'}
            <div className="menuPort">
              {'\n\t\t\t\t\t\t\t\t\t\t\t'}
              <div className="topBarInMenu">
                {'\n\t\t\t\t\t\t'}
                <div className="topBarInMenuCell">
                  {'\n\t\t\t\t\t\t\t'}
                  <SocialIcons links={social} />
                  <div className="widget_bt_divider_widget btIconWidget bt_divider_widget_hide_on_responsive_vertical_menu">
                    <span className="widget_bt_divider_widget bt_divider_widget_show_border bt_divider_widget_border_style_solid bt_divider_widget_border_width_1px bt_divider_widget_spacing_round_large"></span>
                  </div>
                  {'\t\t\t\t\t\t'}
                </div>
                {'\n\t\t\t\t\t'}
              </div>
              {'\n\t\t\t\t\t\t\t\t\t\t'}
              <nav>
                {'\n\t\t\t\t\t\t\t'}
                <ul id={content.menu.htmlId} className="menu">
                  {content.menu.items.map((item) => [<MenuEntry key={item.id} item={item} depth={0} ctx={ctx} />, '\n'])}
                </ul>
                {'\t\t\t\t\t\t'}
              </nav>
              {'\n\t\t\t\t\t'}
            </div>
            {'\n\t\t\t\t'}
          </div>
          {'\n\t\t\t'}
        </div>
        {'\n\t\t'}
      </div>
      {'\n    '}
    </header>
  );
}
