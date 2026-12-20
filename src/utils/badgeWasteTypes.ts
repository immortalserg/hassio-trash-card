import type { CalendarItem } from './calendarItem';
import type { TrashCardConfig } from '../cards/trash-card/trash-card-config';

const categories = [
  { key: 'hazardous', icon: 'mdi:alert-circle', color: 'orange', words: [ 'superdreckskëscht', 'déchets dangereux', 'hazardous waste', 'sondermüll', 'resíduos perigosos', 'rifiuti pericolosi', 'residuos peligrosos', 'опасные отходы', 'небезпечні відходи' ]},
  { key: 'tree', icon: 'mdi:pine-tree', color: 'green', words: [ 'arbres de noël', 'sapins de noël', 'christmas tree', 'weihnachtsbaum', 'chrëschtbeem', 'árvores de natal', 'alberi di natale', 'árboles de navidad', 'новогодние ёлки', 'новорічні ялинки' ]},
  { key: 'garden', icon: 'mdi:grass', color: 'light-green', words: [ 'déchets de verdure', 'déchets verts', 'garden waste', 'green waste', 'grünschnitt', 'gaartoffall', 'resíduos verdes', 'rifiuti verdi', 'residuos verdes', 'садовые отходы', 'садові відходи' ]},
  { key: 'valorlux', icon: 'mdi:recycle', color: 'light-blue', words: [ 'valorlux' ]},
  { key: 'paper', icon: 'mdi:newspaper', color: 'blue', words: [ 'papier', 'carton', 'paper', 'cardboard', 'pappe', 'karton', 'pabeier', 'papel', 'carta', 'cartão', 'cartón', 'бумага', 'картон', 'папір' ]},
  { key: 'glass', icon: 'mdi:bottle-wine', color: 'green', words: [ 'verre', 'glass', 'glas', 'vidro', 'vetro', 'vidrio', 'стекло', 'скло' ]},
  { key: 'organic', icon: 'mdi:leaf', color: 'brown', words: [ 'biodéchets', 'déchets organiques', 'organic waste', 'bioabfall', 'biomüll', 'biooffall', 'resíduos orgânicos', 'rifiuti organici', 'residuos orgánicos', 'биоотходы', 'біовідходи' ]},
  { key: 'waste', icon: 'mdi:trash-can', color: 'grey', words: [ 'déchets ménagers', 'ordures ménagères', 'household waste', 'residual waste', 'restmüll', 'hausmüll', 'reschtoffall', 'resíduos domésticos', 'rifiuti domestici', 'residuos domésticos', 'бытовые отходы', 'побутові відходи' ]}
] as const;

type WasteType = typeof categories[number]['key'];
type WasteLabels = Record<WasteType, string>;

const labels: Record<string, WasteLabels> = {
  en: { hazardous: 'Hazardous waste', tree: 'Christmas trees', garden: 'Garden waste', valorlux: 'Valorlux', paper: 'Paper and cardboard', glass: 'Glass', organic: 'Organic waste', waste: 'Household waste' },
  ru: { hazardous: 'Опасные отходы', tree: 'Новогодние ёлки', garden: 'Садовые отходы', valorlux: 'Valorlux', paper: 'Бумага и картон', glass: 'Стекло', organic: 'Биоотходы', waste: 'Бытовые отходы' },
  fr: { hazardous: 'Déchets dangereux', tree: 'Arbres de Noël', garden: 'Déchets de verdure', valorlux: 'Valorlux', paper: 'Papier et carton', glass: 'Verre', organic: 'Biodéchets', waste: 'Déchets ménagers' },
  de: { hazardous: 'Sondermüll', tree: 'Weihnachtsbäume', garden: 'Grünschnitt', valorlux: 'Valorlux', paper: 'Papier und Pappe', glass: 'Glas', organic: 'Bioabfall', waste: 'Restmüll' },
  lb: { hazardous: 'Geféierlechen Offall', tree: 'Chrëschtbeem', garden: 'Gaardenoffall', valorlux: 'Valorlux', paper: 'Pabeier a Kartong', glass: 'Glas', organic: 'Biooffall', waste: 'Reschtoffall' },
  uk: { hazardous: 'Небезпечні відходи', tree: 'Новорічні ялинки', garden: 'Садові відходи', valorlux: 'Valorlux', paper: 'Папір і картон', glass: 'Скло', organic: 'Біовідходи', waste: 'Побутові відходи' },
  pt: { hazardous: 'Resíduos perigosos', tree: 'Árvores de Natal', garden: 'Resíduos verdes', valorlux: 'Valorlux', paper: 'Papel e cartão', glass: 'Vidro', organic: 'Resíduos orgânicos', waste: 'Resíduos domésticos' },
  it: { hazardous: 'Rifiuti pericolosi', tree: 'Alberi di Natale', garden: 'Rifiuti verdi', valorlux: 'Valorlux', paper: 'Carta e cartone', glass: 'Vetro', organic: 'Rifiuti organici', waste: 'Rifiuti domestici' },
  es: { hazardous: 'Residuos peligrosos', tree: 'Árboles de Navidad', garden: 'Residuos verdes', valorlux: 'Valorlux', paper: 'Papel y cartón', glass: 'Vidrio', organic: 'Residuos orgánicos', waste: 'Residuos domésticos' }
};

const normalise = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036F]/gu, '').toLowerCase();

// Explicit pattern matches and configured fallback labels remain authoritative.
const findWasteCategory = (summary: string) => categories.find(entry => entry.words.some(word => normalise(summary).includes(normalise(word))));

const getWastePresentation = (summary: string, locale: string) => {
  const category = findWasteCategory(summary);

  if (!category) {
    return;
  }

  const language = locale.toLowerCase().split('-')[0];
  const localized = labels[language] ?? labels.en;

  return { icon: category.icon, color: category.color, label: localized[category.key] };
};

const getAutoWasteCategory = (item: CalendarItem, config: TrashCardConfig) => {
  if (item.type !== 'others' || config.pattern?.some(pattern => pattern.type === 'others' && pattern.label)) {
    return;
  }

  return findWasteCategory(item.content.summary);
};

const localizeBadgeWaste = (item: CalendarItem, config: TrashCardConfig, locale: string): CalendarItem => {
  const category = getAutoWasteCategory(item, config);

  if (!category) {
    return item;
  }

  const language = locale.toLowerCase().split('-')[0];
  const localized = labels[language] ?? labels.en;

  return {
    ...item,
    icon: category.icon,
    color: category.color,
    label: config.use_summary ? item.content.summary : localized[category.key]
  };
};

export { getAutoWasteCategory, getWastePresentation, localizeBadgeWaste };
