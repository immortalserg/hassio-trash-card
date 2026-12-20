import { css, html, LitElement, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { repository } from '../../package.json';
import { TRASH_CARD_BADGE_NAME, TRASH_CARD_EDITOR_NAME } from '../cards/trash-card/const';
import { getCalendarData } from '../utils/getCalendarData';
import { getDayFromDate } from '../utils/getDayFromDate';
import { isTodayAfter } from '../utils/isTodayAfter';
import { getTimeZoneOffset } from '../utils/getTimeZoneOffset';
import { Debugger } from '../utils/debugger';
import { nextCollection } from '../utils/nextCollection';
import { getColoredStyle } from '../utils/getColoredStyle';
import { getDayColorStyle } from '../utils/getDayColorStyle';
import { getDateString } from '../utils/getDateString';
import { daysTill } from '../utils/daysTill';
import { getPicture } from '../utils/getPicture';
import { hasEntities } from '../utils/hasEntities';
import setupCustomlocalize from '../localize';

import type { PropertyValues } from 'lit';
import type { HomeAssistant } from '../utils/ha';
import type { CalendarItem } from '../utils/calendarItem';
import type { TrashCardConfig } from '../cards/trash-card/trash-card-config';

const badgeWindow = window as Window & { customBadges?: unknown[] };

badgeWindow.customBadges ??= [];
badgeWindow.customBadges.push({
  type: TRASH_CARD_BADGE_NAME,
  name: 'TrashCard Plus — Next collection',
  description: 'Shows the next collection and the number of additional events on the same day.',
  preview: true,
  // eslint-disable-next-line @typescript-eslint/naming-convention -- Home Assistant registration API
  documentationURL: `${repository.url}/blob/main/README.md#dashboard-badge`
});

const fallbackPattern = { type: 'others', icon: 'mdi:trash-can-outline', color: 'grey' } as const;

@customElement(TRASH_CARD_BADGE_NAME)
export class TrashCardBadge extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private config?: TrashCardConfig;

  @state() private collections?: CalendarItem[];

  private timer?: number;

  private refreshAt = 0;

  private dateKey = '';

  private request = 0;

  public static async getConfigElement () {
    await import('../cards/trash-card/trash-card-editor');

    return document.createElement(TRASH_CARD_EDITOR_NAME);
  }

  public static getStubConfig (hass?: HomeAssistant): Partial<TrashCardConfig> {
    const calendar = Object.keys(hass?.states ?? {}).find(entity => entity.startsWith('calendar.'));

    return {
      entities: calendar ? [ calendar ] : [],
      next_days: 90,
      day_style: 'counter',
      color_mode: 'icon',
      hide_time_range: true,
      with_label: true,
      pattern: [ fallbackPattern ]
    };
  }

  public setConfig (config: TrashCardConfig): void {
    this.request += 1;
    this.refreshAt = 0;
    this.collections = undefined;
    this.config = {
      next_days: 90,
      day_style: 'counter',
      color_mode: 'icon',
      hide_time_range: true,
      with_label: true,
      ...config,
      layout: config.layout ?? 'default',
      pattern: config.pattern?.some(pattern => pattern.type === 'others') ?
        config.pattern :
        [ ...config.pattern ?? [], fallbackPattern ],
      event_grouping: false
    };
  }

  public connectedCallback (): void {
    super.connectedCallback();
    this.refreshAt = 0;
    this.timer = window.setInterval(() => this.refresh(), 60_000);
    this.refresh();
  }

  public disconnectedCallback (): void {
    window.clearInterval(this.timer);
    this.request += 1;
    super.disconnectedCallback();
  }

  protected updated (changes: PropertyValues): void {
    super.updated(changes);
    if (changes.has('hass') || changes.has('config')) {
      this.refresh();
    }
  }

  private nextRequestId (): number {
    this.request += 1;

    return this.request;
  }

  private isCurrentRequest (id: number): boolean {
    return id === this.request;
  }

  private refresh (): void {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const { hass, config, isConnected, refreshAt, dateKey } = this;

    if (!isConnected || !hass || !config || !hasEntities(config.entities)) {
      return;
    }
    const now = new Date();
    const dropAfter = isTodayAfter(now, config.drop_todayevents_from ?? '10:00:00');
    const key = `${getDayFromDate(now)}:${dropAfter}`;

    if (Date.now() < refreshAt && key === dateKey) {
      return;
    }
    this.dateKey = key;
    this.refreshAt = Date.now() + (Math.max(5, config.refresh_rate ?? 60) * 60_000);

    const end = new Date(now);

    end.setDate(now.getDate() + (config.next_days ?? 90) + 1);
    const requestId = this.nextRequestId();

    getCalendarData(hass, config.entities, {
      start: getDayFromDate(now),
      end: getDayFromDate(end),
      dropAfter
    }, new Debugger(), config, getTimeZoneOffset()).
      then(items => {
        if (this.isCurrentRequest(requestId)) {
          this.collections = nextCollection(items, now);
        }
      }).
      catch(() => {
        if (this.isCurrentRequest(requestId)) {
          this.refreshAt = Date.now() + 60_000;
        }
      });
  }

  protected render () {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const { hass, config, collections } = this;

    if (!hass || !config) {
      return nothing;
    }

    const item = collections?.[0];

    if (!item) {
      const localize = setupCustomlocalize(hass, config.language);

      return html`<ha-badge title=${hasEntities(config.entities) ? 'TrashCard Plus' : localize('card.not_found.description')}>
        <ha-icon slot="icon" icon="mdi:trash-can-outline"></ha-icon>—
      </ha-badge>`;
    }

    const remaining = collections.length - 1;
    const date = getDateString(item, config.hide_time_range, config.day_style, config.day_style_format, hass, config.language);
    const style = {
      ...getColoredStyle(config.color_mode, item, this, hass.themes.darkMode),
      ...getDayColorStyle(config.day_color_rules, daysTill(new Date(), item.date.start))
    };
    const picture = getPicture(item.picture, hass);
    const tooltip = collections.map(collection => collection.label).join('\n');

    return html`
      <ha-badge .label=${config.with_label ? item.label : undefined}
        style=${styleMap(style)} title=${tooltip}>
        ${picture ?
    html`<img slot="icon" src=${picture} alt="">` :
    html`<ha-icon slot="icon" .icon=${item.icon ?? 'mdi:trash-can-outline'}></ha-icon>`}
        ${date}${remaining > 0 ? html` <span class="additional">+${remaining}</span>` : nothing}
      </ha-badge>`;
  }

  public static readonly styles = css`
      :host { display: inline-flex; align-items: center; }
      .additional { font-weight: 700; white-space: nowrap; }
      img { object-fit: contain; }
    `;
}
