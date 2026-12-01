import type { HomeAssistant } from '../types/home-assistant';
import type { DwainsDashboardSettings } from '../types/strategy';

// Calendar events and due to-do items for the Today section, the calendar
// popup and the screensaver. All-day events have dates without a time; their
// end date is exclusive, like in Home Assistant.

const DAY_MS = 86_400_000;

export interface AgendaEvent {
  /** Calendar entity the event comes from. */
  calendar: string;
  title: string;
  location: string;
  description: string;
  start: Date;
  /** Exclusive. */
  end: Date;
  allDay: boolean;
}

export interface AgendaTodo {
  list: string;
  title: string;
  due: Date;
  /** The due date has a time. */
  hasTime: boolean;
  overdue: boolean;
}

/** The raw event of `GET /api/calendars/<entity>`. */
interface RawEvent {
  summary?: string;
  location?: string | null;
  description?: string | null;
  start?: { date?: string; dateTime?: string };
  end?: { date?: string; dateTime?: string };
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Calendar days, also across the change to and from summer time. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** `2026-12-24` as local midnight; a plain `new Date()` would read it as UTC. */
export function parseLocalDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseMoment(value: { date?: string; dateTime?: string } | undefined): { date: Date; allDay: boolean } | undefined {
  if (value?.dateTime) {
    const date = new Date(value.dateTime);
    return Number.isNaN(date.getTime()) ? undefined : { date, allDay: false };
  }
  const date = value?.date ? parseLocalDate(value.date) : undefined;
  return date ? { date, allDay: true } : undefined;
}

export function parseEvent(calendar: string, raw: unknown): AgendaEvent | undefined {
  const event = raw as RawEvent | undefined;
  const start = parseMoment(event?.start);
  if (!event || !start) return undefined;
  const end = parseMoment(event.end);
  const fallback = start.allDay ? addDays(start.date, 1) : start.date;
  return {
    calendar,
    title: (event.summary || '').trim(),
    location: (event.location || '').trim(),
    description: (event.description || '').trim(),
    start: start.date,
    end: end && end.date >= start.date ? end.date : fallback,
    allDay: start.allDay,
  };
}

/** All-day events first, then by time, then by title. */
export function compareEvents(a: AgendaEvent, b: AgendaEvent): number {
  if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
  return a.start.getTime() - b.start.getTime() || a.title.localeCompare(b.title);
}

/** Whether the event is (partly) on this day. */
export function isOnDay(event: AgendaEvent, day: Date): boolean {
  const from = startOfDay(day).getTime();
  const to = addDays(day, 1).getTime();
  const start = event.start.getTime();
  const end = event.end.getTime();
  // An event without a length belongs to the day it starts on.
  return start === end ? start >= from && start < to : start < to && end > from;
}

export function eventsOnDay(events: readonly AgendaEvent[], day: Date): AgendaEvent[] {
  return events.filter(event => isOnDay(event, day)).sort(compareEvents);
}

/** The events of a day that are not over yet. */
export function upcomingOnDay(events: readonly AgendaEvent[], day: Date, now: Date): AgendaEvent[] {
  return eventsOnDay(events, day).filter(event => event.allDay || event.end > now || event.start >= now);
}

/** The same event in two calendars (a shared appointment) is shown once. */
export function dedupeEvents(events: readonly AgendaEvent[]): AgendaEvent[] {
  const seen = new Set<string>();
  return events.filter(event => {
    const key = `${event.title}|${event.start.getTime()}|${event.end.getTime()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** The weeks of a month as rows of seven days, with the days around it filled in. */
export function monthGrid(year: number, month: number, firstWeekday: number): Date[][] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() - firstWeekday + 7) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((lead + daysInMonth) / 7);
  return Array.from({ length: weeks }, (_week, week) =>
    Array.from({ length: 7 }, (_day, day) => addDays(first, week * 7 + day - lead))
  );
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/** The first day of the week (0 is Sunday) of the Home Assistant profile, or of the language. */
export function firstWeekday(hass: Pick<HomeAssistant, 'locale' | 'language'> | undefined): number {
  const setting = (hass?.locale as { first_weekday?: string } | undefined)?.first_weekday;
  const index = WEEKDAYS.indexOf(String(setting || '').toLowerCase());
  if (index >= 0) return index;
  const language = (hass?.locale?.language || hass?.language || 'en').toString();
  try {
    const locale = new Intl.Locale(language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const firstDay = (locale.getWeekInfo?.() || locale.weekInfo)?.firstDay;
    if (firstDay) return firstDay % 7;
  } catch {
    // An unknown language falls back below.
  }
  return /^(en(-us)?$|pt-br|zh-hant|ja|ko|he)/i.test(language) ? 0 : 1;
}

// ---- Calendars ---------------------------------------------------------------

/** The chosen calendars that exist, in the stored order. */
export function chosenCalendars(
  settings: DwainsDashboardSettings | null | undefined,
  states: Record<string, unknown> | undefined
): string[] {
  const list = Array.isArray(settings?.calendars) ? settings!.calendars! : [];
  return list.filter((id, index) =>
    typeof id === 'string' && id.startsWith('calendar.') && list.indexOf(id) === index && Boolean(states?.[id])
  );
}

const CALENDAR_COLORS = ['#3f7de0', '#e2763f', '#2f9e77', '#a45fd0', '#d4506c', '#b98a16', '#2b97b8', '#7a7f8f'];

/** A steady colour per calendar, by its place in the chosen list. */
export function calendarColor(calendar: string, calendars: readonly string[]): string {
  const index = calendars.indexOf(calendar);
  return CALENDAR_COLORS[(index < 0 ? 0 : index) % CALENDAR_COLORS.length]!;
}

function apiMoment(date: Date): string {
  return encodeURIComponent(date.toISOString());
}

/** The events of the calendars between two moments. A calendar that fails is left out. */
export async function fetchEvents(
  hass: HomeAssistant,
  calendars: readonly string[],
  from: Date,
  to: Date,
  onFail?: (calendar: string) => void
): Promise<AgendaEvent[]> {
  if (!hass.callApi || !calendars.length) return [];
  const lists = await Promise.all(calendars.map(async calendar => {
    try {
      const raw = await hass.callApi!<unknown>('GET', `calendars/${calendar}?start=${apiMoment(from)}&end=${apiMoment(to)}`);
      return Array.isArray(raw) ? raw.map(event => parseEvent(calendar, event)) : [];
    } catch {
      onFail?.(calendar);
      return [];
    }
  }));
  return dedupeEvents(lists.flat().filter((event): event is AgendaEvent => event !== undefined)).sort(
    (a, b) => a.start.getTime() - b.start.getTime() || compareEvents(a, b)
  );
}

// ---- To-do items ----------------------------------------------------------------

/** A due item, or undefined when it is done or has no due date. */
export function parseTodo(list: string, raw: unknown, now: Date): AgendaTodo | undefined {
  const item = raw as { summary?: string; status?: string; due?: string | null } | undefined;
  if (!item?.due || item.status === 'completed') return undefined;
  const day = parseLocalDate(item.due);
  const due = day || new Date(item.due);
  if (Number.isNaN(due.getTime())) return undefined;
  const overdue = day ? addDays(day, 1) <= startOfDay(now) : due < now;
  return { list, title: (item.summary || '').trim(), due, hasTime: !day, overdue };
}

/** The items due today or earlier, the longest overdue first. */
export function dueTodos(todos: readonly AgendaTodo[], now: Date): AgendaTodo[] {
  const tomorrow = addDays(now, 1);
  return todos
    .filter(todo => todo.due < tomorrow)
    .sort((a, b) => a.due.getTime() - b.due.getTime() || a.title.localeCompare(b.title));
}

export async function fetchTodos(
  hass: HomeAssistant,
  lists: readonly string[],
  now: Date,
  onFail?: (list: string) => void
): Promise<AgendaTodo[]> {
  const results = await Promise.all(lists.map(async list => {
    try {
      const response = await hass.callWS<{ items?: unknown[] }>({ type: 'todo/item/list', entity_id: list });
      return (response?.items || []).map(item => parseTodo(list, item, now));
    } catch {
      onFail?.(list);
      return [];
    }
  }));
  return results.flat().filter((todo): todo is AgendaTodo => todo !== undefined);
}

/** Days from today, for "Tomorrow" and the like. */
export function daysFrom(now: Date, date: Date): number {
  return Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / DAY_MS);
}
