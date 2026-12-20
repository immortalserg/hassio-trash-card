import { getPickerColor, withRuleColor } from './dayColorPicker';

describe('day color picker', () => {
  it('converts existing HEX, named and RGB colors for the picker', () => {
    expect(getPickerColor('#abc')).toBe('#aabbcc');
    expect(getPickerColor('red')).toBe('#ff0000');
    expect(getPickerColor('rgba(10, 20, 30, .5)')).toBe('#0a141e');
  });

  it('uses a neutral swatch for unset and theme-based colors', () => {
    expect(getPickerColor()).toBe('#808080');
    expect(getPickerColor('var(--primary-color)')).toBe('#808080');
  });

  it('updates just the selected color without mutating the old rule', () => {
    const rule = { min_days: 0, max_days: 1, background: 'var(--primary-color)', text_color: 'white' };

    expect(withRuleColor(rule, 'text_color', '#123456')).toEqual({ ...rule, text_color: '#123456' });
    expect(withRuleColor(rule, 'text_color', '')).toEqual({ min_days: 0, max_days: 1, background: 'var(--primary-color)' });
    expect(rule.text_color).toBe('white');
  });
});
