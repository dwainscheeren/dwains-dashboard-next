import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HomeAssistant } from '../src/types/home-assistant';
import {
  addDays, calendarColor, chosenCalendars, daysFrom, dedupeEvents, dueTodos, eventsOnDay, fetchEvents, fetchTodos, firstWeekday,
  monthGrid, parseEvent, parseLocalDate, parseTodo, upcomingOnDay,
} from '../src/utils/agenda';
import { agendaData, resetAgendaStore } from '../src/utils/agenda-store';

const day = (date: number, hour = 0, minute = 0) => new Date(2026, 11, date, hour, minute);
const event = (title: string, from: Date, to: Date, allDay = false) => ({
  calendar: 'calendar.a', title, location: '', description: '', start: from, end: to, allDay,
});

describe('agenda events', () => {
  it('reads timed and all-day events', () => {
    expect(parseEvent('calendar.a', { summary: ' Party ', location: null, start: { date: '2026-12-24' }, end: { date: '2026-12-26' } }))
      .toEqual({ calendar: 'calendar.a', title: 'Party', location: '', description: '', start: day(24), end: day(26), allDay: true });
    const timed = parseEvent('calendar.a', { summary: 'Call', start: { dateTime: '2026-12-01T10:00:00+01:00' }, end: { dateTime: '2026-12-01T10:30:00+01:00' } });
    expect(timed?.allDay).toBe(false);
    expect(timed!.end.getTime() - timed!.start.getTime()).toBe(30 * 60_000);
    expect(parseEvent('calendar.a', { summary: 'x', start: { date: '2026-12-24' } })?.end).toEqual(day(25));
    expect(parseEvent('calendar.a', { summary: 'x' })).toBeUndefined();
    expect(parseLocalDate('2026-13')).toBeUndefined();
  });

  it('puts an event on every day it covers, and not on the day it ends at midnight', () => {
    const trip = event('Trip', day(3), day(5), true);
    const night = event('Night', day(3, 22), day(4, 0));
    expect(eventsOnDay([trip], day(3))).toHaveLength(1);
    expect(eventsOnDay([trip], day(4))).toHaveLength(1);
    expect(eventsOnDay([trip], day(5))).toHaveLength(0);
    expect(eventsOnDay([night], day(4))).toHaveLength(0);
    expect(eventsOnDay([event('Reminder', day(3), day(3))], day(3))).toHaveLength(1);
  });

  it('sorts all-day first and leaves out what is over', () => {
    const list = [event('Late', day(1, 20), day(1, 21)), event('Early', day(1, 8), day(1, 9)), event('Day', day(1), day(2), true)];
    expect(eventsOnDay(list, day(1)).map(item => item.title)).toEqual(['Day', 'Early', 'Late']);
    expect(upcomingOnDay(list, day(1), day(1, 12)).map(item => item.title)).toEqual(['Day', 'Late']);
    expect(upcomingOnDay(list, day(1), day(1, 20, 30)).map(item => item.title)).toEqual(['Day', 'Late']);
  });

  it('shows a shared event once', () => {
    const one = event('Dinner', day(1, 20), day(1, 21));
    expect(dedupeEvents([one, { ...one, calendar: 'calendar.b' }, { ...one, title: 'Other' }])).toHaveLength(2);
  });
});

describe('calendar month', () => {
  it('starts on the chosen weekday and covers the month', () => {
    const monday = monthGrid(2026, 11, 1);
    expect(monday[0]![0]).toEqual(new Date(2026, 10, 30));
    expect(monday.flat()).toHaveLength(monday.length * 7);
    const sunday = monthGrid(2026, 11, 0);
    expect(sunday[0]![0]).toEqual(new Date(2026, 10, 29));
    // Across the change to summer time every cell is still the next day.
    const march = monthGrid(2026, 2, 1).flat();
    march.forEach((date, index) => expect(date).toEqual(addDays(march[0]!, index)));
  });

  it('follows the profile, then the language', () => {
    expect(firstWeekday({ locale: { language: 'en', first_weekday: 'saturday' }, language: 'en' } as never)).toBe(6);
    expect(firstWeekday({ locale: { language: 'nl', first_weekday: 'language' }, language: 'nl' } as never)).toBe(1);
  });

  it('counts calendar days', () => {
    expect(daysFrom(day(1, 23), day(2, 1))).toBe(1);
    expect(daysFrom(day(1), day(1, 23))).toBe(0);
  });
});

describe('calendars and to-do items', () => {
  it('keeps the chosen calendars that exist', () => {
    const states = { 'calendar.a': {}, 'calendar.b': {} };
    expect(chosenCalendars({ calendars: ['calendar.b', 'calendar.gone', 'light.x', 'calendar.b', 'calendar.a'] }, states)).toEqual(['calendar.b', 'calendar.a']);
    expect(calendarColor('calendar.a', ['calendar.b', 'calendar.a'])).not.toBe(calendarColor('calendar.b', ['calendar.b', 'calendar.a']));
  });

  it('leaves out a calendar that fails', async () => {
    const hass = { callApi: vi.fn(async (_method: string, path: string) => {
      if (path.startsWith('calendars/calendar.bad')) throw new Error('500');
      return [{ summary: 'A', start: { date: '2026-12-01' }, end: { date: '2026-12-02' } }];
    }) } as unknown as HomeAssistant;
    expect(await fetchEvents(hass, ['calendar.bad', 'calendar.a'], day(1), day(2))).toHaveLength(1);
    expect(await fetchEvents({} as HomeAssistant, ['calendar.a'], day(1), day(2))).toEqual([]);
  });

  it('finds what is due', async () => {
    const now = day(1, 12);
    expect(parseTodo('todo.a', { summary: 'x', status: 'completed', due: '2026-12-01' }, now)).toBeUndefined();
    expect(parseTodo('todo.a', { summary: 'x' }, now)).toBeUndefined();
    expect(parseTodo('todo.a', { summary: 'x', due: '2026-12-01' }, now)).toMatchObject({ overdue: false, hasTime: false });
    expect(parseTodo('todo.a', { summary: 'x', due: '2026-11-30' }, now)).toMatchObject({ overdue: true });
    const hass = { callWS: vi.fn(async () => ({ items: [
      { summary: 'Later', due: '2026-12-09' }, { summary: 'Today', due: '2026-12-01' }, { summary: 'Old', due: '2026-11-20' }, { summary: 'None' },
    ] })) } as unknown as HomeAssistant;
    const todos = await fetchTodos(hass, ['todo.a'], now);
    expect(dueTodos(todos, now).map(todo => todo.title)).toEqual(['Old', 'Today']);
  });
});

describe('agenda store', () => {
  beforeEach(() => resetAgendaStore());
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));
  const makeHass = () => ({
    states: { 'calendar.a': { state: 'off' } },
    callApi: vi.fn(async () => [{ summary: 'A', start: { date: '2026-12-01' }, end: { date: '2026-12-02' } }]),
    callWS: vi.fn(async () => ({ items: [] })),
  }) as unknown as HomeAssistant & { callApi: ReturnType<typeof vi.fn> };

  it('loads once and then answers from memory', async () => {
    const hass = makeHass();
    expect(agendaData(hass, ['calendar.a'], [], day(1, 9))).toBeUndefined();
    expect(agendaData(hass, ['calendar.a'], [], day(1, 9))).toBeUndefined();
    await flush();
    expect(agendaData(hass, ['calendar.a'], [], day(1, 9, 1))?.events).toHaveLength(1);
    expect(hass.callApi).toHaveBeenCalledTimes(1);
  });

  it('loads again when a calendar changes, after a while and on a new day', async () => {
    const hass = makeHass();
    agendaData(hass, ['calendar.a'], [], day(1, 9));
    await flush();
    const changed = { ...hass, states: { 'calendar.a': { state: 'on' } } } as unknown as HomeAssistant;
    agendaData(changed, ['calendar.a'], [], day(1, 9, 1));
    await flush();
    agendaData(changed, ['calendar.a'], [], day(1, 9, 30));
    await flush();
    expect(agendaData(changed, ['calendar.a'], [], day(2, 0, 1))).toBeUndefined();
    await flush();
    expect(hass.callApi).toHaveBeenCalledTimes(4);
  });

  it('keeps what is known when a calendar fails, and asks again soon', async () => {
    const hass = makeHass();
    agendaData(hass, ['calendar.a'], [], day(1, 9));
    await flush();
    hass.callApi.mockRejectedValueOnce(new Error('500'));
    const changed = { ...hass, states: { 'calendar.a': { state: 'on' } } } as unknown as HomeAssistant;
    agendaData(changed, ['calendar.a'], [], day(1, 9, 1));
    await flush();
    expect(agendaData(changed, ['calendar.a'], [], day(1, 9, 1))?.events).toHaveLength(1);
    expect(hass.callApi).toHaveBeenCalledTimes(2);
    agendaData(changed, ['calendar.a'], [], day(1, 9, 2));
    expect(hass.callApi).toHaveBeenCalledTimes(3);
    await flush();
  });

  it('keeps the answers of different calendars apart', async () => {
    const hass = makeHass();
    agendaData(hass, ['calendar.a'], [], day(1, 9));
    agendaData(hass, [], ['todo.a'], day(1, 9));
    await flush();
    agendaData(hass, ['calendar.a'], [], day(1, 9, 1));
    agendaData(hass, [], ['todo.a'], day(1, 9, 1));
    expect(hass.callApi).toHaveBeenCalledTimes(1);
    expect(agendaData(hass, [], [], day(1, 9))).toBeUndefined();
  });
});
