import * as page from '@/legacy/generated/ru/home';
import { legacyRoute } from '@/legacy/legacyRoute';
import { homeReplacements } from '@/legacy/home';

export const { generateMetadata, Layout, Page } = legacyRoute(page, { lang: 'ru', path: '/ru/home/', ...homeReplacements('ru') });
