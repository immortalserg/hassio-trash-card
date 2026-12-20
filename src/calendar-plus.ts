/* eslint-disable no-underscore-dangle, @typescript-eslint/naming-convention -- HA internal calendar and internationalization properties differ by version. */
// Optional standalone module for the built-in HA calendar panel.
// Uses FullCalendar's content hook; never edits events or calls the backend.
import { getNativeCalendarWaste, parseNativeCalendarConfig } from './utils/nativeCalendarWaste';

import type { NativeEvent } from './utils/nativeCalendarWaste';

interface EventContentInfo {
  event: NativeEvent;
  timeText?: string;
  timeClass?: string;
  titleClass?: string;
}

interface FullCalendarApi {
  getOption?: (name: string) => unknown;
  setOption?: (name: string, value: unknown) => void;
}

interface NativeCalendarElement extends HTMLElement {
  calendar?: FullCalendarApi;
  _calendar?: FullCalendarApi;
  _i18n?: { language?: string; locale?: { language?: string }};
  hass?: { language?: string; locale?: { language?: string }};
}

interface CalendarPanel extends HTMLElement {
  hass?: { language?: string; locale?: { language?: string }};
}

const config = parseNativeCalendarConfig(new URL(import.meta.url).searchParams);
const colors: Record<string, string> = {
  grey: '#616161',
  blue: '#1565c0',
  'light-blue': '#0277bd',
  brown: '#795548',
  green: '#2e7d32',
  orange: '#b45309',
  'light-green': '#558b2f'
};

const findPanel = (root: Document | ShadowRoot | Element): CalendarPanel | undefined => {
  const panel = root.querySelector('ha-panel-calendar');

  if (panel) {
    return panel as CalendarPanel;
  }
  for (const element of root.querySelectorAll('*')) {
    if (element.shadowRoot) {
      const match = findPanel(element.shadowRoot);

      if (match) {
        return match;
      }
    }
  }

  return undefined;
};

const installed = new WeakMap<NativeCalendarElement, { locale: string; original: unknown; hook: unknown }>();

const install = (panel: CalendarPanel) => {
  const element = panel.shadowRoot?.querySelector('ha-full-calendar') as NativeCalendarElement | null;
  const api = element?.calendar ?? element?._calendar;

  if (!element?.shadowRoot || !api?.getOption || !api.setOption) {
    return;
  }
  const locale = element._i18n?.language ?? element._i18n?.locale?.language ?? panel.hass?.locale?.language ?? element.hass?.locale?.language ?? panel.hass?.language ?? element.hass?.language ?? document.documentElement.lang;
  const previous = installed.get(element);
  const current = api.getOption('eventContent');

  if (previous?.locale === locale && current === previous.hook) {
    return;
  }
  const original = previous && current === previous.hook ? previous.original : current;

  if (!element.shadowRoot.querySelector('#trashcard-plus-native-style')) {
    const style = document.createElement('style');

    style.id = 'trashcard-plus-native-style';
    const colorStyles = Object.entries(colors).map(([ name, color ]) => {
      const marker = `.trashcard-plus-native[data-waste-color="${name}"]`;

      return config.mode === 'background' ?
        `.ha-fc-row-event:has(${marker}), .fc-daygrid-block-event:has(${marker}), .fc-timegrid-event:has(${marker}), .ha-fc-list-event:has(${marker}), .fc-list-event:has(${marker}) { --fc-event-color: ${color} !important; --fc-event-contrast-color: white !important; background-color: ${color} !important; border-color: ${color} !important; color: white !important; } .ha-fc-dot-event:has(${marker}), .fc-daygrid-dot-event:has(${marker}) { --fc-event-color: ${color} !important; } .fc-list-event:has(${marker}) td, .fc-event:has(${marker}) .fc-event-main { color: white !important; } .fc-daygrid-dot-event:has(${marker}) .fc-daygrid-event-dot, .fc-list-event:has(${marker}) .fc-list-event-dot { border-color: ${color} !important; }` :
        '';
    }).join('\n');

    style.textContent = `${colorStyles}\n.trashcard-plus-native { display: inline-flex; align-items: center; gap: 4px; min-width: 0; max-width: 100%; vertical-align: middle; } .trashcard-plus-native ha-icon { --mdc-icon-size: 15px; flex: none; } .trashcard-plus-native-label { text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }`;
    element.shadowRoot.append(style);
  }
  const hook = (info: EventContentInfo, createElement: unknown) => {
    const presentation = getNativeCalendarWaste(info.event, config, locale || 'en');

    if (!presentation) {
      return typeof original === 'function' ? original(info, createElement) : original ?? true;
    }
    const container = document.createElement('span');

    container.className = 'trashcard-plus-native';
    container.dataset.wasteColor = presentation.color;
    const icon = document.createElement('ha-icon');

    icon.setAttribute('icon', presentation.icon);
    icon.setAttribute('aria-hidden', 'true');
    icon.style.color = config.mode === 'icon' ? colors[presentation.color] ?? 'currentColor' : 'currentColor';
    const label = document.createElement('span');

    label.className = 'trashcard-plus-native-label';
    label.textContent = presentation.label;
    container.title = presentation.label;
    container.append(icon, label);
    const domNodes: HTMLElement[] = [];

    if (info.timeText) {
      const time = document.createElement('span');

      time.className = info.timeClass ?? 'fc-event-time';
      time.textContent = info.timeText;
      domNodes.push(time);
    }
    domNodes.push(container);

    return { domNodes };
  };

  api.setOption('eventContent', hook);
  installed.set(element, { locale, original, hook });
};

// The calendar is mounted lazily and replaced during SPA navigation. Only scan
// on the calendar route; no observer or timer work on dashboard pages.
if (config.enabled && config.entities.length > 0) {
  const refresh = () => {
    if (/^\/calendar(?:\/|$)/u.test(location.pathname)) {
      const panel = findPanel(document);

      if (panel) {
        install(panel);
      }
    }
  };

  refresh();
  window.setInterval(refresh, 750);
}
