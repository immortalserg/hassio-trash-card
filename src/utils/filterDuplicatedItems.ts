import { getAutoWasteCategory } from './badgeWasteTypes';

import type { TrashCardConfig } from '../cards/trash-card/trash-card-config';
import type { CalendarItem } from './calendarItem';

const filterDuplicatedItems = (items: CalendarItem[], config?: TrashCardConfig): CalendarItem[] => {
  const alreadyNoted = new Set<string>([]);

  return items.filter(item => {
    const { type } = item;

    if (alreadyNoted.has(type)) {
      return false;
    }

    if (type === 'others') {
      const { content } = item;
      const category = config ? getAutoWasteCategory(item, config) : undefined;
      const key = category ? `automatic:${category.key}` : `other:${content.recurrence_id ?? content.summary}`;

      if (alreadyNoted.has(key)) {
        return false;
      }
      alreadyNoted.add(key);

      return true;
    }

    alreadyNoted.add(type);

    return true;
  });
};

export {
  filterDuplicatedItems
};
