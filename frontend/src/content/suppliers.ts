// Supplier registries (one table per language), shown by the [suppliers_table id=…] shortcode.
// Extracted once from WordPress by scripts/legacy/extract-suppliers.mjs; edit by hand from now on.

export type SupplierRow = { name: string; description: string; phone: string; link: string };
export type SupplierTable = {
  title: string;
  headers: { name: string; description: string; phone: string; link: string };
  rows: SupplierRow[];
};

export const supplierTables: Record<number, SupplierTable> = {
  "3895": {
    "title": "Поставщики RU",
    "headers": {
      "name": "Название компании",
      "description": "Описание",
      "phone": "Телефон",
      "link": "Ссылка"
    },
    "rows": [
      {
        "name": "China National Heavy Machinery Corporation (Sinomach Group)",
        "description": "Китайский государственный конгломерат: дорожностроительная, сельхозтехника, автомобили, станки, энергетическое и металлургическое оборудование",
        "phone": "+996 999 998 638",
        "link": "https://en.chmc.cc/"
      },
      {
        "name": "Sany Heavy Industry Company Limited Corporation (Sany Group)",
        "description": "Крупный китайский производитель тяжёлого оборудования: дорожно-строительная, погрузочная и спецтехника",
        "phone": "+8613351387160",
        "link": "https://www.sanyglobal.com/"
      },
      {
        "name": "ОсОО «Синбей Групп в Кыргызстане»",
        "description": "Дистрибьютор крупногабаритной спецтехники из Китая (Howo, XCMG, XGMA, Zoomlion, SDLG)",
        "phone": "+ 86-991-3872888",
        "link": "http://xinbei.kg"
      },
      {
        "name": "ОсОО «Автомаш-Радиатор»",
        "description": "Официальный дистрибьютор спецтехники, сельхозоборудования (МТЗ, Ростсельмаш, Гомсельмаш, Амкодор)",
        "phone": "+996 701 545 452",
        "link": "https://ar.kg/%20"
      },
      {
        "name": "ОАО «Автосборочный завод»",
        "description": "Производство прицепов тракторных, прицепов автомобилей, самосвалов, кузовов и конструкций из металла",
        "phone": "+996 (312) 44-95-92 / 44-96-70 / 44-96-05",
        "link": ""
      },
      {
        "name": "СТСК «Агромаш-Холдинг ТехСервис»",
        "description": "Официальный дистрибьютор китайских производителей AGCO, Foton, Hangcha, LOVOL",
        "phone": "+996 707 61-30-93, +996 (312) 46-38-46",
        "link": "https://agrobaza.kg/"
      },
      {
        "name": "ОсОО «Анто КГ»",
        "description": "Эксклюзивный дистрибьютор спецтехники SDLG в Кыргызстане",
        "phone": "+996 999 986 001",
        "link": "https://anto.kg/"
      },
      {
        "name": "ОсОО «Бай-Дыйкан»",
        "description": "Официальный дистрибьютор китайского производителя Zoomlion",
        "phone": "+996 705 91 09 10 /+996 553 91 09 10 / +996 779 91 09 10",
        "link": "https://baidyikan.kg"
      },
      {
        "name": "ОсОО «Комплекс Трейд»",
        "description": "Официальный дилер завода XCMG (КНР) в Кыргызстане",
        "phone": "+996 500 224 722",
        "link": "https://www.instagram.com/xcmg1.kg/"
      },
      {
        "name": "ОсОО «Кыргыз Тянь-Банг»",
        "description": "Дилер китайской спецтехники и запчастей (Shacman, Lonking)",
        "phone": "+996 704 689 241",
        "link": "https://www.instagram.com/shacman.kg1/"
      },
      {
        "name": "ОсОО «Салем Агро»",
        "description": "Официальный дилер турецкой техники TOSCANO, поставки оборудования из Турции",
        "phone": "+996 709 45 52 52 / +996 50410 66 66",
        "link": "https://www.instagram.com/salemagro_kg"
      },
      {
        "name": "ОсОО «Гарант Логистика»",
        "description": "Официальный поставщик трициклов в Кыргызской Республике.",
        "phone": "+996 997 888 666",
        "link": "https://garanttranslogistic.kg/"
      },
      {
        "name": "ОсОО «Агротурк»",
        "description": "Поставщик турецкой сельхозтехники (Özdöken, Lusna, Köylü, Harmak)",
        "phone": "+996 700 299 000 / +996 312 299 256 / +996 555 920 202",
        "link": "https://www.instagram.com/agroturkkg"
      },
      {
        "name": "ОсОО «Техно Премьер»",
        "description": "Официальный представитель китайского производителя LiuGong",
        "phone": "+996 778 999 100",
        "link": "https://technopremier.kg"
      },
      {
        "name": "ОсОО «Хово Центр»",
        "description": "Официальный дистрибьютор CNHTC (Sinotruk) – HOWO, Shacman, FAW, Dongfeng и др.",
        "phone": "+996 990 005 500",
        "link": "https://howo.kg/"
      },
      {
        "name": "ОсОО «ДТ Техник» (завод «Тулпар Моторс»)",
        "description": "Официальный завод производитель Chevrolet, Isuzu",
        "phone": "+996 500 356 200",
        "link": "https://chevrolet-auto.kg/"
      },
      {
        "name": "ОсОО «АгроНова»",
        "description": "Официальный дилер итальянской сельхозтехники ALPEGO, Mascar",
        "phone": "+996 (555) 200800",
        "link": "https://agro-nova.org/"
      },
      {
        "name": "ОсОО «СМК»",
        "description": "Официальный представитель Shantui Construction Machinery",
        "phone": "+996 705 709 595",
        "link": "https://shantui.kg/%20%20%20"
      },
      {
        "name": "ОсОО «Азия Моторс»",
        "description": "Официальный дистрибьютор Hyundai Construction Equipment и др. азиатских брендов",
        "phone": "+996 704 131 671",
        "link": "https://asiamotors.kg/%20%20"
      },
      {
        "name": "ИП Матанов М.Л",
        "description": "Сельхозтехника от турецких производителей (навесное оборудование)",
        "phone": "+996 555 003 345",
        "link": ""
      },
      {
        "name": "ОсОО «Тим Агро Трейд»",
        "description": "Китайская сельхозтехника и спецтехника",
        "phone": "+996 500 547 000",
        "link": ""
      },
      {
        "name": "СКК «Башат Компани»",
        "description": "Поставка сельхозтехники",
        "phone": "+996 550 418 181",
        "link": ""
      },
      {
        "name": "ОсОО «Асман Логистикс»",
        "description": "Китайское и российское навесное оборудование и трактора",
        "phone": "+996 700 832 993",
        "link": "https://asmanlogistics.com/"
      },
      {
        "name": "LKW center",
        "description": "Официальный представитель китайских и узбекских производителей",
        "phone": "+996 556 97 00 00",
        "link": "https://www.instagram.com/lkw_center/"
      },
      {
        "name": "ОсОО \"Вираж\"",
        "description": "Официальный дилер AW и КАМАЗ.",
        "phone": "+996 556 97 00 00 /+996 550 96 95 51",
        "link": "https://www.instagram.com/gaz.kyrgyzstan?utm_source=ig_web_button_share_sheet&fqnt=ZDNlZDc0MzIxNw=="
      },
      {
        "name": "ОсОО «Мека Лифт Машинери КГ»",
        "description": "Официальный дилер турецкой компании Mekalift - официального дистрибьютора техники в Турции, Азербайджане, Узбекистане, Казахстане, Кыргызстане, Таджикистане и Туркменистане европейских марок Mecalac (Франция), Smart Lift (Дания), Faresin (Италия) и Kato (Япония).",
        "phone": "+996 999 300 022",
        "link": "https://www.mekalift.com/tr"
      },
      {
        "name": "Ilgi Tarim Makinalari Sanayi ve Ticaret Ltd. Şti.",
        "description": "Турецкий производитель сельскохозяйственных орудий для обработки почвы (дисковые бороны, культиваторы и земляные катки)",
        "phone": "+90 256 554 67 00",
        "link": "https://www.ilgitarim.com/ru"
      },
      {
        "name": "Youtong Hongkong Limited",
        "description": "Крупный китайский производитель коммерческого транспорта: автобусов, электробусов и троллейбусов.",
        "phone": "+86 181 0229 (1245)",
        "link": "https://ru.yutong.com/%20"
      },
      {
        "name": "Güngör",
        "description": "Турецкий производитель разбрасывателей удобрений, сеялок и культиваторов.",
        "phone": "+996 559 815 000",
        "link": "https://gungoragri.com/"
      },
      {
        "name": "ОсОО «СП «Автодом Машинери Кей Джи»",
        "description": "Официальный, авторизированный дилерский центр дорожно-строительной техники британской компании JCB SALES LTD (J.C. Bamford Excavators Ltd, далее - JCB) на территории Кыргызской",
        "phone": "+996 312 352222 /+996 999 779980",
        "link": "http://jcb.kg/"
      },
      {
        "name": "ОсОО «Борусан Макина Кыргызстан»",
        "description": "Официальный дилерский центр американской компании Caterpillar Inc., китайского производителя спецтехники SEM,одного из ведущих мировых брендов генераторов.",
        "phone": "+996 228 858 858",
        "link": "https://www.instagram.com/borusan_kyrgyzstan/?utm_source%20"
      },
      {
        "name": "BMC OTOMOTİV SANAYİ VE TİCARET A.Ş.",
        "description": "Крупнейший турецкий производитель коммерческой и военной автомобильной техники",
        "phone": "+90 444 9 262",
        "link": "https://www.bmc.com.tr/%20"
      },
      {
        "name": "ОсОО «Бесконечное небо»",
        "description": "Кыргызстанский поставщик строительной и специальной техники, а также оригинальных запчастей и комплектующих. Официальный дилер бренда LiuGong в Кыргызстане, оказывающий услуги по ремонту и сервисному обслуживанию.",
        "phone": "+996 (995) 333 666 +996 (702) 399 599",
        "link": "https://skyservice.kg/"
      },
      {
        "name": "ОсОО «В-Энерджи»",
        "description": "Поставщик промышленного оборудования и систем солнечной энергетики",
        "phone": "+996 705 666 663",
        "link": "https://venergy.kg/"
      },
      {
        "name": "Yukai Tarim Makinalari Pazarlama ve Ticaret A.Ş.",
        "description": "Турецкий производитель и поставщик сельскохозяйственной техники и посевного оборудования (выпускает продукцию под брендами Güngör Agri и Barlas).",
        "phone": "+90 282 427 50 10 / +90 282 427 68 68 /+90 282 427 39 54",
        "link": "https://gungoragri.com/"
      },
      {
        "name": "Changsha International Trade Group Co., Ltd",
        "description": "Крупная китайская государственная внешнеторговая и оптовая компания из города Чанша (провинция Хунань), специализирующаяся на международных экспортно-импортных операциях и поставках товаров.",
        "phone": "+86 731 8822 2686",
        "link": ""
      },
      {
        "name": "ОсОО \"Дисем КО ЛТД\"",
        "description": "• Поставщик карьерной и дорожно-строительной спецтехники (экскаваторов и погрузчиков Develon / Doosan), а также оригинальных запчастей и навесного оборудования.",
        "phone": "+996 (312) 97-96-66 /+996 (555) 48-43-81",
        "link": "https://2823-kg.all.biz/?utm_source"
      },
      {
        "name": "ОАО \"ТНК Шумкар\"",
        "description": "Государственная производственно-торговая компания Кыргызстана, специализирующаяся на сборке и поставке грузовых автомобилей, дорожно-строительной, коммунальной и сельскохозяйственной спецтехники",
        "phone": "+996 312 21-07-25",
        "link": "https://tnkshumkar.kg/"
      }
    ]
  },
  "3899": {
    "title": "Поставщики EN",
    "headers": {
      "name": "Title",
      "description": "Description",
      "phone": "Number",
      "link": "Link"
    },
    "rows": [
      {
        "name": "China National Heavy Machinery Corporation (Sinomach Group)",
        "description": "A major Chinese engineering and machinery conglomerate — a state-owned company that is part of China National Machinery Industry Corporation (Sinomach Group), which is listed in the Fortune Global 500.",
        "phone": "+996 999 998 638",
        "link": "https://en.chmc.cc/"
      },
      {
        "name": "Sany Heavy Industry Company Limited Corporation (Sany Group)",
        "description": "One of China's leading manufacturers of construction and heavy machinery, including excavators, cranes, and concrete equipment.",
        "phone": "+8613351387160",
        "link": "https://www.sanyglobal.com/"
      },
      {
        "name": "Sinbey Group LLC in Kyrgyzstan",
        "description": "A company specializing in the import and distribution of large-scale Chinese-made specialized machinery. It is a dealer of brands such as HOWO, XCMG, XGMA, Zoomlion, and SDLG, supplying trucks, construction equipment, and mining machinery.",
        "phone": "+ 86-991-3872888",
        "link": "http://xinbei.kg"
      },
      {
        "name": "OOO Avtomash-Radiator",
        "description": "An official distributor of specialized and agricultural machinery in Kyrgyzstan, representing brands such as MTZ, Rostselmash, Gomselmash, and Amkodor. The company supplies tractors, combine harvesters, road construction equipment, and other specialized machinery.",
        "phone": "+996 701 545 452",
        "link": "https://ar.kg/%20"
      },
      {
        "name": "JSC \"Automobile Assembly Plant\"",
        "description": "A Kyrgyzstani engineering and manufacturing company specializing in the assembly of dump trucks and the production of tractor trailers, garbage trucks, vehicle bodies, and metal structures.",
        "phone": "+996 (312) 44-95-92 / 44-96-70 / 44-96-05",
        "link": ""
      },
      {
        "name": "STSK Agromash-Holding Tech-Service",
        "description": "An agricultural trade and service cooperative in Kyrgyzstan specializing in the supply and sale of agricultural machinery, including tractors and combine harvesters. It also provides machinery maintenance and crop harvesting services. The cooperative offers equipment from Chinese and other manufacturers, including LOVOL and Yenisei.",
        "phone": "+996 707 61-30-93, +996 (312) 46-38-46",
        "link": "https://agrobaza.kg/"
      },
      {
        "name": "ANTO KG LLC",
        "description": "Exclusive distributor of SDLG special equipment in Kyrgyzstan",
        "phone": "0 999 986 001",
        "link": "https://anto.kg"
      },
      {
        "name": "Bai Dyikan LLC",
        "description": "The official distributor of the Chinese manufacturer Zoomlion in Kyrgyzstan, specializing in the supply and sale of agricultural machinery, including tractors and other agricultural equipment. The company also supplies fertilizers, seeds, and plant protection products.",
        "phone": "+996 705 91 09 10 /+996 553 91 09 10 / +996 779 91 09 10",
        "link": "https://baidyikan.kg"
      },
      {
        "name": "Complex Trade LLC",
        "description": "The sole official dealer of the Chinese construction machinery manufacturer XCMG in Kyrgyzstan, specializing in the sale of construction and road machinery, spare parts, and maintenance services.",
        "phone": "+996 500 224 722",
        "link": "https://www.instagram.com/xcmg1.kg/"
      },
      {
        "name": "Kyrgyz Tian-Bang LLC",
        "description": "The sole official dealer of the Chinese construction machinery manufacturer XCMG in Kyrgyzstan, specializing in the sale of construction and road machinery, spare parts, and maintenance services.",
        "phone": "+996 704 689 241",
        "link": "https://www.instagram.com/shacman.kg1/"
      },
      {
        "name": "Salem Agro LLC",
        "description": "The official dealer of Turkish agricultural machinery, attachments, and spare parts in Kyrgyzstan.",
        "phone": "+996 709 45 52 52 / +996 50410 66 66",
        "link": "https://www.instagram.com/salemagro_kg"
      },
      {
        "name": "Garant Logistika LLC",
        "description": "The official supplier of cargo tricycles and light commercial vehicles in Kyrgyzstan.",
        "phone": "+996 997 888 666",
        "link": "https://garanttranslogistic.kg/"
      },
      {
        "name": "AgroTurk LLC",
        "description": "The official supplier of Turkish agricultural machinery from brands such as Özdöken, Lusna, Köylü, and Harmak in the Kyrgyz Republic.",
        "phone": "+996 700 299 000 / +996 312 299 256 / +996 555 920 202",
        "link": "https://www.instagram.com/agroturkkg"
      },
      {
        "name": "Techno Premier LLC",
        "description": "The official distributor of LiuGong specialized machinery for road construction, mining, and warehouse operations in Kyrgyzstan.",
        "phone": "+996 778 999 100",
        "link": "https://technopremier.kg"
      },
      {
        "name": "\"Howo Center\" LLC",
        "description": "The official distributor of CNHTC (Sinotruk), supplying trucks and specialized machinery from brands such as HOWO, Shacman, FAW, Dongfeng, and others.",
        "phone": "+996 990 005 500",
        "link": "https://howo.kg/"
      },
      {
        "name": "DT Technik LLC (Tulpar Motors Plant)",
        "description": "The official distributor of Chevrolet in the Kyrgyz Republic, specializing in vehicle sales, supply, and after-sales service.",
        "phone": "+996 500 356 200",
        "link": "https://chevrolet-auto.kg/"
      },
      {
        "name": "AgroNova LLC",
        "description": "Engaged in the wholesale trade of agricultural machinery and serves as the official representative of Alpego, Mascar, and Massey Ferguson brands in Kyrgyzstan.",
        "phone": "+996 (555) 200800",
        "link": "https://agro-nova.org/"
      },
      {
        "name": "SMK LLC",
        "description": "The official representative of Shantui Construction Machinery in Kyrgyzstan.",
        "phone": "+996 705 709 595",
        "link": "https://shantui.kg/%20%20%20"
      },
      {
        "name": "Asia Motors LLC",
        "description": "An official distributor of passenger cars (Hyundai, JAC, LADA, and others) and construction machinery in Kyrgyzstan, providing a full range of after-sales service.",
        "phone": "+996 775 53 00 03",
        "link": "https://asiamotors.kg/%20%20"
      },
      {
        "name": "IE M.L. Matanov.",
        "description": "Supplier of Turkish-made agricultural machinery.",
        "phone": "+996 555 003 345",
        "link": ""
      },
      {
        "name": "Tim Agro Trade LLC",
        "description": "Chinese agricultural machinery and special equipment",
        "phone": "+996 500 547 000",
        "link": ""
      },
      {
        "name": "ACC \"Bashat Company\"",
        "description": "Supply of agricultural machinery",
        "phone": "+996 550 418 181",
        "link": ""
      },
      {
        "name": "LLC \"Asman Logistics\"",
        "description": "Supply of agricultural tractors and attachments manufactured in China and Russia.",
        "phone": "+996 700 832 993",
        "link": "https://asmanlogistics.com/"
      },
      {
        "name": "LKW center",
        "description": "An official dealer of trucks and commercial vehicles (FAW, ISUZU, JAC, KAMAZ, GAZ) in Kyrgyzstan, providing vehicle supply, maintenance, and spare parts sales services.",
        "phone": "+996 556 97 00 00",
        "link": "https://www.instagram.com/lkw_center/"
      },
      {
        "name": "Virazh LLC",
        "description": "Sale and maintenance of trucks and commercial vehicles.",
        "phone": "+996 556 97 00 00 /+996 550 96 95 51",
        "link": "http://www.instagram.com/lkw_center/"
      },
      {
        "name": "LLC “Meka Lift Machinery KG”",
        "description": "Тhe official dealer of the Turkish company Mekalift, the authorized distributor of equipment in Turkey, Azerbaijan, Uzbekistan, Kazakhstan, Kyrgyzstan, Tajikistan, and Turkmenistan for the European brands Mecalac (France), Smart Lift (Denmark), Faresin (Italy), and Kato (Japan).",
        "phone": "+996 999 300 022",
        "link": "https://www.mekalift.com/tr"
      },
      {
        "name": "İLGİ TARIM MAKİNALARI",
        "description": "A Turkish manufacturer of agricultural soil cultivation equipment, including disc harrows, cultivators, and land rollers.",
        "phone": "+90 256 554 67 00",
        "link": "https://www.ilgitarim.com/ru"
      },
      {
        "name": "Youtong Hongkong Limited",
        "description": "A Hong Kong-based company engaged in the import, export, and international supply of buses, specialized machinery, and manufacturer's spare parts.",
        "phone": "+86 181 0229 (1245)",
        "link": "https://ru.yutong.com/"
      },
      {
        "name": "Güngör",
        "description": "A Turkish manufacturer of fertilizer spreaders, seeders, and cultivators.",
        "phone": "+996 559 815 000",
        "link": "https://gungoragri.com/"
      },
      {
        "name": "JV «Avtodom Machinery KG» LLC.",
        "description": "Оfficial, authorized dealership center for road construction equipment of the British company JCB SALES LTD (J.C. Bamford Excavators Ltd, hereinafter referred to as JCB) in the territory of the Kyrgyz Republic",
        "phone": "+996 312 352222 /+996 999 779980",
        "link": "http://jcb.kg/"
      },
      {
        "name": "Borusan Makina Kyrgyzstan LLC",
        "description": "The official Caterpillar (CAT) dealer in Kyrgyzstan. Specializes in the supply and sale of road construction, mining, and quarry equipment, generators, genuine spare parts, and lubricants. The company also provides machinery rental, repair, and maintenance services.",
        "phone": "+996 228 858 858",
        "link": "https://www.instagram.com/borusan_kyrgyzstan/?utm_source%20"
      },
      {
        "name": "BMC Automotive Industry and Trade Inc.",
        "description": "One of Turkey’s largest manufacturers of commercial and military vehicles.",
        "phone": "+90 444 9 262",
        "link": "https://www.bmc.com.tr/%20"
      },
      {
        "name": "LLC “Endless Sky”",
        "description": "A Kyrgyzstani supplier of construction and specialized machinery, as well as genuine spare parts and components. An official dealer of the LiuGong brand in Kyrgyzstan, providing repair and maintenance services.",
        "phone": "+996 (995) 333 666 +996 (702) 399 599",
        "link": "https://skyservice.kg/"
      },
      {
        "name": "V-Energy LLC",
        "description": "Supplier of industrial equipment and solar energy systems.",
        "phone": "+996 705 666 663",
        "link": "https://venergy.kg/"
      },
      {
        "name": "Yukai Tarim Makinalari Pazarlama ve Ticaret A.Ş",
        "description": "A Turkish manufacturer and supplier of agricultural machinery and seeding equipment, producing under the Güngör Agri and Barlas brands.",
        "phone": "+90 282 427 50 10 / +90 282 427 68 68 /+90 282 427 39 54",
        "link": "https://gungoragri.com/"
      },
      {
        "name": "Changsha International Trade Group Co., Ltd",
        "description": "A major Chinese state-owned foreign trade and wholesale company based in Changsha, Hunan Province, specializing in international import-export operations and the supply of goods.",
        "phone": "+86 731 8822 2686",
        "link": ""
      },
      {
        "name": "Disem Co. Ltd. LLC",
        "description": "A supplier of quarry and road construction machinery (Develon / Doosan excavators and loaders), as well as genuine spare parts and attachments.",
        "phone": "+996 (312) 97-96-66 /+996 (555) 48-43-81",
        "link": "https://2823-kg.all.biz/?utm_source"
      },
      {
        "name": "TNK Shumkar OJSC",
        "description": "A state-owned production and trading company of Kyrgyzstan specializing in the assembly and supply of trucks, as well as road-construction, municipal, and agricultural special-purpose machinery.",
        "phone": "+996 312 21-07-25",
        "link": "https://tnkshumkar.kg/"
      }
    ]
  },
  "3901": {
    "title": "Поставщики KG",
    "headers": {
      "name": "Аталышы",
      "description": "Баяндоо",
      "phone": "Байланыш",
      "link": "Шилтеме"
    },
    "rows": [
      {
        "name": "China National Heavy Machinery Corporation (Sinomach Group)",
        "description": "Кытайдын мамлекеттик конгломераты: жол-курулуш, айыл чарба техникалары, унаалар, станоктор, энергетикалык жана металлургиялык жабдуулар.",
        "phone": "+996 999 998 638",
        "link": "https://en.chmc.cc/"
      },
      {
        "name": "Sany Heavy Industry Company Limited Corporation (Sany Group)",
        "description": "Оор жабдууларды өндүрүүчү ири кытайлык ишкана: жол-курулуш, жүктөөчү жана атайын техникалар.",
        "phone": "+8613351387160",
        "link": "https://sanyglobal.com/"
      },
      {
        "name": "«Синбей Групп Кыргызстанда» ЖЧК",
        "description": "Кытайдан ири көлөмдүү атайын техникалардын дистрибьютору (Howo, XCMG, XGMA, Zoomlion, SDLG).",
        "phone": "+ 86-991-3872888",
        "link": "http://xinbei.kg"
      },
      {
        "name": "«Автомаш-Радиатор» ЖЧК",
        "description": "Атайын техниканын, айыл чарба жабдууларынын расмий дистрибьютору (МТЗ, Ростсельмаш, Гомсельмаш, Амкодор).",
        "phone": "+996 701 545 452",
        "link": "https://ar.kg/%20"
      },
      {
        "name": "«Автокураштыруу заводу» ЖЧК",
        "description": "Трактордук чиркегичтерди, автомобилдик чиркегичтерди, самосвалдарды, кузовдорду жана металл конструкцияларын өндүрүү.",
        "phone": "+996 (312) 44-95-92 / 44-96-70 / 44-96-05",
        "link": ""
      },
      {
        "name": "«Агромаш-Холдинг ТехСервис» АБСК",
        "description": "AGCO, Foton, Hangcha, LOVOL кытай өндүрүүчүлөрүнүн расмий дистрибьютору.",
        "phone": "+996 707 61-30-93, +996 (312) 46-38-46",
        "link": "https://agrobaza.kg/"
      },
      {
        "name": "«Анто КГ» ЖЧК",
        "description": "Кыргызстандагы SDLG атайын техникасынын эксклюзивдүү дистрибьютору.",
        "phone": "+996 999 986 001",
        "link": "https://anto.kg/"
      },
      {
        "name": "«Бай-Дыйкан» ЖЧК",
        "description": "Кытайлык Zoomlion өндүрүүчүсүнүн расмий дистрибьютору.",
        "phone": "+996 705 91 09 10 /+996 553 91 09 10 / +996 779 91 09 10",
        "link": "https://baidyikan.kg"
      },
      {
        "name": "«Комплекс Трейд» ЖЧК",
        "description": "Кыргызстандагы XCMG (КЭР) заводунун расмий дилери.",
        "phone": "+996 500 224 722",
        "link": "https://www.instagram.com/xcmg1.kg/"
      },
      {
        "name": "«Кыргыз Тянь-Банг» ЖЧК",
        "description": "Кытайлык атайын техникалардын жана запастык бөлүктөрдүн дилери (Shacman, Lonking).",
        "phone": "+996 704 689 241",
        "link": "https://www.instagram.com/shacman.kg1/"
      },
      {
        "name": "«Салем Агро» ЖЧК",
        "description": "Түркиянын TOSCANO техникасынын расмий дилери, Түркиядан жабдууларды жеткирүү.",
        "phone": "+996 709 45 52 52 / +996 50410 66 66",
        "link": "https://www.instagram.com/salemagro_kg"
      },
      {
        "name": "«Гарант Логистика» ЖЧК",
        "description": "Кыргыз Республикасындагы трициклдердин расмий жеткирүүчүсү.",
        "phone": "+996 997 888 666",
        "link": "https://garanttranslogistic.kg/"
      },
      {
        "name": "«АгроТурк» ЖЧК",
        "description": "Түркиянын айыл чарба техникаларын (Özdöken, Lusna, Köylü, Harmak бренддерин) жеткирүүчү компания.",
        "phone": "+996 700 299 000 / +996 312 299 256 / +996 555 920 202",
        "link": "https://www.instagram.com/agroturkkg"
      },
      {
        "name": "«Техно Премьер» ЖЧК",
        "description": "Кытайлык LiuGong өндүрүүчүсүнүн расмий өкүлү.",
        "phone": "+996 778 999 100",
        "link": "https://technopremier.kg"
      },
      {
        "name": "«Хово Центр» ЖЧК",
        "description": "CNHTC (Sinotruk) – HOWO, Shacman, FAW, Dongfeng ж.б. расмий дистрибьютору",
        "phone": "+996 990 005 500",
        "link": "https://howo.kg/"
      },
      {
        "name": "«ДТ Техник» (завод «Тулпар Моторс») ЖЧК",
        "description": "Chevrolet, Isuzu расмий өндүрүүчү заводу.",
        "phone": "+996 500 356 200",
        "link": "https://chevrolet-auto.kg/"
      },
      {
        "name": "«АгроНова» ЖЧК",
        "description": "Италиялык айыл-техниканы ALPEGO, Mascar расмий дилери",
        "phone": "996706111191",
        "link": "https://agro-nova.org"
      },
      {
        "name": "ЖЧК «СМК»",
        "description": "Shantui Construction Machineryнин расмий өкүлү",
        "phone": "0 705 709 595",
        "link": "https://shantui.kg/"
      },
      {
        "name": "ЖЧК «Азия Моторс»",
        "description": "Hyundai Construction Equipment жана башка азиялык бренддердин расмий дистрибьютору",
        "phone": "0 704 131 671",
        "link": "https://asiamotors.kg"
      },
      {
        "name": "ЖИ Матанов М.Л",
        "description": "Түркиялык өндүрүүчүлөрдүн айыл чарба техникасы (илгич жабдуулар)",
        "phone": "996 555 003 345",
        "link": ""
      },
      {
        "name": "ЖЧК «Тим Агро Трейд»",
        "description": "Кытай айыл чарба техникасы жана атайын техникасы",
        "phone": "996 500 547 000",
        "link": "https://www.google.com/goto?url=CAESXQHrOzAVG8dzuYWtNYz-lxRFCD7utOq56i5lENs3U36D1SKwPUqGIXlSFG_ntp8lt6hFFM9FFiVYi--pDJO3OPNAh_TrG33ThDOf9WmizNRU7ouV3eJJydfsNqFSOQ"
      },
      {
        "name": "АКК «Башат Компани»",
        "description": "Айыл чарба техникасын жеткирүү",
        "phone": "996 550 418 181",
        "link": "https://www.google.com/goto?url=CAESXgHrOzAV21V88oQlqf4prxSjp6Sj4BmMVnYRh0W4yRM-hiJ9Uny4qs-pksmP8RTtPKDFt_R6rWwv_6v2x7gEThxNxKcQHnc-2tINUdMEBp-FmUOn2xQSxJ3hf5W5Kig"
      },
      {
        "name": "ЖЧК «Асман Логистикс»",
        "description": "Кытай жана орус илгич жабдуулары жана тракторлору",
        "phone": "996 700 832 993",
        "link": ""
      },
      {
        "name": "LKW center",
        "description": "Кытай жана Узбекистан өндүрүүчүлөрдүн расмий өкүлү",
        "phone": "0 556 97 00 00",
        "link": "https://lkwcenter.kg/"
      },
      {
        "name": "ЖЧК \"Вираж\"",
        "description": "FAW жана КАМАЗдын расмий дилери",
        "phone": "0556 97 00 00 / 0550 96 95 51",
        "link": "http://www.instagram.com/lkw_center/"
      },
      {
        "name": "ЖЧК «Мека Лифт Машинери КГ»",
        "description": "Түркиянын Mekalift компаниясынын расмий дилери - Mecalac (Франция), Smart Lift (Дания), Faresin (Италия) жана Kato (Япония) Европа бренддеринин Түркия, Азербайжан, Өзбекстан, Казакстан, Кыргызстан, Тажикстан жана Түркмөнстандагы жабдуулардын расмий дистрибьютору.",
        "phone": "+996 999 300 022",
        "link": "https://mekalift.com/ru"
      },
      {
        "name": "İLGİ TARIM MAKİNALARI",
        "description": "Топурак иштетүү үчүн айыл чарба шаймандарынын түрк өндүрүүчүсү (дисктүү тырмалар, культиваторлор жана жер роликтер)",
        "phone": "+90 256 554 67 00",
        "link": "https://www.ilgitarim.com/ru"
      },
      {
        "name": "YUTONG",
        "description": "Коммерциялык унааларды чыгарган кытайлык ири өндүрүүчү: автобустар, электр автобустары жана троллейбустар.",
        "phone": "+86 181 0229(1245)",
        "link": "https://ru.yutong.com/"
      },
      {
        "name": "Güngör",
        "description": "Жер семирткичтерди чачуучу, сеялка жана культиваторлорду чыгаруучу түрк өндүрүүчү.",
        "phone": "+996 559 815 000",
        "link": "https://gungoragri.com/"
      },
      {
        "name": "Автодом машинери кей джи",
        "description": "Кыргыз Республикасынын аймагындагы британиялык JCB SALES LTD (J.C. Bamford Excavators Ltd, мындан ары JCB) компаниясынын жол-курулуш техникасынын расмий, ыйгарым укуктуу дилердик борбору",
        "phone": "+996 312 352222,+996 999 779981",
        "link": "http://jcb.kg/"
      },
      {
        "name": "«Borusan Cat Кыргызстан» ЖЧК",
        "description": "Америкалык Caterpillar Inc. компаниясынын, кытайлык атайын техникаларды өндүрүүчү SEM компаниясынын жана генераторлорду чыгарган дүйнөдөгү алдыңкы бренддердин биринин расмий дилердик борбору.",
        "phone": "+996 228 858 858",
        "link": "https://www.instagram.com/borusan_kyrgyzstan/?utm_source%20"
      },
      {
        "name": "BMC автомобиль өнөр жайы жана соода акционердик коому.",
        "description": "Коммерциялык жана аскердик автоунаа техникасын өндүрүүчү Түркиядагы эң ири компания.",
        "phone": "+90 444 9 262",
        "link": "https://www.bmc.com.tr/%20"
      },
      {
        "name": "«Чексиз асман» ЖЧК",
        "description": "Курулуш жана атайын техникаларды, ошондой эле оригиналдуу запастык бөлүктөрдү жана комплекттөөчү тетиктерди жеткирүүчү кыргызстандык компания. Кыргызстандагы LiuGong брендинин расмий дилери болуп саналат жана техникаларды оңдоо, сервистик тейлөө кызматтарын көрсөтөт.",
        "phone": "+996 (995) 333 666 +996 (702) 399 599",
        "link": "https://skyservice.kg/"
      },
      {
        "name": "«В-Энерджи» ЖЧК",
        "description": "Өнөр жай жабдууларын жана күн энергетикасы системаларын жеткирүүчү компания.",
        "phone": "+996 705 666 663",
        "link": "https://venergy.kg/"
      },
      {
        "name": "Yukai Tarim Makinalari Pazarlama ve Ticaret A.Ş.",
        "description": "Güngör Agri жана Barlas бренддери менен продукция чыгарган айыл чарба техникаларын жана үрөн себүүчү жабдууларды өндүрүүчү жана жеткирүүчү түрк компаниясы.",
        "phone": "+90 282 427 50 10 / +90 282 427 68 68 /+90 282 427 39 54",
        "link": "https://gungoragri.com/"
      },
      {
        "name": "«Чанша эл аралык соода тобу» ЖЧК.",
        "description": "Чанша шаарында (Хунань провинциясы) жайгашкан, эл аралык экспорттук-импорттук операцияларга жана товарларды жеткирүүгө адистешкен Кытайдын ири мамлекеттик тышкы соода жана дүң соода компаниясы.",
        "phone": "+86 731 8822 2686",
        "link": ""
      },
      {
        "name": "«Дисем Ко ЛТД» ЖЧК",
        "description": "Карьердик жана жол-курулуш атайын техникаларын (Develon / Doosan маркасындагы экскаваторлорду жана жүктөгүчтөрдү), ошондой эле оригиналдуу запастык бөлүктөрдү жана кошумча жабдууларды жеткирүүчү компания.",
        "phone": "+996 (312) 97-96-66 /+996 (555) 48-43-81",
        "link": "https://2823-kg.all.biz/?utm_source"
      },
      {
        "name": "«Шумкар» ТУК» ААК",
        "description": "Жүк ташуучу унааларды, жол-курулуш, коммуналдык жана айыл чарба атайын техникаларын чогултууга жана жеткирүүгө адистешкен Кыргызстандын мамлекеттик өндүрүштүк-соода компаниясы.",
        "phone": "+996 312 21-07-25",
        "link": "https://tnkshumkar.kg/"
      }
    ]
  }
};
