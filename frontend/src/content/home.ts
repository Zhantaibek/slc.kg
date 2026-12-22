// Home page blocks that have been rewritten as components (the rest is still imported markup).
import type { Lang, NewsSectionContent, ProjectsSectionContent } from './types';
import { latestNews } from './news';
import { projects } from './projects';

export const homeProjects: Record<Lang, ProjectsSectionContent> = {
  ky: {
    top: 'normal',
    title: { bold: 'Биз', underline: ['ишке ашырган', 'долбоорлор'] },
    more: { label: 'Кененирээк', href: '/ky/биздин-ишке-ашырылган-долбоорлор/' },
    projects: projects.ky.slice(0, 6), // the block shows the 6 latest
  },
  ru: {
    top: 'medium',
    title: { bold: 'Наши', underline: ['реализованные', 'проекты'] },
    // No trailing slash on the live site either; WordPress redirects it.
    more: { label: 'Еще', href: '/case-tiles-three-columns' },
    projects: projects.ru.slice(0, 6), // the block shows the 6 latest
  },
  en: {
    top: 'normal',
    title: { bold: 'Our', underline: ['completed projects'] },
    more: { label: 'More', href: '/en/our-completed-projects/' },
    projects: projects.en.slice(0, 6), // the block shows the 6 latest
  },
};

export const homeNews: Record<Lang, NewsSectionContent> = {
  // The Kyrgyz headline has no bold part (an empty <b> on the live site).
  ky: { top: 'normal', title: { bold: '', underline: ['Жаңылыктар'] }, more: { label: 'Кененирээк', href: '/ky/жаңылыктар' }, news: latestNews.ky },
  ru: { top: 'normal', title: { bold: 'Последние', underline: ['новости'] }, more: { label: 'Еще', href: '/blog' }, news: latestNews.ru },
  en: { top: 'normal', title: { bold: 'Latest', underline: ['news'] }, more: { label: 'More', href: '/en/blogs/' }, news: latestNews.en },
};
