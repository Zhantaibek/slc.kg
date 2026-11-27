'use client';

import { useEffect } from 'react';
import type { LegacyScript } from './types';

/**
 * Runs the legacy theme/plugin scripts (jQuery, sliders, menu, map, …) in their original order,
 * but only AFTER React has hydrated the page. If they ran during HTML parsing (as in WordPress),
 * their DOM changes would make hydration fail and React would re-render over them.
 *
 * Once everything has loaded, it re-fires DOMContentLoaded / load so code that waits for those
 * events still initialises, and binds the inline handlers kept as data-legacy-on* attributes.
 *
 * Temporary bridge: each behaviour is meant to be rewritten as a React component over time.
 */
export default function LegacyScripts({ scripts }: { scripts: LegacyScript[] }) {
  useEffect(() => {
    const w = window as unknown as { __legacyScriptsStarted?: boolean };
    if (w.__legacyScriptsStarted) return; // StrictMode double-invoke / remounts
    w.__legacyScriptsStarted = true;

    const load = (s: LegacyScript) =>
      new Promise<void>((resolve) => {
        const el = document.createElement('script');
        if (s.type && s.type !== 'text/javascript') el.type = s.type;
        if (s.id) el.id = s.id;
        if (s.src) {
          el.src = s.src;
          el.async = false;
          el.onload = () => resolve();
          el.onerror = () => {
            console.warn('[legacy] failed to load', s.src);
            resolve();
          };
          document.body.appendChild(el);
        } else {
          el.text = s.code ?? '';
          document.body.appendChild(el); // inline scripts execute synchronously on insert
          resolve();
        }
      });

    (async () => {
      for (const s of scripts) await load(s);
      bindInlineHandlers();
      // Replay the browser's page lifecycle in its real order:
      // readystatechange(interactive) -> DOMContentLoaded -> jQuery ready callbacks -> readystatechange(complete) -> load
      document.dispatchEvent(new Event('readystatechange'));
      document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
      await jQueryReady();
      document.dispatchEvent(new Event('readystatechange'));
      window.dispatchEvent(new Event('load'));
      document.documentElement.dataset.legacyReady = 'true';
    })();
  }, [scripts]);

  return null;
}

/** jQuery 3 runs ready callbacks asynchronously; wait for them (and one more task) before "load". */
function jQueryReady() {
  const jq = (window as unknown as { jQuery?: (cb: () => void) => void }).jQuery;
  return new Promise<void>((resolve) => {
    const next = () => setTimeout(resolve, 0);
    if (jq) jq(next);
    else next();
  });
}

function bindInlineHandlers() {
  document.querySelectorAll<HTMLElement>('*').forEach((el) => {
    for (const { name, value } of Array.from(el.attributes)) {
      const m = /^data-legacy-(on[a-z]+)$/.exec(name);
      if (!m) continue;
      const handler = new Function('event', value) as (this: HTMLElement, e: Event) => unknown;
      el.addEventListener(m[1].slice(2), function (this: HTMLElement, e: Event) {
        if (handler.call(this, e) === false) e.preventDefault();
      });
    }
  });
}
