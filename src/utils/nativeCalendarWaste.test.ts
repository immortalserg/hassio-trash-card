import { getNativeCalendarWaste, parseNativeCalendarConfig } from './nativeCalendarWaste';

describe('native calendar', () => {
  const config = parseNativeCalendarConfig(new URLSearchParams());
  const event = { title: 'Papier/Carton', extendedProps: { calendar: 'calendar.waste_collection_schedule_luxembourg' } };

  test('localizes a Luxembourg waste event', () => {
    expect(getNativeCalendarWaste(event, config, 'ru')).toEqual({ icon: 'mdi:newspaper', color: 'blue', label: 'Бумага и картон' });
  });

  test('leaves other calendars and unknown events unchanged', () => {
    expect(getNativeCalendarWaste({ ...event, extendedProps: { calendar: 'calendar.personal' } }, config, 'ru')).toBeUndefined();
    expect(getNativeCalendarWaste({ ...event, title: 'Appointment' }, config, 'ru')).toBeUndefined();
  });

  test('honors language, opt-out and calendar selection', () => {
    const custom = parseNativeCalendarConfig(new URLSearchParams('entities=calendar.custom&language=de&mode=icon'));

    expect(custom.mode).toBe('icon');
    expect(getNativeCalendarWaste({ ...event, extendedProps: { calendar: 'calendar.custom' } }, custom, 'ru')?.label).toBe('Papier und Pappe');
    expect(getNativeCalendarWaste(event, { ...config, enabled: false }, 'ru')).toBeUndefined();
  });
});
