import * as cs from './translations/cs.json';
import * as da from './translations/da.json';
import * as de from './translations/de.json';
import * as en from './translations/en.json';
import * as es from './translations/es.json';
import * as fr from './translations/fr.json';
import * as hu from './translations/hu.json';
import * as it from './translations/it.json';
import * as lb from './translations/lb.json';
import * as lv from './translations/lv.json';
import * as nb from './translations/nb.json';
import * as nl from './translations/nl.json';
import * as pl from './translations/pl.json';
import * as ptBr from './translations/pt-br.json';
import * as ptPt from './translations/pt-pt.json';
import * as ru from './translations/ru.json';
import * as sk from './translations/sk.json';
import * as sl from './translations/sl.json';
import * as sv from './translations/sv.json';
import * as uk from './translations/uk.json';

import type { HomeAssistant, LocalizeFunc } from './utils/ha';

const languages: Record<string, unknown> = {
  cs,
  da,
  de,
  en,
  es,
  lb,
  ru,
  uk,
  fr,
  hu,
  it,
  lv,
  nb,
  nl,
  pl,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  'pt-BR': ptBr,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  'pt-PT': ptPt,
  sk,
  sl,
  sv
};

// eslint-disable-next-line @typescript-eslint/naming-convention
const DEFAULT_LANG = 'en';

const getTranslatedString = (key: string, lang: string): string | undefined => {
  try {
    return key.
      split('.').
      reduce((prev, current) => (prev as Record<string, unknown>)[current], languages[lang]) as string;
  } catch {
    return undefined;
  }
};

const getCardLocale = (hass?: HomeAssistant, override?: string): string => {
  const preferred = override && override !== 'auto' ? override : hass?.locale.language ?? hass?.language ?? DEFAULT_LANG;

  try {
    return Intl.getCanonicalLocales(preferred.replace(/_/gu, '-'))[0] ?? DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
};

const getLanguageCandidates = (locale: string): string[] => {
  const base = locale.split('-')[0];

  return [ locale, base === 'pt' ? 'pt-PT' : base, DEFAULT_LANG ];
};

export default function setupCustomlocalize (hass?: HomeAssistant, override?: string): LocalizeFunc<string> {
  return function (key: string) {
    const locale = getCardLocale(hass, override);

    for (const language of getLanguageCandidates(locale)) {
      const translated = getTranslatedString(key, language);

      if (typeof translated === 'string' && translated) {
        return translated;
      }
    }

    return key;
  };
}

export { getCardLocale };
