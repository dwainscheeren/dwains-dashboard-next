import { mdiClose } from '@mdi/js';
import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import { formatClock } from '../utils/clock';
import { closeDialogThenNavigate } from '../utils/dialog-history';
import {
  forecastDay,
  nextDays,
  nextHours,
  rangeBar,
  subscribeForecast,
  supportsForecast,
  temperatureRange,
  type ForecastEntry,
  type ForecastType,
} from '../utils/forecast';
import { ddLocale, ddLocalize } from '../utils/localize';
import { SheetDragController, animateSheetIn, findDialogPanel, shouldAnimateSheet } from '../utils/sheet-drag-controller';
import { formatValueWithUnit } from '../utils/unit-format';
import { getWeatherIcon } from '../utils/weather';
import { EntityStatesController } from '../utils/entity-states-controller';
import { dialogSheetStyles } from './styles/dialog-sheet-styles';
import { fireEvent } from './utils/fire-event';

export interface WeatherDialogParams {
  entityId: string;
}

/** The weather now, the coming hours and the coming days. */
@customElement('dwains-dashboard-next-weather-dialog')
export class DwainsWeatherDialog extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @state() private _params?: WeatherDialogParams;
  @state() private _hourly?: ForecastEntry[];
  @state() private _daily?: ForecastEntry[];

  private _stops: Array<() => void> = [];
  private _run = 0;
  private _sheetAnimated = false;
  private _entityStates = new EntityStatesController(this);
  private _sheetDrag = new SheetDragController(this, {
    getPanel: () => findDialogPanel(this.renderRoot?.querySelector('ha-dialog')),
    onClose: () => this.closeDialog(),
  });

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  public showDialog(params: WeatherDialogParams): void {
    this._params = params;
    this._hourly = undefined;
    this._daily = undefined;
    this._sheetAnimated = false;
    void this._subscribe();
  }

  public closeDialog(): void {
    this._stop();
    this._params = undefined;
    this._sheetAnimated = false;
    fireEvent(this, 'dialog-closed', { dialog: this.localName });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._sheetDrag.attach();
    this._entityStates.attach();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._sheetDrag.detach();
    this._entityStates.detach();
    this._stop();
  }

  private _stop(): void {
    this._run += 1;
    this._stops.forEach(stop => stop());
    this._stops = [];
  }

  private async _subscribe(): Promise<void> {
    this._stop();
    const run = this._run;
    const entityId = this._params?.entityId;
    const weather = entityId ? this.hass?.states[entityId] : undefined;
    if (!entityId || !weather) return;
    const daily: ForecastType = supportsForecast(weather, 'daily') ? 'daily' : 'twice_daily';
    await Promise.all(([['hourly', 'hourly'], ['daily', daily]] as const).map(async ([target, type]) => {
      const store = (entries: ForecastEntry[]) => {
        if (run !== this._run) return;
        if (target === 'hourly') this._hourly = entries;
        else this._daily = entries;
      };
      if (!supportsForecast(weather, type)) {
        store([]);
        return;
      }
      try {
        const stop = await subscribeForecast(this.hass, entityId, type, store);
        if (run === this._run) this._stops.push(stop);
        else stop();
      } catch {
        store([]);
      }
    }));
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this._sheetAnimated || !this._params || !shouldAnimateSheet()) return;
    requestAnimationFrame(() => {
      if (animateSheetIn(findDialogPanel(this.renderRoot.querySelector('ha-dialog')))) this._sheetAnimated = true;
    });
  }

  private _time(date: Date): string {
    return formatClock(date, {
      language: ddLocale(this.hass),
      time_format: this.hass?.locale?.time_format,
      time_zone: this.hass?.locale?.time_zone,
    }, this.hass?.config?.time_zone).time;
  }

  private _degrees(value: number): string {
    return `${Math.round(value)}°`;
  }

  private _condition(weather: HassEntity): string {
    return this.hass.formatEntityState?.(weather) || weather.state;
  }

  private _conditionLabel(condition: string): string {
    const weather = this._params ? this.hass.states[this._params.entityId] : undefined;
    if (!weather || !condition) return condition;
    return this.hass.formatEntityState?.({ ...weather, state: condition } as HassEntity) || condition;
  }

  /** Facts of the weather entity that it reports, and the next sunrise or sunset. */
  private _facts(weather: HassEntity): Array<{ icon: string; label: string; value: string }> {
    const attributes = weather.attributes || {};
    const facts: Array<{ icon: string; label: string; value: string }> = [];
    const add = (icon: string, key: string, attribute: string, unit: string) => {
      const value = attributes[attribute];
      if (value === undefined || value === null || value === '' || !Number.isFinite(Number(value))) return;
      facts.push({ icon, label: this._t(key), value: formatValueWithUnit(Math.round(Number(value)), unit) });
    };
    add('mdi:thermometer', 'weather.feels_like', 'apparent_temperature', attributes.temperature_unit || '°');
    add('mdi:water-percent', 'weather.humidity', 'humidity', '%');
    add('mdi:weather-windy', 'weather.wind', 'wind_speed', attributes.wind_speed_unit || '');
    add('mdi:gauge', 'weather.pressure', 'pressure', attributes.pressure_unit || '');
    const uv = Number(attributes.uv_index);
    if (attributes.uv_index !== undefined && Number.isFinite(uv)) {
      facts.push({ icon: 'mdi:sun-wireless-outline', label: this._t('weather.uv_index'), value: String(Math.round(uv)) });
    }
    const sun = this.hass.states['sun.sun'];
    const rising = new Date(sun?.attributes?.next_rising);
    const setting = new Date(sun?.attributes?.next_setting);
    if (!Number.isNaN(rising.getTime()) && !Number.isNaN(setting.getTime())) {
      const sunset = setting < rising;
      facts.push({
        icon: sunset ? 'mdi:weather-sunset-down' : 'mdi:weather-sunset-up',
        label: this._t(sunset ? 'weather.sunset' : 'weather.sunrise'),
        value: this._time(sunset ? setting : rising),
      });
    }
    return facts;
  }

  private _openDetails = (): void => {
    const entityId = this._params?.entityId;
    if (!entityId) return;
    closeDialogThenNavigate(this.localName, () => this.closeDialog(), () => {
      fireEvent(document.querySelector('home-assistant') || this, 'hass-more-info', { entityId });
    });
  };

  protected override render() {
    const weather = this._params ? this.hass?.states[this._params.entityId] : undefined;
    if (!this._params || !weather) return nothing;
    const title = this._t('weather.title');
    const now = new Date();
    const hours = this._hourly ? nextHours(this._hourly, now, 24) : undefined;
    const days = this._daily ? nextDays(this._daily, now, 8) : undefined;
    const temperature = weather.attributes?.temperature;

    return html`
      <ha-dialog
        open
        width="medium"
        @closed=${this.closeDialog}
        @cancel=${() => this.closeDialog()}
        .heading=${title}
        .type=${''}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button
            slot="navigationIcon"
            .label=${this._t('common.close')}
            .path=${mdiClose}
            @click=${() => this.closeDialog()}
          ></ha-icon-button>
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon" aria-hidden="true"><ha-icon icon="mdi:weather-partly-cloudy"></ha-icon></span>
            <span class="dialog-title-text">${title}</span>
          </span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${this._openDetails}>
            <span>${this._t('action.more_info')}</span>
            <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </button>
        </ha-dialog-header>

        <div class="content">
          <section class="now">
            <ha-icon class="now-icon" icon=${getWeatherIcon(weather.state)}></ha-icon>
            <div class="now-temperature">
              ${Number.isFinite(Number(temperature)) && temperature !== null && temperature !== undefined
                ? this._degrees(Number(temperature)) : ''}
            </div>
            <div class="now-copy">
              <strong>${this._condition(weather)}</strong>
              <span>${weather.attributes?.friendly_name || ''}</span>
            </div>
          </section>
          <dl class="facts">
            ${this._facts(weather).map(fact => html`
              <div class="fact">
                <ha-icon icon=${fact.icon} aria-hidden="true"></ha-icon>
                <dt>${fact.label}</dt>
                <dd>${fact.value}</dd>
              </div>
            `)}
          </dl>
          ${this._renderHours(hours, now)}
          ${this._renderDays(days, now)}
          ${hours?.length === 0 && days?.length === 0
            ? html`<p class="empty">${this._t('weather.no_forecast')}</p>`
            : nothing}
        </div>
      </ha-dialog>
    `;
  }

  private _renderHours(hours: ForecastEntry[] | undefined, now: Date) {
    if (!hours) return html`<div class="skeleton hours-skeleton" aria-hidden="true"></div>`;
    if (!hours.length) return nothing;
    return html`
      <section>
        <h3>${this._t('weather.next_hours')}</h3>
        <div class="hours" tabindex="0" role="list" aria-label=${this._t('weather.next_hours')}>
          ${hours.map((hour, index) => html`
            <div class="hour" role="listitem">
              <span class="hour-time">${index === 0 && hour.datetime <= now ? this._t('weather.now') : this._time(hour.datetime)}</span>
              <ha-icon icon=${getWeatherIcon(hour.condition)} title=${this._conditionLabel(hour.condition)}></ha-icon>
              <strong>${this._degrees(hour.temperature)}</strong>
              <span class="rain">${hour.probability ? `${hour.probability}%` : ''}</span>
            </div>
          `)}
        </div>
      </section>
    `;
  }

  private _renderDays(days: ForecastEntry[] | undefined, now: Date) {
    if (!days) return html`<div class="skeleton days-skeleton" aria-hidden="true"></div>`;
    const range = temperatureRange(days);
    if (!days.length || !range) return nothing;
    const weekday = new Intl.DateTimeFormat(ddLocale(this.hass), { weekday: 'short' });
    return html`
      <section>
        <h3>${this._t('weather.next_days')}</h3>
        <div class="days" role="list">
          ${days.map((day, index) => {
            const bar = rangeBar(day, range);
            const date = forecastDay(day);
            const today = index === 0 && date.toDateString() === now.toDateString();
            return html`
              <div class="day" role="listitem">
                <span class="day-name">${today ? this._t('agenda.today') : weekday.format(date)}</span>
                <ha-icon icon=${getWeatherIcon(day.condition)} title=${this._conditionLabel(day.condition)}></ha-icon>
                <span class="rain">${day.probability ? `${day.probability}%` : ''}</span>
                <span class="low">${day.low !== undefined ? this._degrees(day.low) : ''}</span>
                <span class="bar" aria-hidden="true">
                  <span style=${
                    `inset-inline-start:${bar.start}%;width:${bar.width}%;` +
                    // Every bar shows its own part of the colours of the whole week.
                    `background-size:${(10000 / bar.width).toFixed(0)}% 100%;` +
                    `background-position:${bar.width >= 100 ? 0 : (bar.start / (100 - bar.width)) * 100}% 0`
                  }></span>
                </span>
                <strong>${this._degrees(day.temperature)}</strong>
              </div>
            `;
          })}
        </div>
      </section>
    `;
  }

  static override styles = [dialogSheetStyles, css`
    :host {
      --dialog-accent: #2d7eea;
      --ha-dialog-width-md: 640px;
    }

    .now {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 2px 4px 14px;
    }

    .now-icon {
      --mdc-icon-size: 52px;
      color: var(--primary-color);
    }

    .now-temperature {
      color: var(--primary-text-color);
      font-size: 54px;
      font-weight: 300;
      line-height: 1;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }

    .now-copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .now-copy strong {
      font-size: 17px;
      font-weight: 600;
    }

    .now-copy span {
      overflow: hidden;
      color: var(--secondary-text-color);
      font-size: 14px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .facts {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
      gap: 8px;
      margin: 0 0 18px;
    }

    .fact {
      display: grid;
      grid-template-columns: 26px 1fr;
      align-items: center;
      padding: 10px 12px;
      border-radius: 12px;
      background: var(--card-background-color);
    }

    .fact ha-icon {
      --mdc-icon-size: 19px;
      grid-row: span 2;
      color: var(--secondary-text-color);
    }

    .fact dt {
      color: var(--secondary-text-color);
      font-size: 12px;
    }

    .fact dd {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    h3 {
      margin: 0 0 8px;
      padding: 0 4px;
      color: var(--secondary-text-color);
      font-size: 14px;
      font-weight: 600;
    }

    section + section {
      margin-top: 18px;
    }

    .hours {
      display: flex;
      overflow-x: auto;
      padding: 12px 6px;
      border-radius: 14px;
      background: var(--card-background-color);
      scrollbar-width: thin;
    }

    .hours:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .hour {
      display: flex;
      flex: 0 0 60px;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      font-variant-numeric: tabular-nums;
    }

    .hour ha-icon,
    .day ha-icon {
      --mdc-icon-size: 23px;
      color: var(--primary-text-color);
      opacity: 0.8;
    }

    .hour strong {
      font-size: 16px;
      font-weight: 600;
    }

    .hour-time {
      color: var(--secondary-text-color);
      font-size: 12px;
      white-space: nowrap;
    }

    .rain {
      min-height: 15px;
      color: #2878d8;
      font-size: 12px;
      font-weight: 600;
    }

    .days {
      padding: 4px 14px;
      border-radius: 14px;
      background: var(--card-background-color);
    }

    .day {
      display: grid;
      grid-template-columns: minmax(62px, auto) 26px 42px 36px 1fr 36px;
      align-items: center;
      gap: 8px;
      min-height: 46px;
      font-size: 15px;
      font-variant-numeric: tabular-nums;
    }

    .day + .day {
      border-top: 1px solid var(--divider-color);
    }

    .day-name {
      font-weight: 500;
      text-transform: capitalize;
    }

    .day .low {
      color: var(--secondary-text-color);
      text-align: end;
    }

    .day strong {
      font-weight: 600;
      text-align: end;
    }

    .bar {
      position: relative;
      height: 6px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
    }

    .bar span {
      position: absolute;
      top: 0;
      bottom: 0;
      border-radius: 999px;
      background-image: linear-gradient(90deg, #4f9df0, #59bfa6 38%, #efb53c 72%, #e9763d);
      background-repeat: no-repeat;
    }

    .skeleton {
      margin-bottom: 18px;
      border-radius: 14px;
      background: var(--card-background-color);
      opacity: 0.6;
    }

    .hours-skeleton {
      height: 122px;
    }

    .days-skeleton {
      height: 300px;
    }

    .empty {
      margin: 0;
      padding: 18px 4px;
      color: var(--secondary-text-color);
    }

    @media (max-width: 420px) {
      .day {
        grid-template-columns: minmax(54px, auto) 24px 38px 32px 1fr 32px;
        gap: 6px;
      }
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-weather-dialog': DwainsWeatherDialog;
  }
}
