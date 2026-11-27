import type { MenuItem } from '@/content/types';

/**
 * CSS classes of a menu <li>, in the exact order WordPress (wp_nav_menu) produces them.
 * The Avantage theme's CSS and JS rely on these classes, so they must match.
 *
 * Order: custom classes, menu-item, menu-item-type-*, menu-item-object-*, [menu-item-home],
 *        [current/ancestor classes], [menu-item-has-children], menu-item-<id>
 *
 * Verified against WordPress output for the home pages (KY/RU/EN).
 * Ancestor classes (a parent of the current page) follow WordPress' _wp_menu_item_classes_by_context
 * and still need checking against real output once inner pages are migrated.
 */
export function menuItemClasses(item: MenuItem, ctx: { currentPath: string; homeHref: string }): string {
  const c: string[] = [...(item.cssClasses ?? []), 'menu-item', `menu-item-type-${item.type}`, `menu-item-object-${item.object}`];
  const isPage = item.type === 'post_type' && item.object === 'page';

  if (isPage && item.href === ctx.homeHref) c.push('menu-item-home');

  if (isCurrent(item, ctx.currentPath)) {
    c.push('current-menu-item');
    if (isPage) c.push('page_item', `page-item-${item.objectId}`, 'current_page_item');
    else if (item.type === 'custom' && ctx.currentPath === ctx.homeHref) c.push('current_page_item');
  } else if (item.children?.some((child) => isCurrent(child, ctx.currentPath))) {
    c.push('current-menu-ancestor', 'current-menu-parent');
    if (isPage) c.push('current_page_parent', 'current_page_ancestor');
  } else if (item.children?.some((child) => containsCurrent(child, ctx.currentPath))) {
    c.push('current-menu-ancestor');
    if (isPage) c.push('current_page_ancestor');
  }

  if (item.children?.length) c.push('menu-item-has-children');
  c.push(`menu-item-${item.id}`);
  return c.join(' ');
}

export const isCurrent = (item: MenuItem, currentPath: string) => item.href !== null && item.href === currentPath;

function containsCurrent(item: MenuItem, currentPath: string): boolean {
  return isCurrent(item, currentPath) || !!item.children?.some((c) => containsCurrent(c, currentPath));
}
