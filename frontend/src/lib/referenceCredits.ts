/**
 * Credits for the bundled Wikimedia Commons reference photos.
 * Keep in sync with backend/seed/references/ATTRIBUTION.md.
 * These photos keep their own licences (not the project's CC BY 4.0).
 */

export interface ReferenceCredit {
  author: string
  license: string
  licenseUrl: string | null
  sourceUrl: string
}

const BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0/'
const COMMONS = 'https://commons.wikimedia.org/wiki/File:'

export const REFERENCE_CREDITS: Record<string, ReferenceCredit> = {
  'bogdanovich-glacier-v1': {
    author: 'Exxocette',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Ледник_Богдановича,_2024.jpg`,
  },
  'butakovka-waterfall-v1': {
    author: 'Raki_Man',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    sourceUrl: `${COMMONS}Butakovka_Waterfall_-_panoramio.jpg`,
  },
  'turgen-bear-falls-v1': {
    author: 'Мирсаитов Ислам',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Медвежий_водопад_Тургень.jpg`,
  },
  'tuyuksu-glacier-v1': {
    author: 'VadimYap',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: `${COMMONS}The_Tuyuksu_Glacier.jpg`,
  },
  'tuyuksu-glacier-v2': {
    author: 'Ruslan Shaimardanov',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Ледник_Туюксу.jpg`,
  },
  'big-almaty-lake-v1': {
    author: 'Ds02006',
    license: 'Public domain',
    licenseUrl: null,
    sourceUrl: `${COMMONS}Big_Almaty_Lake_(Bolshaya_Almatinka)_in_June.jpg`,
  },
  'ayusay-viewpoint-v1': {
    author: 'Игорь Улитин',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Водопад_Аюсай-1.jpg`,
  },
  'shymbulak-viewpoint-v1': {
    author: 'Matti Blume',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Talgar_Pass,_Shymbulak,_Almaty_(P1180195-Pano).jpg`,
  },
  'talgar-glacier-v1': {
    author: 'МаратД',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}View_of_the_snow_peak_Talgar_(4979_m)_from_the_Talgar_Pass_(3200_m)_in_summer.jpg`,
  },
  'kimasar-lakes-v1': {
    author: 'Yakiya Aibek',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Кім_асар_шатқалы,_Фурманов_шыңына_көрініс.jpg`,
  },
  'issyk-lake-v1': {
    author: 'Fukurukudzu',
    license: 'CC BY-SA 4.0',
    licenseUrl: BY_SA_4,
    sourceUrl: `${COMMONS}Озеро_Иссык_летом.jpg`,
  },
}

export function referenceCredit(viewpointId: string | null | undefined): ReferenceCredit | null {
  return viewpointId ? (REFERENCE_CREDITS[viewpointId] ?? null) : null
}
