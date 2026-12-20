import { nextCollection } from './nextCollection';

import type { CalendarItem } from './calendarItem';

const item = (day: number, label: string, hour = 0): CalendarItem => ({
  date: { start: new Date(2_026, 11, day, hour), end: new Date(2_026, 11, day + 1) },
  isWholeDayEvent: hour === 0,
  label,
  type: 'others',
  content: {
    summary: label,
    description: null,
    location: null,
    uid: label,
    recurrence_id: null,
    rrule: null
  }
});

describe('next collection badge', () => {
  const now = new Date(2_026, 11, 20, 12);

  it('only includes events on the earliest upcoming date in chronological order', () => {
    const paper = item(21, 'Paper', 8);
    const organic = item(21, 'Organic', 6);
    const glass = item(21, 'Glass', 10);

    expect(nextCollection([ paper, item(22, 'Waste'), glass, organic ], now)).
      toEqual([ organic, paper, glass ]);
  });

  it('counts multiple same-day events even when they have the same waste type', () => {
    const first = item(21, 'Paper');
    const second = item(21, 'Paper again');

    expect(nextCollection([ first, second ], now)).toEqual([ first, second ]);
  });

  it('counts overlapping pattern matches only once, keeping the first match', () => {
    const first = item(21, 'Paper');

    expect(nextCollection([ first, { ...first, type: 'paper' }], now)).toEqual([ first ]);
  });

  it('ignores earlier dates and keeps today, and handles an empty list', () => {
    const first = item(20, 'Today');

    expect(nextCollection([ item(19, 'Past'), first, item(21, 'Tomorrow') ], now)).toEqual([ first ]);
    expect(nextCollection([], now)).toEqual([]);
  });
});

describe('ordered collection badges', () => {
  const now = new Date(2_026, 11, 20, 12);
  const paper = item(21, 'Paper');
  const glass = item(21, 'Glass');
  const organic = item(22, 'Organic');
  const waste = item(24, 'Waste');
  const events = [ waste, paper, organic, glass ];

  it('selects separate events, including events on the same day', () => {
    expect(nextCollection(events, now, 'second', 'single')).toEqual([ glass ]);
    expect(nextCollection(events, now, 'third', 'single')).toEqual([ organic ]);
  });

  it('selects separate calendar dates when grouping by day', () => {
    expect(nextCollection(events, now, 'first', 'count')).toEqual([ paper, glass ]);
    expect(nextCollection(events, now, 'second', 'count')).toEqual([ organic ]);
    expect(nextCollection(events, now, 'third', 'all')).toEqual([ waste ]);
  });

  it('returns no events for a position beyond the available dates', () => {
    expect(nextCollection([ paper, glass ], now, 'second', 'all')).toEqual([]);
  });
});
