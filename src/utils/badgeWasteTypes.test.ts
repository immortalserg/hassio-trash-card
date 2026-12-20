import { filterDuplicatedItems } from './filterDuplicatedItems';
import { localizeBadgeWaste } from './badgeWasteTypes';

import type { CalendarItem } from './calendarItem';
import type { TrashCardConfig } from '../cards/trash-card/trash-card-config';

const item = (summary: string): CalendarItem => ({
  date: { start: new Date(2_026, 11, 21), end: new Date(2_026, 11, 22) },
  isWholeDayEvent: true,
  type: 'others',
  icon: 'mdi:trash-can-outline',
  label: summary,
  content: { summary, description: null, location: null, uid: summary, recurrence_id: null, rrule: null }
});
const config: TrashCardConfig = { type: 'custom:trash-card-plus-badge', layout: 'default' };

describe('automatic badge waste classification', () => {
  it.each([
    [ 'Papier/Carton', 'Бумага и картон', 'mdi:newspaper', 'blue' ],
    [ 'Verre', 'Стекло', 'mdi:bottle-wine', 'green' ],
    [ 'Biodéchets', 'Биоотходы', 'mdi:leaf', 'brown' ],
    [ 'Valorlux', 'Valorlux', 'mdi:recycle', 'light-blue' ],
    [ 'Déchets ménagers en mélange', 'Бытовые отходы', 'mdi:trash-can', 'grey' ],
    [ 'SuperDrecksKëscht', 'Опасные отходы', 'mdi:alert-circle', 'orange' ],
    [ 'Arbres de Noël', 'Новогодние ёлки', 'mdi:pine-tree', 'green' ],
    [ 'Déchets de verdure', 'Садовые отходы', 'mdi:grass', 'light-green' ]
  ])('recognizes %s and localizes the label', (summary, label, icon, color) => {
    expect(localizeBadgeWaste(item(summary), config, 'ru-RU')).toMatchObject({ label, icon, color });
  });

  it('respects explicit patterns and unknown event names', () => {
    const custom = { ...item('Papier/Carton'), type: 'custom-0' as const, label: 'My paper' };
    const unknown = item('Appointment');

    expect(localizeBadgeWaste(custom, config, 'ru')).toBe(custom);
    expect(localizeBadgeWaste(unknown, config, 'ru')).toBe(unknown);
    expect(localizeBadgeWaste(item('Verre'), { ...config, use_summary: true }, 'ru').label).toBe('Verre');
    expect(localizeBadgeWaste(item('Verre'), config, 'de-DE').label).toBe('Glas');
  });
});

describe('automatic categories in collection cards', () => {
  const cardConfig: TrashCardConfig = { type: 'custom:trash-card-plus', layout: 'default' };

  it('keeps different categories on the same day and groups recurring collections', () => {
    const paper = item('Papier/Carton');
    const glass = item('Verre');
    const nextPaper = item('Papier');
    const sameRecurrence = '2026-12-21';

    const events = [ paper, glass, nextPaper ].map(event => ({
      ...event,
      content: { ...event.content, recurrence_id: sameRecurrence }
    }));

    expect(filterDuplicatedItems(events, cardConfig)).toEqual(events.slice(0, 2));
    expect(filterDuplicatedItems(events, cardConfig).map(event => localizeBadgeWaste(event, cardConfig, 'ru').label)).
      toEqual([ 'Бумага и картон', 'Стекло' ]);
  });

  it('preserves explicit fallback labels and custom patterns', () => {
    const source = item('Verre');
    const configured = { ...cardConfig, pattern: [{ type: 'others' as const, label: 'My fallback', icon: 'mdi:star' }]};

    expect(localizeBadgeWaste(source, configured, 'ru')).toBe(source);
    expect(localizeBadgeWaste({ ...source, type: 'custom-0', label: 'Custom glass' }, cardConfig, 'ru').label).toBe('Custom glass');
  });
});
