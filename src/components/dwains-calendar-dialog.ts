import { mdiChevronLeft, mdiChevronRight, mdiClose } from '@mdi/js';
import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HomeAssistant } from '../types/home-assistant';
import {
  addDays,
  calendarColor,
  eventsOnDay,
  fetchEvents,
  firstWeekday,
  monthGrid,
  sameDay,
  startOfDay,
  type AgendaEvent,
} from '../utils/agenda';
import { formatClock } from '../utils/clock';
import { closeDialogThenNavigate } from '../utils/dialog-history';
import { ddLocale, ddLocalize, ddLocalizePlural } from '../utils/localize';
import { navigateHomeAssistant } from '../utils/navigation';
import { SheetDragController, animateSheetIn, findDialogPanel, shouldAnimateSheet } from '../utils/sheet-drag-controller';
import { dialogSheetStyles } from './styles/dialog-sheet-styles';
import { fireEvent } from './utils/fire-event';

export interface CalendarDialogParams {
  calendars: string[];
  /** Day to open on; today when left out. */
  day?: Date;
}

/** Events shown in a day of the month; the others are counted. */
const MAX_DAY_EVENTS = 3;

/** A month of the chosen calendars with the events of the selected day next to it. */
@customElement('dwains-dashboard-next-calendar-dialog')
export class DwainsCalendarDialog extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @state() private _params?: CalendarDialogParams;
  @state() private _month = startOfDay(new Date());
  @state() private _day = startOfDay(new Date());
  @state() private _events: AgendaEvent[] = [];
  @state() private _loading = false;

  private _run = 0;
  private _sheetAnimated = false;
  private _sheetDrag = new SheetDragController(this, {
    getPanel: () => findDialogPanel(this.renderRoot?.querySelector('ha-dialog')),
    onClose: () => this.closeDialog(),
  });

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  public showDialog(params: CalendarDialogParams): void {
    this._params = params;
    this._day = startOfDay(params.day || new Date());
    this._month = new Date(this._day.getFullYear(), this._day.getMonth(), 1);
    this._events = [];
    this._sheetAnimated = false;
    void this._load();
  }

  public closeDialog(): void {
    this._run += 1;
    this._params = undefined;
    this._sheetAnimated = false;
    fireEvent(this, 'dialog-closed', { dialog: this.localName });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._sheetDrag.attach();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._sheetDrag.detach();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this._sheetAnimated || !this._params || !shouldAnimateSheet()) return;
    requestAnimationFrame(() => {
      if (animateSheetIn(findDialogPanel(this.renderRoot.querySelector('ha-dialog')))) this._sheetAnimated = true;
    });
  }

  private _weeks(): Date[][] {
    return monthGrid(this._month.getFullYear(), this._month.getMonth(), firstWeekday(this.hass));
  }

  private async _load(): Promise<void> {
    const params = this._params;
    if (!params) return;
    const run = ++this._run;
    this._loading = true;
    const weeks = this._weeks();
    const from = weeks[0]![0]!;
    const to = addDays(weeks[weeks.length - 1]![6]!, 1);
    const events = await fetchEvents(this.hass, params.calendars, from, to);
    // Another month was opened in the meantime.
    if (run !== this._run) return;
    this._events = events;
    this._loading = false;
  }

  private _shiftMonth(months: number): void {
    this._month = new Date(this._month.getFullYear(), this._month.getMonth() + months, 1);
    const today = startOfDay(new Date());
    this._day = today.getFullYear() === this._month.getFullYear() && today.getMonth() === this._month.getMonth()
      ? today
      : this._month;
    void this._load();
  }

  private _goToday = (): void => {
    const today = startOfDay(new Date());
    this._day = today;
    const month = new Date(today.getFullYear(), today.getMonth(), 1);
    if (month.getTime() === this._month.getTime()) return;
    this._month = month;
    void this._load();
  };

  private _selectDay(day: Date): void {
    this._day = day;
    if (day.getMonth() === this._month.getMonth()) return;
    this._month = new Date(day.getFullYear(), day.getMonth(), 1);
    void this._load();
  }

  private _handleGridKey = (event: KeyboardEvent): void => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (!step) return;
    event.preventDefault();
    this._selectDay(addDays(this._day, step));
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.day.selected')?.focus());
  };

  private _time(date: Date): string {
    return formatClock(date, {
      language: ddLocale(this.hass),
      time_format: this.hass?.locale?.time_format,
      time_zone: this.hass?.locale?.time_zone,
    }, this.hass?.config?.time_zone).time;
  }

  private _calendarName(id: string): string {
    return this.hass.states[id]?.attributes?.friendly_name || id;
  }

  private _openCalendarPanel = (): void => {
    closeDialogThenNavigate(this.localName, () => this.closeDialog(), () => navigateHomeAssistant('/calendar'));
  };

  protected override render() {
    if (!this._params) return nothing;
    const locale = ddLocale(this.hass);
    const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(this._month);
    const weeks = this._weeks();
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const fullDay = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const today = new Date();

    return html`
      <ha-dialog
        open
        width="large"
        @closed=${this.closeDialog}
        @cancel=${() => this.closeDialog()}
        .heading=${this._t('agenda.calendar')}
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
            <span class="dialog-title-icon" aria-hidden="true"><ha-icon icon="mdi:calendar-month-outline"></ha-icon></span>
            <span class="dialog-title-text">${this._t('agenda.calendar')}</span>
          </span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${this._openCalendarPanel}>
            <span class="label-long">${this._t('agenda.open_calendar')}</span>
            <span class="label-short">${this._t('agenda.calendar')}</span>
            <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </button>
        </ha-dialog-header>

        <div class="content">
          <div class="toolbar">
            <h3 aria-live="polite">${month}</h3>
            <button class="today-button" type="button" @click=${this._goToday}>${this._t('agenda.today')}</button>
            <ha-icon-button .label=${this._t('agenda.previous_month')} .path=${mdiChevronLeft} @click=${() => this._shiftMonth(-1)}></ha-icon-button>
            <ha-icon-button .label=${this._t('agenda.next_month')} .path=${mdiChevronRight} @click=${() => this._shiftMonth(1)}></ha-icon-button>
          </div>
          <div class="layout">
            <div class="month ${this._loading ? 'loading' : ''}" role="grid" aria-label=${month} @keydown=${this._handleGridKey}>
              <div class="weekdays" role="row">
                ${weeks[0]!.map(day => html`<span role="columnheader">${weekday.format(day)}</span>`)}
              </div>
              ${weeks.map(week => html`
                <div class="week" role="row">
                  ${week.map(day => {
                    const events = eventsOnDay(this._events, day);
                    const selected = sameDay(day, this._day);
                    return html`
                      <button
                        class="day ${selected ? 'selected' : ''} ${sameDay(day, today) ? 'today' : ''} ${day.getMonth() === this._month.getMonth() ? '' : 'outside'}"
                        type="button"
                        role="gridcell"
                        tabindex=${selected ? '0' : '-1'}
                        aria-selected=${selected ? 'true' : 'false'}
                        aria-label=${`${fullDay.format(day)}, ${ddLocalizePlural(this.hass, 'agenda.event', events.length)}`}
                        @click=${() => this._selectDay(day)}
                      >
                        <span class="day-number">${day.getDate()}</span>
                        <span class="day-events">
                          ${events.slice(0, MAX_DAY_EVENTS).map(event => html`
                            <span class="chip" style=${`--dd-event:${calendarColor(event.calendar, this._params!.calendars)}`}>${event.title}</span>
                          `)}
                          ${events.length > MAX_DAY_EVENTS
                            ? html`<span class="more">+${events.length - MAX_DAY_EVENTS}</span>` : nothing}
                        </span>
                      </button>
                    `;
                  })}
                </div>
              `)}
            </div>
            <aside class="agenda" aria-live="polite">
              <h4>${sameDay(this._day, today) ? this._t('agenda.today') : fullDay.format(this._day)}</h4>
              ${this._renderDay()}
            </aside>
          </div>
        </div>
      </ha-dialog>
    `;
  }

  private _renderDay() {
    const events = eventsOnDay(this._events, this._day);
    if (!events.length) {
      return html`<p class="empty">${this._loading ? this._t('common.loading') : this._t('agenda.no_events')}</p>`;
    }
    return events.map(event => html`
      <article class="event" style=${`--dd-event:${calendarColor(event.calendar, this._params!.calendars)}`}>
        <strong>${event.title || this._t('agenda.untitled')}</strong>
        <span class="event-time">
          ${event.allDay ? this._t('agenda.all_day') : `${this._time(event.start)} - ${this._time(event.end)}`}
        </span>
        ${event.location ? html`<span class="event-line"><ha-icon icon="mdi:map-marker-outline"></ha-icon>${event.location}</span>` : nothing}
        ${event.description ? html`<span class="event-text">${event.description}</span>` : nothing}
        ${this._params!.calendars.length > 1 ? html`<span class="event-calendar">${this._calendarName(event.calendar)}</span>` : nothing}
      </article>
    `);
  }

  static override styles = [dialogSheetStyles, css`
    :host {
      --dialog-accent: #3f7de0;
    }

    .toolbar {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 0 0 10px 4px;
    }

    .toolbar h3 {
      flex: 1 1 auto;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }

    .toolbar h3::first-letter {
      text-transform: uppercase;
    }

    .today-button {
      min-height: 40px;
      padding: 0 16px;
      border: 1px solid var(--divider-color);
      border-radius: 999px;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 320px;
      gap: 16px;
      align-items: start;
    }

    .month {
      overflow: hidden;
      border-radius: 14px;
      background: var(--card-background-color);
      transition: opacity 0.2s ease;
    }

    .month.loading {
      opacity: 0.65;
    }

    .weekdays,
    .week {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }

    .weekdays span {
      padding: 10px 8px;
      color: var(--secondary-text-color);
      font-size: 12px;
      font-weight: 600;
      text-align: center;
    }

    .day {
      min-width: 0;
      min-height: 98px;
      padding: 6px;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 4px;
      border: 0;
      border-top: 1px solid var(--divider-color);
      border-inline-start: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }

    .week .day:first-child {
      border-inline-start: 0;
    }

    .day.outside .day-number,
    .day.outside .chip {
      opacity: 0.45;
    }

    .day.selected {
      background: color-mix(in srgb, var(--primary-color) 10%, transparent);
    }

    .day:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }

    .day-number {
      align-self: flex-start;
      min-width: 26px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
    }

    .day.today .day-number {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }

    .day-events {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .chip {
      overflow: hidden;
      padding: 2px 6px;
      border-radius: 6px;
      background: color-mix(in srgb, var(--dd-event) 18%, transparent);
      font-size: 11px;
      line-height: 1.35;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .more {
      padding-inline-start: 6px;
      color: var(--secondary-text-color);
      font-size: 11px;
    }

    .agenda {
      padding: 14px;
      border-radius: 14px;
      background: var(--card-background-color);
    }

    .agenda h4 {
      margin: 0 0 10px;
      font-size: 16px;
      font-weight: 600;
    }

    .agenda h4::first-letter {
      text-transform: uppercase;
    }

    .event {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 10px 12px 10px 18px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--dd-event) 10%, transparent);
    }

    .event + .event {
      margin-top: 8px;
    }

    .event::before {
      content: '';
      position: absolute;
      inset: 10px auto 10px 8px;
      width: 3px;
      border-radius: 999px;
      background: var(--dd-event);
    }

    .event strong {
      font-size: 14px;
      font-weight: 600;
      overflow-wrap: anywhere;
    }

    .event-time,
    .event-line,
    .event-text,
    .event-calendar {
      color: var(--secondary-text-color);
      font-size: 13px;
      line-height: 1.4;
    }

    .event-line {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .event-line ha-icon {
      --mdc-icon-size: 15px;
    }

    .event-text {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 4;
      white-space: pre-line;
      overflow-wrap: anywhere;
    }

    .empty {
      margin: 0;
      color: var(--secondary-text-color);
      font-size: 14px;
    }

    @media (max-width: 860px) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 600px) {
      .day {
        min-height: 50px;
        padding: 4px 2px;
        align-items: center;
      }

      .day-number {
        align-self: center;
      }

      .day-events {
        flex-direction: row;
        justify-content: center;
        gap: 3px;
      }

      /* Dots on a phone: the titles are in the list below. */
      .chip {
        width: 6px;
        height: 6px;
        padding: 0;
        border-radius: 999px;
        background: var(--dd-event);
        font-size: 0;
      }

      .more {
        display: none;
      }
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-calendar-dialog': DwainsCalendarDialog;
  }
}
