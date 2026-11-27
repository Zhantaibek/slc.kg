/** A script from the legacy WordPress page, loaded in original order after hydration. */
export type LegacyScript = {
  /** External script URL (root-relative for local assets). */
  src?: string;
  /** Inline script source. */
  code?: string;
  id?: string;
  type?: string;
};
