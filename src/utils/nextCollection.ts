import { getDayFromDate } from './getDayFromDate';

import type { CalendarItem } from './calendarItem';

// A calendar event can match multiple patterns. Its mapped items share the
// original content object, so only count that event once.
const nextCollection = (items: CalendarItem[], now: Date): CalendarItem[] => {
  const today = getDayFromDate(now);
  const seen = new Set<CalendarItem['content']>();
  const ordered = items.filter(item => getDayFromDate(item.date.start) >= today).
    sort((first, second) => first.date.start.getTime() - second.date.start.getTime());

  if (ordered.length === 0) {
    return [];
  }
  const firstDay = getDayFromDate(ordered[0].date.start);

  return ordered.filter(item => {
    if (getDayFromDate(item.date.start) !== firstDay || seen.has(item.content)) {
      return false;
    }
    seen.add(item.content);

    return true;
  });
};

export { nextCollection };
