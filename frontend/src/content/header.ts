// Site header content: logo, main menu and social links per language.
// Extracted from WordPress by scripts/legacy/extract-header.mjs; edit by hand from now on.
import type { HeaderContent, Lang, SocialLink } from './types';

export const socialLinks: SocialLink[] = [
  {
    "href": "https://www.facebook.com/people/%D0%93%D0%BE%D1%81%D1%83%D0%B4%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F-%D0%BB%D0%B8%D0%B7%D0%B8%D0%BD%D0%B3%D0%BE%D0%B2%D0%B0%D1%8F-%D0%BA%D0%BE%D0%BC%D0%BF%D0%B0%D0%BD%D0%B8%D1%8F/61562665569444/",
    "iconSet": "fontawesome5brands",
    "glyph": "\uf39e"
  },
  {
    "href": "https://web.telegram.org/",
    "iconSet": "fontawesome",
    "glyph": "\uf2c6"
  },
  {
    "href": "https://www.instagram.com/gosleasingkg",
    "iconSet": "fontawesome",
    "glyph": "\uf16d"
  }
];

export const header: Record<Lang, HeaderContent> = {
  "ky": {
    "lang": "ky",
    "homeHref": "/",
    "logo": {
      "light": "/wp-content/uploads/logos/ky-light.png",
      "dark": "/wp-content/uploads/logos/ky-dark.png"
    },
    "menu": {
      "htmlId": "menu-kg",
      "items": [
        {
          "id": 3985,
          "label": "Башкы бет",
          "href": "/ky/главная-кыргызча/",
          "type": "custom",
          "object": "custom",
          "objectId": 3985
        },
        {
          "id": 3986,
          "label": "Компания жөнүндө",
          "href": "/ky/биз-жөнүндө/",
          "type": "custom",
          "object": "custom",
          "objectId": 3986,
          "children": [
            {
              "id": 4099,
              "label": "Биздин жетекчилик",
              "href": "/ky/биздин-жетекчилик/",
              "type": "custom",
              "object": "custom",
              "objectId": 4099
            },
            {
              "id": 4107,
              "label": "Финансылык отчёттор",
              "href": "/ky/каржылык-отчеттуулук/",
              "type": "custom",
              "object": "custom",
              "objectId": 4107
            },
            {
              "id": 4112,
              "label": "Нормативдик укуктук актылар",
              "href": "/%d0%bd%d0%be%d1%80%d0%bc%d0%b0%d1%82%d0%b8%d0%b2%d0%b4%d0%b8%d0%ba-%d1%83%d0%ba%d1%83%d0%ba%d1%82%d1%83%d0%ba-%d0%b0%d0%ba%d1%82%d1%8b%d0%bb%d0%b0%d1%80/",
              "type": "post_type",
              "object": "page",
              "objectId": 4111
            },
            {
              "id": 3987,
              "label": "Ишке ашырылган долбоорлор",
              "href": "/ky/биздин-ишке-ашырылган-долбоорлор/",
              "type": "custom",
              "object": "custom",
              "objectId": 3987
            },
            {
              "id": 4205,
              "label": "Компаниядагы иш орундар",
              "href": "/ky/компаниядагы-мансап/",
              "type": "custom",
              "object": "custom",
              "objectId": 4205
            }
          ]
        },
        {
          "id": 3991,
          "label": "Продукттар",
          "href": "/ky/кызматы/",
          "type": "custom",
          "object": "custom",
          "objectId": 3991,
          "children": [
            {
              "id": 4166,
              "label": "Продукт «Колдоо»",
              "href": "/ky/катталуу/",
              "type": "custom",
              "object": "custom",
              "objectId": 4166
            },
            {
              "id": 4170,
              "label": "Продукт «Бизнес-лизинг»",
              "href": "/ky/бизнес-лизинг/",
              "type": "custom",
              "object": "custom",
              "objectId": 4170
            },
            {
              "id": 6034,
              "label": "Продукт «Жашыл лизинг»",
              "href": "/ru/%d0%b6%d0%b0%d1%88%d1%8b%d0%bb-%d0%bb%d0%b8%d0%b7%d0%b8%d0%bd%d0%b3/",
              "type": "post_type",
              "object": "page",
              "objectId": 6030
            },
            {
              "id": 3998,
              "label": "Лизинг калькулятору",
              "href": "/ky/лизинг-калькулятору/",
              "type": "custom",
              "object": "custom",
              "objectId": 3998
            },
            {
              "id": 4177,
              "label": "Лизингди кантип алууга болот?",
              "href": "/ky/көп-берилүүчү-суроолор/",
              "type": "custom",
              "object": "custom",
              "objectId": 4177
            },
            {
              "id": 4184,
              "label": "Өтүнмө берүү",
              "href": "/ky/тапшыруу/",
              "type": "custom",
              "object": "custom",
              "objectId": 4184
            }
          ]
        },
        {
          "id": 4003,
          "label": "Жеткирүүчүлөр жана өнөктөштөр",
          "href": "/ky/жеткирүүчүлөрдүн-реестри/",
          "type": "custom",
          "object": "custom",
          "objectId": 4003,
          "children": [
            {
              "id": 4001,
              "label": "Жеткирүүчүлөрдүн реестри",
              "href": "/ky/жеткирүүчүлөрдүн-реестри/",
              "type": "custom",
              "object": "custom",
              "objectId": 4001
            },
            {
              "id": 4191,
              "label": "Өнөктөштөр",
              "href": "/ky/өнөктөштөр/",
              "type": "custom",
              "object": "custom",
              "objectId": 4191
            },
            {
              "id": 4195,
              "label": "Жеткирүүчү болуу",
              "href": "/ky/жеткирүүчүлөр-үчүн/",
              "type": "custom",
              "object": "custom",
              "objectId": 4195
            }
          ]
        },
        {
          "id": 7030,
          "label": "Туруктуу өнүгүү",
          "href": "/%d1%82%d1%83%d1%80%d1%83%d0%ba%d1%82%d1%83%d1%83-%d3%a9%d0%bd%d2%af%d0%b3%d2%af%d2%af/",
          "type": "post_type",
          "object": "page",
          "objectId": 6847
        },
        {
          "id": 4006,
          "label": "Жаңылыктар",
          "href": "/ky/жаңылыктар/",
          "type": "custom",
          "object": "custom",
          "objectId": 4006
        },
        {
          "id": 4008,
          "label": "Сатып алуулар",
          "href": "#",
          "type": "custom",
          "object": "custom",
          "objectId": 4008,
          "children": [
            {
              "id": 4209,
              "label": "Сатып алуулар планы",
              "href": "/ky/сатып-алуу-планы/",
              "type": "custom",
              "object": "custom",
              "objectId": 4209
            },
            {
              "id": 4213,
              "label": "Аукцион",
              "href": "/ky/аукцион-2/",
              "type": "custom",
              "object": "custom",
              "objectId": 4213
            },
            {
              "id": 4217,
              "label": "Биздин конкурстар",
              "href": "/ky/сынактар/",
              "type": "custom",
              "object": "custom",
              "objectId": 4217
            }
          ]
        },
        {
          "id": 4004,
          "label": "Байланыш",
          "href": "/ky/байланыш/",
          "type": "custom",
          "object": "custom",
          "objectId": 4004
        }
      ]
    }
  },
  "ru": {
    "lang": "ru",
    "homeHref": "/ru/home/",
    "logo": {
      "light": "/wp-content/uploads/logos/ru-light.png",
      "dark": "/wp-content/uploads/logos/ru-dark.png"
    },
    "menu": {
      "htmlId": "menu-%d0%b3%d0%bb%d0%b0%d0%b2%d0%bd%d0%be%d0%b5-%d0%bc%d0%b5%d0%bd%d1%8e-ru",
      "items": [
        {
          "id": 2576,
          "label": "Главная",
          "href": "/ru/home/",
          "type": "post_type",
          "object": "page",
          "objectId": 1609,
          "cssClasses": [
            "btMenuAlternateHoverDesign"
          ]
        },
        {
          "id": 2580,
          "label": "О компании",
          "href": "/ru/about-us/",
          "type": "post_type",
          "object": "page",
          "objectId": 1569,
          "cssClasses": [
            "btMenuAlternateHoverDesign"
          ],
          "children": [
            {
              "id": 3416,
              "label": "Наше руководство",
              "href": "/ru/%d1%80%d1%83%d0%ba%d0%be%d0%b2%d0%be%d0%b4%d1%81%d1%82%d0%b2%d0%be-%d0%ba%d0%be%d0%bc%d0%bf%d0%b0%d0%bd%d0%b8%d0%b8/",
              "type": "post_type",
              "object": "page",
              "objectId": 3414
            },
            {
              "id": 3423,
              "label": "Финансовые отчеты",
              "href": "/ru/%d1%84%d0%b8%d0%bd%d0%b0%d0%bd%d1%81%d0%be%d0%b2%d0%b0%d1%8f-%d0%be%d1%82%d1%87%d0%b5%d1%82%d0%bd%d0%be%d1%81%d1%82%d1%8c/",
              "type": "post_type",
              "object": "page",
              "objectId": 3422
            },
            {
              "id": 3832,
              "label": "Нормативные правовые акты",
              "href": "/ru/normative-legal-acts/",
              "type": "post_type",
              "object": "page",
              "objectId": 3831
            },
            {
              "id": 2634,
              "label": "Наши реализованные проекты",
              "href": "/ru/case-tiles-three-columns/",
              "type": "post_type",
              "object": "page",
              "objectId": 1633
            },
            {
              "id": 3429,
              "label": "Карьера в компании",
              "href": "/ru/%d0%ba%d0%b0%d1%80%d1%8c%d0%b5%d1%80%d0%b0-%d0%b2-%d0%ba%d0%be%d0%bc%d0%bf%d0%b0%d0%bd%d0%b8%d0%b8/",
              "type": "post_type",
              "object": "page",
              "objectId": 3428
            }
          ]
        },
        {
          "id": 2599,
          "label": "Продукты",
          "href": "/ru/services/",
          "type": "post_type",
          "object": "page",
          "objectId": 1637,
          "cssClasses": [
            "btMenuAlternateHoverDesign"
          ],
          "children": [
            {
              "id": 2601,
              "label": "Продукт Колдоо",
              "href": "/ru/gos-lizing/",
              "type": "post_type",
              "object": "page",
              "objectId": 1659
            },
            {
              "id": 3490,
              "label": "Бизнес-лизинг",
              "href": "/ru/business-lizing/",
              "type": "post_type",
              "object": "page",
              "objectId": 3485
            },
            {
              "id": 6000,
              "label": "Зелёный лизинг",
              "href": "/ru/green-lizing/",
              "type": "post_type",
              "object": "page",
              "objectId": 5999
            },
            {
              "id": 2605,
              "label": "Лизинговый калькулятор",
              "href": "/ru/cost-calculator/",
              "type": "post_type",
              "object": "page",
              "objectId": 1603
            },
            {
              "id": 3441,
              "label": "Как получить лизинг?",
              "href": "/ru/faq/",
              "type": "post_type",
              "object": "page",
              "objectId": 3440
            },
            {
              "id": 3822,
              "label": "Подать заявку",
              "href": "/ru/submit-a-request/",
              "type": "post_type",
              "object": "page",
              "objectId": 3821
            }
          ]
        },
        {
          "id": 3593,
          "label": "Поставщики и партнеры",
          "href": null,
          "type": "custom",
          "object": "custom",
          "objectId": 3593,
          "children": [
            {
              "id": 2589,
              "label": "Реестр поставщиков",
              "href": "/ru/clients/",
              "type": "post_type",
              "object": "page",
              "objectId": 1599
            },
            {
              "id": 3839,
              "label": "Партнеры",
              "href": "/ru/partners/",
              "type": "post_type",
              "object": "page",
              "objectId": 3838
            },
            {
              "id": 3756,
              "label": "Стать поставщиком",
              "href": "/ru/%d0%b8%d0%bd%d1%84%d0%be%d1%80%d0%bc%d0%b0%d1%86%d0%b8%d1%8f-%d0%b4%d0%bb%d1%8f-%d0%bf%d0%be%d1%81%d1%82%d0%b0%d0%b2%d1%89%d0%b8%d0%ba%d0%be%d0%b2/",
              "type": "post_type",
              "object": "page",
              "objectId": 3755
            }
          ]
        },
        {
          "id": 7035,
          "label": "Устойчивое-развитие",
          "href": "/ru/%d1%83%d1%81%d1%82%d0%be%d0%b9%d1%87%d0%b8%d0%b2%d0%be%d0%b5-%d1%80%d0%b0%d0%b7%d0%b2%d0%b8%d1%82%d0%b8%d0%b5/",
          "type": "post_type",
          "object": "page",
          "objectId": 7032
        },
        {
          "id": 3596,
          "label": "Новости",
          "href": "/ru/blog/",
          "type": "post_type",
          "object": "page",
          "objectId": 1571
        },
        {
          "id": 3769,
          "label": "Закупки",
          "href": "#",
          "type": "custom",
          "object": "custom",
          "objectId": 3769,
          "children": [
            {
              "id": 3720,
              "label": "План закупок",
              "href": "/ru/%d0%bf%d0%bb%d0%b0%d0%bd-%d0%b7%d0%b0%d0%ba%d1%83%d0%bf%d0%be%d0%ba/",
              "type": "post_type",
              "object": "page",
              "objectId": 3718
            },
            {
              "id": 3728,
              "label": "Аукцион",
              "href": "/ru/%d0%b0%d1%83%d0%ba%d1%86%d0%b8%d0%be%d0%bd/",
              "type": "post_type",
              "object": "page",
              "objectId": 3727
            },
            {
              "id": 3746,
              "label": "Наши конкурсы",
              "href": "/ru/%d0%ba%d0%be%d0%bd%d0%ba%d1%83%d1%80%d1%81%d1%8b/",
              "type": "post_type",
              "object": "page",
              "objectId": 3745
            }
          ]
        },
        {
          "id": 3771,
          "label": "Контакты",
          "href": "/ru/contact/",
          "type": "post_type",
          "object": "page",
          "objectId": 1601
        }
      ]
    }
  },
  "en": {
    "lang": "en",
    "homeHref": "/en/home-english/",
    "logo": {
      "light": "/wp-content/uploads/logos/en-light.png",
      "dark": "/wp-content/uploads/logos/en-dark.png"
    },
    "menu": {
      "htmlId": "menu-eng",
      "items": [
        {
          "id": 3973,
          "label": "Home",
          "href": "/en/home-english/",
          "type": "custom",
          "object": "custom",
          "objectId": 3973
        },
        {
          "id": 3974,
          "label": "About Us",
          "href": "/en/about-us-2/",
          "type": "custom",
          "object": "custom",
          "objectId": 3974,
          "children": [
            {
              "id": 4037,
              "label": "Our Guide",
              "href": "/en/our-guide/",
              "type": "custom",
              "object": "custom",
              "objectId": 4037
            },
            {
              "id": 4042,
              "label": "Financial statements",
              "href": "/en/financial-statements/",
              "type": "custom",
              "object": "custom",
              "objectId": 4042
            },
            {
              "id": 4046,
              "label": "Regulatory legal acts",
              "href": "/en/regulatory-legal-acts/",
              "type": "custom",
              "object": "custom",
              "objectId": 4046
            },
            {
              "id": 3975,
              "label": "Our completed projects",
              "href": "/en/our-completed-projects/",
              "type": "custom",
              "object": "custom",
              "objectId": 3975
            },
            {
              "id": 4125,
              "label": "Career in the company",
              "href": "/en/career/",
              "type": "custom",
              "object": "custom",
              "objectId": 4125
            }
          ]
        },
        {
          "id": 3976,
          "label": "Products",
          "href": "/en/products/",
          "type": "custom",
          "object": "custom",
          "objectId": 3976,
          "children": [
            {
              "id": 4054,
              "label": "Gosleasing",
              "href": "/en/гослизинг/",
              "type": "custom",
              "object": "custom",
              "objectId": 4054
            },
            {
              "id": 4060,
              "label": "Business leasing",
              "href": "/en/business-lizing-2/",
              "type": "custom",
              "object": "custom",
              "objectId": 4060
            },
            {
              "id": 6040,
              "label": "Green leasing",
              "href": "/ru/green-leasing/",
              "type": "post_type",
              "object": "page",
              "objectId": 6036
            },
            {
              "id": 3978,
              "label": "Rental Calculator",
              "href": "/en/leasing-calculator/",
              "type": "custom",
              "object": "custom",
              "objectId": 3978
            },
            {
              "id": 4082,
              "label": "How I get a lease?",
              "href": "/en/frequently-asked-questions/",
              "type": "custom",
              "object": "custom",
              "objectId": 4082
            },
            {
              "id": 4179,
              "label": "Apply now",
              "href": "/en/apply-now/",
              "type": "post_type",
              "object": "page",
              "objectId": 4178
            }
          ]
        },
        {
          "id": 3979,
          "label": "Suppliers and partners",
          "href": "#",
          "type": "custom",
          "object": "custom",
          "objectId": 3979,
          "children": [
            {
              "id": 3980,
              "label": "Supplier Registry",
              "href": "/en/supplier-registry/",
              "type": "custom",
              "object": "custom",
              "objectId": 3980
            },
            {
              "id": 4103,
              "label": "Partners",
              "href": "/en/partners-2/",
              "type": "custom",
              "object": "custom",
              "objectId": 4103
            },
            {
              "id": 4463,
              "label": "Become a supplier",
              "href": "/en/for-suppliers/",
              "type": "custom",
              "object": "custom",
              "objectId": 4463
            }
          ]
        },
        {
          "id": 7040,
          "label": "sustainable-development",
          "href": "/en/sustainable-development/",
          "type": "post_type",
          "object": "page",
          "objectId": 7036
        },
        {
          "id": 3982,
          "label": "Press-Center",
          "href": "/en/blogs/",
          "type": "custom",
          "object": "custom",
          "objectId": 3982
        },
        {
          "id": 3984,
          "label": "Purchases and auctions",
          "href": "#",
          "type": "custom",
          "object": "custom",
          "objectId": 3984,
          "children": [
            {
              "id": 4126,
              "label": "Purchase Plan",
              "href": "/en/purchase-plan/",
              "type": "custom",
              "object": "custom",
              "objectId": 4126
            },
            {
              "id": 4136,
              "label": "Auction",
              "href": "/en/auction/",
              "type": "custom",
              "object": "custom",
              "objectId": 4136
            },
            {
              "id": 4143,
              "label": "Our contests",
              "href": "/en/contests/",
              "type": "custom",
              "object": "custom",
              "objectId": 4143
            }
          ]
        },
        {
          "id": 3981,
          "label": "Contact",
          "href": "/en/contacts/",
          "type": "custom",
          "object": "custom",
          "objectId": 3981
        }
      ]
    }
  }
};
