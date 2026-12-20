import { getDateString } from './getDateString';

import type { CalendarItem } from './calendarItem';
import type { HomeAssistant } from './ha';

const hass = { language: 'en', locale: { language: 'en' }} as HomeAssistant;

describe('localized relative collection dates', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date(2_026, 11, 20, 12));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test.each([
    [ 'ru', 2, 'Через 2 дня' ],
    [ 'ru', 5, 'Через 5 дней' ],
    [ 'ru', 21, 'Через 21 день' ],
    [ 'uk', 2, 'Через 2 дні' ],
    [ 'uk', 5, 'Через 5 днів' ],
    [ 'lb', 2, 'An 2 Deeg' ],
    [ 'pt-PT', 2, 'Daqui a 2 dias' ]
  ])('formats %s, %i days', (language, days, expected) => {
    const start = new Date(2_026, 11, 20 + days);
    const item = { date: { start, end: start }, isWholeDayEvent: true } as CalendarItem;

    expect(getDateString(item, true, 'counter', undefined, hass, language)).toBe(expected);
  });
});
