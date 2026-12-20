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
