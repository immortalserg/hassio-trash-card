import { getDayFromDate } from './getDayFromDate';

import type { CalendarItem } from './calendarItem';
import type { TrashCardConfig } from '../cards/trash-card/trash-card-config';

// Overlapping patterns share the same source content object; count the event once.
const nextCollection = (
  items: CalendarItem[],
  now: Date,
  order: TrashCardConfig['badge_order'] = 'first',
  sameDay: TrashCardConfig['badge_same_day'] = 'count'
): CalendarItem[] => {
  const today = getDayFromDate(now);
  const seen = new Set<CalendarItem['content']>();
  const ordered = items.filter(item => getDayFromDate(item.date.start) >= today).
    sort((first, second) => first.date.start.getTime() - second.date.start.getTime()).
    filter(item => {
      if (seen.has(item.content)) {
        return false;
      }
      seen.add(item.content);

      return true;
    });
  const position = { first: 0, second: 1, third: 2 }[order];

  if (sameDay === 'single') {
    return ordered.slice(position, position + 1);
  }

  const dates = [ ...new Set(ordered.map(item => getDayFromDate(item.date.start))) ];
  const date = dates[position];

  return date ? ordered.filter(item => getDayFromDate(item.date.start) === date) : [];
};

export { nextCollection };
