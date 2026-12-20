import type { DayColorRule } from '../cards/trash-card/trash-card-config';

const getDayColorStyle = (rules: DayColorRule[] | undefined, days: number) => {
  const rule = Array.isArray(rules) ?
    rules.find(entry =>
      Number.isInteger(entry.min_days) && Number.isInteger(entry.max_days) &&
    entry.min_days <= days && days <= entry.max_days) :
    undefined;

  const style: Record<string, string> = {};

  if (rule?.background) {
    style['--ha-card-background'] = rule.background;
  }
  if (rule?.text_color) {
    style['--primary-text-color'] = rule.text_color;
    style['--secondary-text-color'] = rule.text_color;
  }
  if (rule?.icon_color) {
    style['--trash-card-day-icon-color'] = rule.icon_color;
    style['--tile-color'] = rule.icon_color;
    style['--icon-color'] = rule.icon_color;
    style['--badge-color'] = rule.icon_color;
    style['--icon-primary-color'] = rule.icon_color;
  }

  return style;
};

export {
  getDayColorStyle
};
