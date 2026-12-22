import type { MenuItem } from '@/content/types';
import { isCurrent, menuItemClasses } from './menuClasses';

export type MenuContext = { currentPath: string; homeHref: string };

/**
 * One wp_nav_menu <li>, with its sub-menu. Whitespace between nested elements reproduces
 * WordPress output (tabs by depth) — the theme lays menus out with inline-blocks.
 */
export function MenuEntry({ item, depth, ctx, withId = true }: { item: MenuItem; depth: number; ctx: MenuContext; withId?: boolean }) {
  const current = isCurrent(item, ctx.currentPath);
  return (
    // A menu printed a second time on the page gets no ids (wp_nav_menu avoids duplicate ids).
    <li id={withId ? `menu-item-${item.id}` : undefined} className={menuItemClasses(item, ctx)}>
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
