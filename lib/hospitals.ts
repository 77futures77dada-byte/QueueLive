import type { HospitalRow } from "./links";
import type { Locale, Localized } from "./locales";

// Every fact here is listed with its source in docs/FACTS.md and
// docs/MEDICAL_REVIEW.md. Change them together.

export const HOSPITAL_SLUGS = ["lastehaigla", "perh", "ida-tallinna", "laane-tallinna"] as const;
export type HospitalSlug = (typeof HOSPITAL_SLUGS)[number];

export interface Hospital {
  slug: HospitalSlug;
  /** locations.id. shortcut: tied to the one live database, look up by name if it is ever recreated. */
  dbId: string;
  /** Official Estonian name: it is what the signs and taxi drivers use. */
  name: string;
  mapName: string;
  translated: Localized;
  phone: string;
  phone2?: { label: Localized; number: string };
  address: string;
  building: string;
  lat: number;
  lng: number;
  ages: Localized;
  takes: Localized[];
  notHere: Localized[];
  /** published: false when the hospital gives no figure of its own to quote. */
  wait: { short: Localized; long: Localized; url: string; published?: false };
  entrance: Localized;
  bring: Localized[];
  after: Localized[];
  parking: Localized;
  transport: Localized;
  sources: string[];
}

const ID_DOCUMENT: Localized = {
  et: "Isikut tõendav dokument",
  ru: "Документ, удостоверяющий личность",
  en: "An identity document",
};
const MEDICINES: Localized = {
  et: "Nimekiri ravimitest, mida iga päev võtad",
  ru: "Список лекарств, которые принимаете каждый день",
  en: "A list of medicines you take every day",
};
const FEE_20: Localized = {
  et: "20 € visiiditasu (osale inimestest on see väiksem või tasuta)",
  ru: "20 € за визит (некоторым дешевле или бесплатно)",
  en: "20 € visit fee (lower or free for some people)",
};
const TRIAGE: Localized = {
  et: "Triaažiõde küsib, mis juhtus, ja otsustab, kui kiiresti on arsti vaja.",
  ru: "Медсестра спросит, что случилось, и решит, как срочно нужен врач.",
  en: "A triage nurse asks what happened and decides how soon you need a doctor.",
};
const EXAM: Localized = {
  et: "Arst vaatab üle, vajadusel tehakse uuringud. Siis kas koju või haiglasse.",
  ru: "Врач осмотрит, если нужно, сделают анализы. Потом домой или в палату.",
  en: "A doctor examines you and orders tests if needed. Then home or a hospital bed.",
};

export const HOSPITALS: Record<HospitalSlug, Hospital> = {
  perh: {
    slug: "perh",
    dbId: "9ccc33a0-4fe4-477b-855c-0d46c2b9bd47",
    name: "Põhja-Eesti Regionaalhaigla",
    mapName: "Regionaalhaigla",
    translated: {
      et: "PERH, Mustamäe",
      ru: "Региональная больница, PERH, Мустамяэ",
      en: "North Estonia Medical Centre, PERH, Mustamäe",
    },
    phone: "617 1400",
    address: "J. Sütiste tee 19",
    building: "X",
    lat: 59.397715,
    lng: 24.701503,
    ages: {
      et: "Täiskasvanutele: alates 18 aastast, trauma alates 16",
      ru: "Взрослым: с 18 лет, с травмой с 16",
      en: "Adults: from 18 years, injuries from 16",
    },
    takes: [
      { et: "Haigus ja mürgistus: alates 18 aastast", ru: "Болезни и отравления: с 18 лет", en: "Illness and poisoning: from 18 years" },
      { et: "Trauma ja kirurgia: alates 16 aastast", ru: "Травмы и хирургия: с 16 лет", en: "Injuries and surgery: from 16 years" },
    ],
    notHere: [
      { et: "Silmaarst: mine Ida-Tallinna Keskhaiglasse", ru: "Глазной врач: он в Ida-Tallinna Keskhaigla", en: "Eye doctor: go to Ida-Tallinna Keskhaigla" },
      { et: "Lastearst: mine Tallinna Lastehaiglasse", ru: "Детский врач: он в Tallinna Lastehaigla", en: "Children's doctor: go to Tallinna Lastehaigla" },
    ],
    wait: {
      short: { et: "3–6 tundi", ru: "3–6 часов", en: "3–6 hours" },
      long: {
        et: "Tavaliselt 3–6 tundi, kui elu ei ole ohus. Nii kirjutab haigla.",
        ru: "Обычно 3–6 часов, если жизни ничего не угрожает. Так пишет больница.",
        en: "Usually 3–6 hours if life is not in danger, according to the hospital.",
      },
      url: "https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi",
    },
    entrance: {
      et: "X-korpus. Sissepääs on Lastehaigla poolt, mitte haigla peauksest.",
      ru: "Корпус X. Вход со стороны детской больницы (Lastehaigla), а не через главный вход.",
      en: "Building X. Enter from the children's hospital (Lastehaigla) side, not the main door.",
    },
    bring: [ID_DOCUMENT, FEE_20],
    after: [
      { et: "Võta automaadist number ja näita registratuuris dokumenti.", ru: "Возьмите номер в автомате и покажите документ в регистратуре.", en: "Take a number from the machine and show your document at reception." },
      TRIAGE,
      EXAM,
    ],
    parking: {
      et: "EMO ees 20 minutit tasuta parkimiskellaga, siis 1 € iga 20 minuti eest.",
      ru: "У EMO 20 минут бесплатно с парковочными часами, потом 1 € за каждые 20 минут.",
      en: "20 minutes free by the EMO with a parking clock, then 1 € per 20 minutes.",
    },
    transport: {
      et: "Peatused Tervise ja Lastehaigla: bussid 61, 67.",
      ru: "Остановки Tervise и Lastehaigla: автобусы 61, 67.",
      en: "Stops Tervise and Lastehaigla: buses 61, 67.",
    },
    sources: [
      "https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi",
      "https://www.regionaalhaigla.ee/kontaktid-ja-asukoht/asume/mustamae-meditsiinilinnak",
    ],
  },
  "ida-tallinna": {
    slug: "ida-tallinna",
    dbId: "d976064f-a2c1-4337-b80d-8d7622673f46",
    name: "Ida-Tallinna Keskhaigla",
    mapName: "Ida-Tallinna",
    translated: {
      et: "ITK, kesklinn",
      ru: "Ида-Таллиннская больница, ITK, центр",
      en: "East Tallinn Central Hospital, ITK, city centre",
    },
    phone: "620 7040",
    address: "Ravi 18",
    building: "C",
    lat: 59.42701,
    lng: 24.75573,
    ages: {
      et: "Alates 16 aastast. Silma vigastus igas vanuses",
      ru: "С 16 лет. Травма глаза: любой возраст",
      en: "From 16 years. Eye injury at any age",
    },
    takes: [
      { et: "Haigus ja trauma: alates 16 aastast. 15-aastasega küsi enne telefonil.", ru: "Болезни и травмы: с 16 лет. Если пациенту 15, уточните по телефону.", en: "Illness and injuries: from 16 years. For a 15-year-old, ask by phone first." },
      { et: "Silma vigastus: igas vanuses", ru: "Травмы глаз: любой возраст", en: "Eye injuries: any age" },
      { et: "Rasedus ja naistehaigused: igas vanuses, B-korpus", ru: "Беременность и женские болезни: любой возраст, корпус B", en: "Pregnancy and women's health: any age, building B" },
    ],
    notHere: [
      { et: "Lastearst: Tallinna Lastehaigla", ru: "Детский врач: он в Tallinna Lastehaigla", en: "Children's doctor: Tallinna Lastehaigla" },
      { et: "Silmaarst öösel: siis aitab silmaosakonna õde. Arst E–R 8–19, L–P 9–19.", ru: "Глазной врач ночью: тогда помогает медсестра. Врач Пн–Пт 8–19, Сб–Вс 9–19.", en: "Eye doctor at night: a nurse helps then. Doctor Mon–Fri 8–19, Sat–Sun 9–19." },
    ],
    wait: {
      short: { et: "kuni 6 tundi", ru: "до 6 часов", en: "up to 6 hours" },
      long: {
        et: "Tavaliselt kuni 6 tundi, kui seisund on stabiilne ja elu ei ole ohus. Nii kirjutab haigla.",
        ru: "Обычно до 6 часов, если состояние стабильное и жизни ничего не угрожает. Так пишет больница.",
        en: "Usually up to 6 hours if the condition is stable and life is not in danger, according to the hospital.",
      },
      url: "https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus",
    },
    entrance: {
      et: "C-korpus. Rasedad: B-korpus, 1. korrus.",
      ru: "Корпус C. При беременности: корпус B, 1 этаж.",
      en: "Building C. In pregnancy: building B, 1st floor.",
    },
    bring: [ID_DOCUMENT, FEE_20],
    after: [
      { et: "Mine registratuuri ja näita dokumenti. Ütle, kui oled rase või sul on allergia.", ru: "Подойдите в регистратуру и покажите документ. Скажите, если вы беременны или есть аллергия.", en: "Go to reception and show your document. Say if you are pregnant or have an allergy." },
      TRIAGE,
      EXAM,
    ],
    parking: {
      et: "EMO patsiendile kuni 12 tundi tasuta. Registreeri auto registratuuris.",
      ru: "Пациенту EMO до 12 часов бесплатно. Назовите номер машины в регистратуре.",
      en: "Free for EMO patients up to 12 hours. Register the car at reception.",
    },
    transport: {
      et: "Peatused Keskhaigla, Hotell Olümpia ja Veerenni.",
      ru: "Остановки Keskhaigla, Hotell Olümpia и Veerenni.",
      en: "Stops Keskhaigla, Hotell Olümpia and Veerenni.",
    },
    sources: [
      "https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus",
      "https://www.itk.ee/kontakt/meie-asukoht-ja-parkimine/ravi-uksus",
    ],
  },
  "laane-tallinna": {
    slug: "laane-tallinna",
    dbId: "47cf03f1-81b3-4d71-b028-b5181ed8f6da",
    name: "Lääne-Tallinna Keskhaigla",
    mapName: "Lääne-Tallinna",
    translated: {
      et: "LTKH, Merimetsa",
      ru: "Ляэне-Таллиннская больница, LTKH, Мериметса",
      en: "West Tallinn Central Hospital, LTKH, Merimetsa",
    },
    phone: "650 7233",
    phone2: {
      label: { et: "Teine number", ru: "Второй номер", en: "Second number" },
      number: "556 15724",
    },
    address: "Paldiski mnt 68",
    building: "C",
    lat: 59.430449,
    lng: 24.691846,
    ages: {
      et: "Alates 15 aastast. Traumatoloogi siin ei ole",
      ru: "С 15 лет. Травматолога здесь нет",
      en: "From 15 years. No trauma doctor here",
    },
    takes: [
      { et: "Alates 15 aastast", ru: "С 15 лет", en: "From 15 years" },
    ],
    notHere: [
      { et: "Lastearst: Tallinna Lastehaigla", ru: "Детский врач: он в Tallinna Lastehaigla", en: "Children's doctor: Tallinna Lastehaigla" },
      { et: "Traumatoloog: Regionaalhaigla või Ida-Tallinna Keskhaigla", ru: "Травматолог: он в Regionaalhaigla и Ida-Tallinna Keskhaigla", en: "Trauma doctor: Regionaalhaigla or Ida-Tallinna Keskhaigla" },
      { et: "Silmaarst: Ida-Tallinna Keskhaigla", ru: "Глазной врач: он в Ida-Tallinna Keskhaigla", en: "Eye doctor: Ida-Tallinna Keskhaigla" },
      { et: "Kõrva-nina-kurguarst: Regionaalhaigla", ru: "Врач уха, горла, носа: он в Regionaalhaigla", en: "Ear, nose and throat doctor: Regionaalhaigla" },
    ],
    wait: {
      short: { et: "üle 4 tunni", ru: "больше 4 часов", en: "over 4 hours" },
      long: {
        et: "EMOdes keskmiselt üle 4 tunni, kui tuled ise, mitte kiirabiga. Oma täpset aega haigla ei avalda.",
        ru: "В EMO в среднем больше 4 часов, если приехать самому, не на скорой. Своего срока больница не публикует.",
        en: "Over 4 hours on average in EMOs if you come by yourself, not by ambulance. The hospital does not publish its own figure.",
      },
      url: "https://www.keskhaigla.ee/patsiendile-ja-kulastajale/uksused-ja-teenused/anestesioloogia-ja-intensiivravikliinik/erakorralise-meditsiini-keskus",
    },
    entrance: {
      et: "C-korpus, hoone paremalt küljelt.",
      ru: "Корпус C, с правой стороны здания.",
      en: "Building C, on the right side of the hospital.",
    },
    bring: [ID_DOCUMENT, MEDICINES, FEE_20],
    after: [
      { et: "Mine EMO registratuuri ja näita dokumenti.", ru: "Подойдите в регистратуру EMO и покажите документ.", en: "Go to EMO reception and show your document." },
      { et: "Edasist korda haigla leht ei kirjelda. Küsi registratuurist.", ru: "Дальше порядок на сайте больницы не описан. Спросите в регистратуре.", en: "The hospital website does not describe the next steps. Ask at reception." },
    ],
    parking: {
      et: "EMO patsiendile kuni 8 tundi tasuta. Registreeri auto EMO registratuuris.",
      ru: "Пациенту EMO до 8 часов бесплатно. Назовите номер машины в регистратуре EMO.",
      en: "Free for EMO visitors up to 8 hours. Register the car at EMO reception.",
    },
    transport: {
      et: "Haigla lehel ei ole EMO peatust nimetatud. Naabermaja 68a juures on peatus Humala. Lähedal ehitatakse Hipodroomi ristmikku: arvesta pikema sõiduga.",
      ru: "Остановку для EMO больница не называет. У соседнего дома 68a остановка Humala. Рядом перестраивают перекрёсток Hipodroomi: дорога может быть дольше.",
      en: "The hospital does not name a stop for the EMO. The stop at the neighbouring building 68a is Humala. The nearby Hipodroomi junction is being rebuilt: allow more time.",
    },
    sources: [
      "https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi",
      "https://www.keskhaigla.ee/patsiendile-ja-kulastajale/uksused-ja-teenused/anestesioloogia-ja-intensiivravikliinik/erakorralise-meditsiini-keskus",
      "https://www.keskhaigla.ee/kontakt/asukohad",
    ],
  },
  lastehaigla: {
    slug: "lastehaigla",
    dbId: "31c3678d-cc5f-4dc6-a46e-ded979039d1e",
    name: "Tallinna Lastehaigla",
    mapName: "Lastehaigla",
    translated: {
      et: "Lastele, Mustamäe",
      ru: "Детская больница, Мустамяэ",
      en: "Tallinn Children's Hospital, Mustamäe",
    },
    phone: "697 7146",
    phone2: {
      label: { et: "Traumapunkt", ru: "Травмпункт", en: "Trauma desk" },
      number: "697 7194",
    },
    address: "Tervise 28",
    building: "A",
    lat: 59.397194,
    lng: 24.703335,
    ages: {
      et: "Lastele: haigused kuni 18 aastani, trauma 0–15",
      ru: "Детям: болезни до 18 лет, травмы 0–15 лет",
      en: "Children: illness until 18 years, injuries 0–15",
    },
    takes: [
      { et: "Haigused: sünnist kuni 18. eluaastani", ru: "Болезни: с рождения до 18 лет", en: "Illness: from birth until 18 years" },
      { et: "Trauma: 0–15 aastat", ru: "Травмы: 0–15 лет", en: "Injuries: 0–15 years" },
    ],
    notHere: [
      { et: "Silma vigastus: Ida-Tallinna Keskhaigla, Ravi 18", ru: "Травма глаза: Ida-Tallinna Keskhaigla, Ravi 18", en: "Eye injury: Ida-Tallinna Keskhaigla, Ravi 18" },
      { et: "Trauma 16–17-aastasel: Regionaalhaigla või Ida-Tallinna Keskhaigla", ru: "Травма в 16–17 лет: Regionaalhaigla или Ida-Tallinna Keskhaigla", en: "Injury at 16–17: Regionaalhaigla or Ida-Tallinna Keskhaigla" },
    ],
    wait: {
      published: false,
      short: {
        et: "Haigla ei avalda ooteaega",
        ru: "Больница не публикует время ожидания",
        en: "The hospital does not publish waiting times",
      },
      long: {
        et: "Haigla ei avalda ooteaega. Küsi telefonil 697 7146. Terviseameti järgi oodatakse EMOdes keskmiselt üle 4 tunni.",
        ru: "Больница не публикует время ожидания. Спросите по телефону 697 7146. По данным Terviseamet, в EMO ждут в среднем больше 4 часов.",
        en: "The hospital does not publish waiting times. Ask on 697 7146. According to Terviseamet, people wait over 4 hours on average in EMOs.",
      },
      url: "https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral",
    },
    entrance: {
      et: "A-korpus, maja ees vasakpoolne uks. Ukse avamiseks vajuta ukse kõrval klahvi.",
      ru: "Корпус A, левая дверь перед зданием. Чтобы открыть, нажмите кнопку у двери.",
      en: "Building A, the left door at the front. Press the button by the door to open it.",
    },
    bring: [
      { et: "Lapse isikut tõendav dokument", ru: "Документ ребёнка", en: "The child's identity document" },
    ],
    after: [
      { et: "Võta sissepääsu juures mask. Koolieelikul ei ole maski vaja.", ru: "Возьмите маску у входа. Дошкольнику маска не нужна.", en: "Take a mask at the entrance. Children below school age do not need one." },
      { et: "Võta automaadist number ja jälgi ekraani.", ru: "Возьмите номер в автомате и следите за экраном.", en: "Take a number from the machine and watch the screen." },
      TRIAGE,
      { et: "Arst vaatab lapse üle. Siis kas koju või haiglasse.", ru: "Врач осмотрит ребёнка. Потом домой или в палату.", en: "A doctor examines the child. Then home or a hospital bed." },
    ],
    parking: {
      et: "0,5 € iga 20 minuti eest. Traumapunkti ees on 3 kohta: 4 tundi tasuta, kui sisestad auto numbri fuajees.",
      ru: "0,5 € за каждые 20 минут. У травмпункта 3 места: 4 часа бесплатно, если ввести номер машины внутри.",
      en: "0.50 € per 20 minutes. 3 places by the trauma desk: 4 hours free if you enter the car number inside.",
    },
    transport: {
      et: "Peatus Lastehaigla: bussid 61, 67.",
      ru: "Остановка Lastehaigla: автобусы 61, 67.",
      en: "Stop Lastehaigla: buses 61, 67.",
    },
    sources: [
      "https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi",
      "https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/patsiendi-teekond-emos",
      "https://www.lastehaigla.ee/patsient-ja-pere/kohale-tulemine/parkimine",
      "https://www.lastehaigla.ee/patsient-ja-pere/kohale-tulemine/asukoht-ja-uhistransport",
    ],
  },
};

export const HOSPITAL_LIST: Hospital[] = HOSPITAL_SLUGS.map((slug) => HOSPITALS[slug]);

const inBuilding: Record<Locale, (letter: string) => string> = {
  et: (x) => `${x}-korpus`,
  ru: (x) => `корпус ${x}`,
  en: (x) => `building ${x}`,
};

export function toRow(h: Hospital, lang: Locale): HospitalRow {
  return {
    slug: h.slug,
    dbId: h.dbId,
    name: h.name,
    mapName: h.mapName,
    translated: h.translated[lang],
    ages: h.ages[lang],
    address: `${h.address}, ${inBuilding[lang](h.building)}`,
    phone: h.phone,
    lat: h.lat,
    lng: h.lng,
    usual: h.wait.short[lang],
    published: h.wait.published !== false,
  };
}

export const SOURCES = {
  terviseamet: "https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral",
  children: "https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf",
  p112: "https://www.112.ee/et/juhend/hadaabinumber-112",
  p1220: "https://1220.ee/korduma-kippuvad-kusimused/",
  portal: "https://www.terviseportaal.ee/arstiabi/tervisemure",
  gpList: "https://medre.tehik.ee/search/gp-lists",
  onCallGp: "https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi",
};
