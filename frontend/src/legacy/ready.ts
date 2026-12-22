/**
 * Runs `cb` once LegacyScripts has loaded every legacy script and replayed the load event
 * (it then sets <html data-legacy-ready="true">). For rewritten components that still rely on
 * a legacy library (jQuery plugins such as masonry). Returns a cancel function.
 */
export function onLegacyReady(cb: () => void): () => void {
  const html = document.documentElement;
  if (html.dataset.legacyReady === 'true') {
    cb();
    return () => {};
  }
  const observer = new MutationObserver(() => {
    if (html.dataset.legacyReady !== 'true') return;
    observer.disconnect();
    cb();
  });
  observer.observe(html, { attributes: true, attributeFilter: ['data-legacy-ready'] });
  return () => observer.disconnect();
}

/** The legacy jQuery (loaded by LegacyScripts), with the plugins this code uses. */
export type LegacyJQuery = {
  (el: Element | Window | string): LegacyJQueryObject;
};
type LegacyJQueryObject = {
  find(selector: string): LegacyJQueryObject;
  each(fn: (this: HTMLElement) => void): LegacyJQueryObject;
  css(name: string, value: string | number): LegacyJQueryObject;
  width(): number;
  data(key: string): unknown;
  on(event: string, handler: () => void): LegacyJQueryObject;
  off(event: string, handler: () => void): LegacyJQueryObject;
  masonry(options: Record<string, unknown> | 'destroy' | 'reloadItems' | 'layout'): LegacyJQueryObject;
};

export const legacyJQuery = () => (window as unknown as { jQuery?: LegacyJQuery }).jQuery;
