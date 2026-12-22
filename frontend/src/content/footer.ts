// Site footer content per language: contacts, address, partner logo, social links, licence line.
// Transcribed from the WordPress footer (Bold Builder template); edit here from now on.
// Quirks of the live site (odd hrefs, mixed languages) are kept on purpose: the rewrite must
// look and behave exactly like WordPress. Fix them here once the content owner confirms.
import type { BbColumn, BbElement, BbSection, BbSpacing, FooterContent, Lang } from './types';
import { header } from './header';

/* ---- helpers to keep the data readable ---- */

const GLYPH = {
  phone: '',
  trustPhone: '',
  envelope: '',
  envelopeOpen: '',
  marker: '',
  whatsapp: '',
  instagram: '',
  facebook: '',
};

const URL = {
  whatsapp: 'https://api.whatsapp.com/send/?phone=%2B996557755711&text&type=phone_number&app_absent=0',
  instagram: 'https://www.instagram.com/gosleasingkg',
  facebook:
    'https://www.facebook.com/people/%D0%93%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F-%D0%BB%D0%B8%D0%B7%D0%B8%D0%BD%D0%B3%D0%BE%D0%B2%D0%B0%D1%8F-%D0%BA%D0%BE%D0%BC%D0%BF%D0%B0%D0%BD%D0%B8%D1%8F/61562665569444/',
};

const heading = (text: string, superheadline?: string): BbElement => ({ type: 'heading', text, superheadline });
const contact = (text: string, href: string, glyph: string): BbElement => ({ type: 'contact', text, href, glyph });
const space = (top?: BbSpacing, bottom?: BbSpacing): BbElement => ({ type: 'space', top, bottom });

const whatsapp: BbElement = { type: 'social', href: URL.whatsapp, iconSet: 'fontawesome', glyph: GLYPH.whatsapp };
const instagram: BbElement = { type: 'social', href: URL.instagram, iconSet: 'fontawesome5brands', glyph: GLYPH.instagram };
/** The same Facebook glyph is set from two icon fonts in different places of the template. */
const facebook = (iconSet: 'fontawesome' | 'fontawesome5brands'): BbElement => ({ type: 'social', href: URL.facebook, iconSet, glyph: GLYPH.facebook });

/** Desktop layout: four quarter columns. */
const quarter = (elements: BbElement[]): BbColumn => ({ width: 3, responsive: { xs: 12, sm: 6, md: 6, lg: 3 }, elements });
/** Mobile layout: one full-width column. */
const full = (elements: BbElement[]): BbColumn => ({ width: 12, responsive: { xs: 12, sm: 12, md: 12, lg: 12 }, elements });

const contactsSection = (desktop: BbColumn[], mobile: BbElement[]): BbSection => ({
  id: 'footer_contacts',
  colorScheme: 1,
  background: 'rgb(2,32,104)',
  top: 'medium',
  rows: [
    { columnGap: 10, visibility: 'desktop', columns: desktop },
    { columnGap: 10, visibility: 'mobile', columns: [full(mobile)] },
  ],
});

/* ---- Russian (also shown on the English page, as in WordPress) ---- */

const ruLicence = [
  'Открытое акционерное общество ',
  { strong: '«Государственная лизинговая компания»' },
  ' Лицензия № 3 от 16 декабря 2024 года.',
];

const ru: FooterContent = {
  sections: [
    contactsSection(
      [
        quarter([
          heading('Наши контакты'),
          space(undefined, 'extra_small'),
          contact('0312 43-01-12', 'tel:0312430112', GLYPH.phone),
          space(undefined, 'extra_small'),
          contact('+996 557 755 711', 'tel:+996557755711', GLYPH.phone),
          space('extra_small', 'extra_small'),
          contact('+996 312 43-01-12 ', 'tel:+996312430112', GLYPH.trustPhone),
          space('extra_small', 'extra_small'),
          // href is not a mailto: link on the live site.
          contact('Электронная почта доверия: ishenim@slc.kg', 'Электронная почта доверия: ishenim@slc.kg', GLYPH.envelopeOpen),
          space(undefined, 'extra_small'),
          space(undefined, 'extra_small'),
          space('normal', 'medium'),
        ]),
        quarter([
          heading('Как нас найти?'),
          space('extra_small', 'none'),
          // The address links to a placeholder phone number on the live site.
          contact('г. Бишкек, проспект Чынгыза Айтматова, 127.', 'tel:6192708578', GLYPH.marker),
          space(),
          space('normal', 'medium'),
        ]),
        quarter([
          {
            type: 'image',
            src: '/wp-content/uploads/2025/10/foo-e1759832613573.png',
            width: 240,
            height: 61,
            title: 'foo',
            align: 'inherit',
            boxHeight: 100,
          },
        ]),
        quarter([
          heading('Наши социальные сети', 'Следите за нами!'),
          space('extra_small', 'extra_small'),
          whatsapp,
          instagram,
          facebook('fontawesome5brands'),
          space(),
        ]),
      ],
      [
        heading('Наши контакты', 'Контакты'),
        space(undefined, 'small'),
        contact('0312 43-01-12(130)', 'tel:0312430112', GLYPH.phone),
        space(undefined, 'extra_small'),
        contact('+996 700 49-74-13', 'tel:+996700497413', GLYPH.phone),
        space(undefined, 'extra_small'),
        contact('Почта: info@slc.kg', 'mailto:info@slc.kg', GLYPH.envelopeOpen),
        space(undefined, 'extra_small'),
        contact('Телефон доверия: +996 312 43-01-12 (130)', 'tel:+996312430112', GLYPH.trustPhone),
        space(undefined, 'extra_small'),
        contact('Почта доверия: ishenim@slc.kg', 'mailto:ishenim@slc.kg', GLYPH.envelopeOpen),
        space(undefined, 'extra_small'),
        space('medium', 'medium'),
        heading('Как найти нас?', 'Местоположение'),
        space(undefined, 'small'),
        contact('Бишкек,ул.Московская 3', 'tel:6192708578', GLYPH.marker),
        space('none', 'normal'),
        {
          type: 'image',
          src: '/wp-content/uploads/2025/10/-ogos-04-e1759494073565.png',
          width: 190,
          height: 49,
          title: 'Logos-04',
          align: 'left',
          boxHeight: 180,
        },
        space('none', 'extra_small'),
        heading('Наши соц. сети', 'Следите за нами!'),
        space('normal'),
        instagram,
        facebook('fontawesome'),
        whatsapp,
        space(undefined, 'medium'),
      ],
    ),
    {
      id: 'footer_licence',
      colorScheme: 2,
      background: 'rgb(202,158,103)',
      top: 'none',
      bottom: 'none',
      rows: [
        {
          columns: [{ width: 12, padding: 'none', visibility: 'desktop', elements: [{ type: 'text', parts: ruLicence, color: 'white' }] }],
        },
        {
          visibility: 'mobile',
          columns: [{ width: 12, align: 'center', elements: [{ type: 'text', parts: ruLicence, color: 'white' }] }],
        },
      ],
    },
  ],
};

/* ---- Kyrgyz ---- */

const kyLicence = [
  { strong: 'Мамлекеттик лизинг компаниясы' },
  ' ачык акционердик коому 2024-жылдын 16-декабрындагы № 3-лицензиясы',
];

const ky: FooterContent = {
  sections: [
    contactsSection(
      [
        quarter([
          heading('Байланыштар', 'Байланыш'),
          space(undefined, 'extra_small'),
          contact('0312 43-01-12', 'tel:0312430112', GLYPH.phone),
          space(undefined, 'extra_small'),
          contact('+996 557 755 711', 'tel:+996557755711', GLYPH.phone),
          space('extra_small', 'extra_small'),
          contact('Ишеним телефону:+996 312 43-01-12', 'tel:0312 43-01-12', GLYPH.trustPhone),
          space(undefined, 'extra_small'),
          contact('Ишеним почтасы: ishenim@slc.kg', 'mailto:ishenim@slc.kg', GLYPH.envelope),
          space(undefined, 'extra_small'),
          space(undefined, 'extra_small'),
          space('normal', 'medium'),
        ]),
        quarter([
          heading('Бизди кантип тапса болот?', 'Жайгашкан жери'),
          space('extra_small', 'none'),
          contact('Бишкек,Чынгыз Айтматов проспекти,127', 'tel:6192708578', GLYPH.marker),
          space(),
          space('normal', 'medium'),
        ]),
        quarter([
          {
            type: 'image',
            src: '/wp-content/uploads/2025/10/fookg-1-e1759832689211.png',
            width: 200,
            height: 62,
            title: 'foo(kg)',
            align: 'center',
            boxHeight: 180,
          },
        ]),
        quarter([
          heading('Биздин соц.тармак', 'Биз менен бирге бол!'),
          space('extra_small', 'extra_small'),
          whatsapp,
          instagram,
          facebook('fontawesome5brands'),
          space(),
        ]),
      ],
      [
        heading('Биздин байланыштар', 'Байланыш'),
        space(undefined, 'small'),
        contact('0312 43-01-12', 'tel:0312430112', GLYPH.phone),
        space(undefined, 'small'),
        contact('+996 700 49-74-13', 'tel:+996700497413', GLYPH.phone),
        space(undefined, 'small'),
        contact('Почта: info@slc.kg', 'mailto:info@slc.kg', GLYPH.envelope),
        space(undefined, 'extra_small'),
        contact('Ишеним почтасы: ishenim@slc.kg', 'mailto:ishenim@slc.kg', GLYPH.envelope),
        space(undefined, 'extra_small'),
        contact('Ишеним телефону: +996 312 430 112 (130)', 'tel:+996312430112', GLYPH.trustPhone),
        space(undefined, 'extra_small'),
        space('medium', 'medium'),
        // Russian superheadline on the Kyrgyz page, as on the live site.
        heading('Бизди кантип тапса болот?', 'Местоположение'),
        space(undefined, 'small'),
        contact('Бишкек,ул.Московская 3', 'tel:6192708578', GLYPH.marker),
        space('none', 'normal'),
        {
          type: 'image',
          src: '/wp-content/uploads/2025/10/-ogos-06-e1759494015529.png',
          width: 190,
          height: 59,
          title: 'Logos-06',
          align: 'left',
          boxHeight: 180,
        },
        space('extra_small', 'none'),
        heading('Биздин соц. тармак', 'Бизди ээрчи!'),
        space('normal'),
        whatsapp,
        instagram,
        facebook('fontawesome'),
        space(undefined, 'medium'),
      ],
    ),
    {
      id: 'footer_licence',
      colorScheme: 2,
      background: 'rgb(202,158,103)',
      rows: [
        {
          columns: [
            {
              width: 12,
              responsive: { xs: 12, sm: 12, md: 12, lg: 12 },
              order: 1,
              visibility: 'desktop',
              elements: [{ type: 'text', parts: kyLicence, color: 'white' }],
            },
          ],
        },
        {
          visibility: 'mobile',
          columns: [
            {
              width: 12,
              align: 'center',
              elements: [{ type: 'text', parts: kyLicence, color: 'white' }, space('normal')],
            },
          ],
        },
      ],
    },
  ],
  // The Kyrgyz main menu again (top level only), as on every Kyrgyz page of the site. The imported
  // Kyrgyz home page showed a Russian footer menu instead: that copy came from the local WordPress,
  // whose Kyrgyz front page is misconfigured (it renders a different page).
  menu: {
    htmlId: 'menu-kg-1',
    repeated: true,
    items: header.ky.menu.items.map((item) => ({ ...item, children: undefined })),
  },
};

export const footer: Record<Lang, FooterContent> = { ky, ru, en: ru };
