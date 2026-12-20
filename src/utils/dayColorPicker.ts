import Color from 'color';

import type { DayColorRule } from '../cards/trash-card/trash-card-config';

type ColorField = 'background' | 'text_color' | 'icon_color';

// Native color inputs require opaque six-digit HEX. Keep the original CSS
// string in config, including theme variables and alpha, until explicitly edited.
const getPickerColor = (value?: string): string => {
  if (value) {
    try {
      return new Color(value).hex().toLowerCase();
    } catch {
      // CSS variables and other browser-only colors are retained verbatim.
    }
  }

  return '#808080';
};

const withRuleColor = (rule: DayColorRule, field: ColorField, value: string): DayColorRule => {
  const updated = { ...rule };
  const color = value.trim();

  if (color) {
    updated[field] = color;
  } else {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- omit the optional color override when cleared
    delete updated[field];
  }

  return updated;
};

export { getPickerColor, withRuleColor };
