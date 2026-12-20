import setupCustomlocalize, { getCardLocale } from './localize';

import type { HomeAssistant } from './utils/ha';

const hass = {
  language: 'en',
  locale: { language: 'en' }
} as HomeAssistant;

describe('TrashCard localization', () => {
  test.each([
    [ 'fr-LU', 'Aujourd\'hui' ],
    [ 'de-LU', 'Heute' ],
    [ 'ru-RU', 'Сегодня' ],
    [ 'uk-UA', 'Сьогодні' ],
    [ 'lb-LU', 'Haut' ],
    [ 'es-ES', 'Hoy' ],
    [ 'pt-PT', 'Hoje' ],
    [ 'pt_BR', 'hoje' ],
    [ 'it-IT', 'Oggi' ]
  ])('supports %s', (locale, today) => {
    expect(setupCustomlocalize(hass, locale)('card.trash.today')).toBe(today);
  });

  test('uses the HA language by default', () => {
    expect(setupCustomlocalize(hass)('card.trash.today')).toBe('today');
  });

  test('handles invalid and unsupported locales', () => {
    expect(getCardLocale(hass, '???')).toBe('en');
    expect(setupCustomlocalize(hass, 'ja')('card.trash.today')).toBe('today');
  });
});
