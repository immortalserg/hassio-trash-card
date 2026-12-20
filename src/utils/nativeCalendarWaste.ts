import { getWastePresentation } from './badgeWasteTypes';

interface NativeCalendarConfig {
  enabled: boolean;
  entities: string[];
  mode: 'background' | 'icon';
  language: string;
}

interface NativeEvent {
  title: string;
  extendedProps?: { calendar?: string };
}

const parseNativeCalendarConfig = (params: URLSearchParams): NativeCalendarConfig => ({
  enabled: params.get('enabled') !== 'false',
  entities: (params.get('entities') ?? 'calendar.waste_collection_schedule_luxembourg').split(',').map(value => value.trim()).filter(value => value.startsWith('calendar.')),
  mode: params.get('mode') === 'icon' ? 'icon' : 'background',
  language: params.get('language') ?? 'auto'
});

const getNativeCalendarWaste = (event: NativeEvent, config: NativeCalendarConfig, locale: string) => {
  if (!config.enabled || !config.entities.includes(event.extendedProps?.calendar ?? '')) {
    return;
  }

  return getWastePresentation(event.title, config.language === 'auto' ? locale : config.language);
};

export { parseNativeCalendarConfig, getNativeCalendarWaste };
export type { NativeCalendarConfig, NativeEvent };
