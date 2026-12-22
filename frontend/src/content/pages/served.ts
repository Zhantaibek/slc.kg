// Pages Next.js serves itself, rendered by the Bold Builder engine (src/components/bb/engine).
// Every page listed here is checked against its WordPress snapshot by
// src/components/bb/engine/pages.test.tsx; any other URL is still proxied to WordPress.
import manifest from './manifest.json';

export type PageEntry = { wpId: number; lang: 'ky' | 'ru' | 'en'; url: string; name: string; fixture: boolean };

/** "<lang>/<name>" as in the manifest. */
export const SERVED: string[] = [
  "en/about-us-2",
  "en/auction",
  "en/business-lizing-2",
  "en/career",
  "en/conditions-of-leasing",
  "en/contacts",
  "en/contests",
  "en/financial-statements",
  "en/for-suppliers",
  "en/frequently-asked-questions",
  "en/leasing-calculator",
  "en/our-completed-projects",
  "en/our-guide",
  "en/partners-2",
  "en/products",
  "en/purchase-plan",
  "en/regulatory-legal-acts",
  "en/supplier-registry",
  "en/sustainable-development",
  "en/гослизинг",
  "ky/аукцион-2",
  "ky/байланыш",
  "ky/биз-жөнүндө",
  "ky/биздин-жетекчилик",
  "ky/биздин-ишке-ашырылган-долбоорлор",
  "ky/бизнес-лизинг",
  "ky/жеткирүүчүлөр-үчүн",
  "ky/жеткирүүчүлөрдүн-реестри",
  "ky/каржылык-отчеттуулук",
  "ky/катталуу",
  "ky/компаниядагы-мансап",
  "ky/кызматы",
  "ky/көп-берилүүчү-суроолор",
  "ky/лизинг-калькулятору",
  "ky/лизинг-шарттары",
  "ky/нормативдик-укуктук-актылар",
  "ky/сатып-алуу-планы",
  "ky/сынактар",
  "ky/туруктуу-өнүгүү",
  "ky/өнөктөштөр",
  "ru/about-us",
  "ru/business-lizing",
  "ru/case-tiles-three-columns",
  "ru/clients",
  "ru/contact",
  "ru/cost-calculator",
  "ru/faq",
  "ru/gos-lizing",
  "ru/green-lizing",
  "ru/normative-legal-acts",
  "ru/partners",
  "ru/services",
  "ru/аукцион",
  "ru/информация-для-поставщиков",
  "ru/карта-кыргызстан",
  "ru/карьера-в-компании",
  "ru/конкурсы",
  "ru/план-закупок",
  "ru/руководство-компании",
  "ru/условия-лизинга",
  "ru/финансовая-отчетность",
];

export const servedPages = (): PageEntry[] => (manifest as PageEntry[]).filter((e) => SERVED.includes(`${e.lang}/${e.name}`));

/** Path WordPress uses (percent-encoding normalised) -> page id. */
const key = (p: string) => {
  try {
    return decodeURIComponent(p).toLowerCase();
  } catch {
    return p.toLowerCase();
  }
};
const byPath = new Map(servedPages().map((e) => [key(e.url), e.wpId]));
export const servedPageId = (pathname: string): number | undefined => byPath.get(key(pathname.endsWith('/') ? pathname : `${pathname}/`));
