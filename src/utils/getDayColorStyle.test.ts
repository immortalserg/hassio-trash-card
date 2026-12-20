/* eslint-disable @typescript-eslint/naming-convention */
import { getDayColorStyle } from './getDayColorStyle';

const rules = [
  { min_days: 0, max_days: 1, background: '#b71c1c', text_color: '#ffffff' },
  { min_days: 2, max_days: 2, background: '#fdd835', text_color: '#212121' }
];

describe('getDayColorStyle', () => {
  test.each([ 0, 1 ])('highlights collection in %i days', days => {
    expect(getDayColorStyle(rules, days)).toEqual({
      '--ha-card-background': '#b71c1c',
      '--primary-text-color': '#ffffff',
      '--secondary-text-color': '#ffffff'
    });
  });
  test('highlights exactly two days', () => {
    expect(getDayColorStyle(rules, 2)['--ha-card-background']).toBe('#fdd835');
  });
  test.each([ -1, 3, 6 ])('preserves styling for unmatched offset %i', days => {
    expect(getDayColorStyle(rules, days)).toEqual({});
  });
  test('first matching rule wins', () => {
    expect(getDayColorStyle([ ...rules, { min_days: 0, max_days: 2, background: 'blue' }], 2)['--ha-card-background']).toBe('#fdd835');
  });
  test('supports optional icon color and unconfigured cards', () => {
    expect(getDayColorStyle(undefined, 0)).toEqual({});
    expect(getDayColorStyle([{ min_days: 0, max_days: 0, icon_color: 'red' }], 0)['--icon-color']).toBe('red');
  });
});
