import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HomeAssistant } from '../types/home-assistant';
import {
  addDays,
  calendarColor,
  daysFrom,
  dueTodos,
  eventsOnDay,
  upcomingOnDay,
  type AgendaEvent,
  type AgendaTodo,
} from '../utils/agenda';
import { AGENDA_CHANGED_EVENT, agendaData } from '../utils/agenda-store';
import { formatClock, msUntilNextMinute } from '../utils/clock';
import { ddLocale, ddLocalize, ddLocalizePlural } from '../utils/localize';

const MAX_EVENTS = 4;
const MAX_TODOS = 4;

/**
 * dwains-dashboard-next-today-card: what is left of today. Shows the events of
 * the chosen calendars and the to-do items that are due. When nothing is left
 * today, it looks ahead to the next day with an event.
 */
@customElement('dwains-dashboard-next-today-card')
export class DwainsTodayCard extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public calendars: string[] = [];
  @property({ attribute: false }) public lists: string[] = [];

  /** Changes every minute, so events that ended disappear. */
  @state() private _now = new Date();
  private _timer?: number;

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener(AGENDA_CHANGED_EVENT, this._update);
    this._now = new Date();
    this._tick();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(AGENDA_CHANGED_EVENT, this._update);
    window.clearTimeout(this._timer);
  }

  private _update = (): void => {
    this.requestUpdate();
  };

  private _tick(): void {
    window.clearTimeout(this._timer);
    this._timer = window.setTimeout(() => {
      this._now = new Date();
      this._tick();
    }, msUntilNextMinute(Date.now()) + 100);
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    // Home Assistant sets hass on every state change; only these matter here.
    if (changed.size !== 1 || !changed.has('hass')) return true;
    const old = changed.get('hass') as HomeAssistant | undefined;
    if (!old || !this.hass || old.locale !== this.hass.locale || old.language !== this.hass.language) return true;
    return [...this.calendars, ...this.lists].some(id => old.states[id] !== this.hass!.states[id]);
  }

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  private _time(date: Date): string {
    return formatClock(date, {
      language: ddLocale(this.hass),
      time_format: this.hass?.locale?.time_format,
      time_zone: this.hass?.locale?.time_zone,
    }, this.hass?.config?.time_zone).time;
  }

  private _dayLabel(date: Date): string {
    const days = daysFrom(this._now, date);
    // The section is already called Today, so today is named by its date.
    if (days === 1) return this._t('agenda.tomorrow');
    return new Intl.DateTimeFormat(ddLocale(this.hass), { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  }

  /** Today when something is left, otherwise the first coming day with an event. */
  private _nextDay(events: AgendaEvent[]): { date: Date; events: AgendaEvent[] } {
    const today = upcomingOnDay(events, this._now, this._now);
    if (today.length) return { date: this._now, events: today };
    for (let ahead = 1; ahead < 7; ahead++) {
      const date = addDays(this._now, ahead);
      const onDay = eventsOnDay(events, date);
      if (onDay.length) return { date, events: onDay };
    }
    return { date: this._now, events: [] };
  }

  private _open(day?: Date): void {
    this.dispatchEvent(new CustomEvent('dd-open-calendar', { detail: { day }, bubbles: true, composed: true }));
  }

  protected override render() {
    if (!this.hass || (!this.calendars.length && !this.lists.length)) return nothing;
    const data = agendaData(this.hass, this.calendars, this.lists, this._now);
    if (!data) {
      return html`<div class="card"><span class="line skeleton"></span><span class="line skeleton short"></span></div>`;
    }
    const day = this._nextDay(data.events);
    const todos = dueTodos(data.todos, this._now);
    const ahead = daysFrom(this._now, day.date) > 0;
    const rest = day.events.length - MAX_EVENTS;

    return html`
      <div class="card">
        ${this.calendars.length ? html`
          <div class="column">
            <button class="head" type="button" @click=${() => this._open(day.date)}>
              <ha-icon icon="mdi:calendar-today-outline" aria-hidden="true"></ha-icon>
              <span class="head-title">${this._dayLabel(day.date)}</span>
              <ha-icon class="chevron" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
            </button>
            ${ahead ? html`<p class="note">${this._t('agenda.nothing_left_today')}</p>` : nothing}
            ${day.events.length
              ? html`<ul>${day.events.slice(0, MAX_EVENTS).map(event => this._renderEvent(event))}</ul>`
              : html`<p class="note">${this._t('agenda.no_events_week')}</p>`}
            ${rest > 0 ? html`
              <button class="more" type="button" @click=${() => this._open(day.date)}>
                ${ddLocalizePlural(this.hass, 'agenda.more', rest)}
              </button>
            ` : nothing}
          </div>
        ` : nothing}
        ${todos.length ? html`
          <div class="column">
            <div class="head static">
              <ha-icon icon="mdi:format-list-checks" aria-hidden="true"></ha-icon>
              <span class="head-title">${this._t('agenda.to_do')}</span>
            </div>
            <ul>${todos.slice(0, MAX_TODOS).map(todo => this._renderTodo(todo))}</ul>
            ${todos.length > MAX_TODOS
              ? html`<p class="note">${ddLocalizePlural(this.hass, 'agenda.more', todos.length - MAX_TODOS)}</p>`
              : nothing}
          </div>
        ` : nothing}
      </div>
    `;
  }

  private _renderEvent(event: AgendaEvent) {
    const running = !event.allDay && event.start <= this._now && event.end > this._now;
    return html`
      <li class=${running ? 'running' : ''} style=${`--dd-event:${calendarColor(event.calendar, this.calendars)}`}>
        <span class="time">${event.allDay ? this._t('agenda.all_day') : this._time(event.start)}</span>
        <span class="mark" aria-hidden="true"></span>
        <span class="text">
          <span class="title">${event.title || this._t('agenda.untitled')}</span>
          ${running
            ? html`<small>${this._t('agenda.until', { time: this._time(event.end) })}</small>`
            : event.location ? html`<small>${event.location}</small>` : nothing}
        </span>
      </li>
    `;
  }

  private _renderTodo(todo: AgendaTodo) {
    return html`
      <li class="todo ${todo.overdue ? 'overdue' : ''}">
        <ha-icon icon="mdi:checkbox-blank-circle-outline" aria-hidden="true"></ha-icon>
        <span class="text">
          <span class="title">${todo.title}</span>
          <small>${todo.overdue
            ? this._t('agenda.overdue')
            : todo.hasTime ? this._time(todo.due) : this._t('agenda.today')}</small>
        </span>
      </li>
    `;
  }

  static override styles = css`
    :host {
      display: block;
    }

    .card {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
      gap: 6px 28px;
      padding: 14px 18px 16px;
      border-radius: 12px;
      background: color-mix(in srgb, var(--card-background-color) 98%, #ffffff);
      color: var(--primary-text-color);
      box-shadow:
        0 12px 26px rgba(15, 23, 42, 0.06),
        inset 0 0 0 1px rgba(15, 23, 42, 0.035);
    }

    .column {
      min-width: 0;
    }

    .head {
      width: calc(100% + 16px);
      min-height: 40px;
      margin: 0 -8px;
      padding: 0 8px;
      display: flex;
      align-items: center;
      gap: 9px;
      border: 0;
      border-radius: 10px;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }

    .head.static {
      cursor: default;
    }

    button.head:hover {
      background: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
    }

    .head:focus-visible,
    .more:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }

    .head ha-icon {
      --mdc-icon-size: 19px;
      color: var(--primary-color);
    }

    .head .chevron {
      color: var(--secondary-text-color);
    }

    .head-title {
      flex: 1 1 auto;
      font-size: 15px;
      font-weight: 650;
    }

    .head-title::first-letter {
      text-transform: uppercase;
    }

    .note {
      margin: 0 0 6px;
      color: var(--secondary-text-color);
      font-size: 13px;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
      grid-template-columns: minmax(58px, auto) 3px minmax(0, 1fr);
      align-items: center;
      gap: 10px;
      min-height: 42px;
    }

    li.todo {
      grid-template-columns: 22px minmax(0, 1fr);
    }

    li.todo ha-icon {
      --mdc-icon-size: 20px;
      color: var(--secondary-text-color);
    }

    li.overdue ha-icon,
    li.overdue small {
      color: var(--error-color, #db4437);
    }

    .time {
      color: var(--secondary-text-color);
      font-size: 13px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .running .time {
      color: var(--primary-text-color);
      font-weight: 600;
    }

    .mark {
      height: 26px;
      border-radius: 999px;
      background: var(--dd-event);
    }

    .text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .title {
      overflow: hidden;
      font-size: 14px;
      font-weight: 500;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    small {
      overflow: hidden;
      color: var(--secondary-text-color);
      font-size: 12px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .more {
      min-height: 36px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--primary-color);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .line {
      height: 14px;
      border-radius: 6px;
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    }

    .line.short {
      width: 60%;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-today-card': DwainsTodayCard;
  }
}
