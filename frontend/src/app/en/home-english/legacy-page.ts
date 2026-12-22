import * as page from '@/legacy/generated/en/home';
import { legacyRoute } from '@/legacy/legacyRoute';
import { homeReplacements } from '@/legacy/home';

export const { generateMetadata, Layout, Page } = legacyRoute(page, { lang: 'en', path: '/en/home-english/', ...homeReplacements('en') });
