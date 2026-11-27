// Kyrgyz is the default language: its home page lives at "/".
import * as page from '@/legacy/generated/ky/home';
import { legacyRoute } from '@/legacy/legacyRoute';

export const { generateMetadata, Layout, Page } = legacyRoute(page, { lang: 'ky', path: '/' });
