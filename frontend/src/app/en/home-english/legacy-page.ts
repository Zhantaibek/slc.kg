import * as page from '@/legacy/generated/en/home';
import { legacyRoute } from '@/legacy/legacyRoute';

export const { generateMetadata, Layout, Page } = legacyRoute(page, { lang: 'en', path: '/en/home-english/' });
