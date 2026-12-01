import type { HomeAssistant } from '../types/home-assistant';
import { addDays, fetchEvents, fetchTodos, startOfDay, type AgendaEvent, type AgendaTodo } from './agenda';

// Events and due to-do items, shared by the Today section and the screensaver
// so both use one request. Data is asked for again after a while, when a
// calendar or list changes and when the day changes.

/** Fired on window when newer data arrived. */
export const AGENDA_CHANGED_EVENT = 'dwains-dashboard-next-agenda-changed';
/** Events are loaded for today and this many days after it. */
export const AGENDA_DAYS = 7;
const MAX_AGE_MS = 5 * 60_000;
const RETRY_MS = 30_000;

export interface AgendaData {
  events: AgendaEvent[];
  todos: AgendaTodo[];
  /** Local midnight of the day the data was loaded for. */
  day: number;
}

interface Entry {
  key: string;
  data?: AgendaData;
  loadedAt: number;
  /** The state objects the data was loaded with. */
  states: unknown[];
  loading: boolean;
}

// The Today section and the screensaver can ask for different calendars.
const entries = new Map<string, Entry>();
const MAX_ENTRIES = 6;

function statesOf(hass: HomeAssistant, ids: readonly string[]): unknown[] {
  return ids.map(id => hass.states[id]);
}

/**
 * The known data for these calendars and lists. Starts loading when there is
 * none, when it is old or when one of them changed, and returns what is known
 * until then.
 */
export function agendaData(
  hass: HomeAssistant,
  calendars: readonly string[],
  lists: readonly string[],
  now: Date = new Date()
): AgendaData | undefined {
  if (!calendars.length && !lists.length) return undefined;
  const key = `${calendars.join(',')}|${lists.join(',')}`;
  const ids = [...calendars, ...lists];
  const day = startOfDay(now).getTime();
  const current = entries.get(key) || { key, loadedAt: 0, states: [], loading: false };
  if (!entries.has(key)) {
    const oldest = entries.size >= MAX_ENTRIES ? entries.keys().next().value : undefined;
    if (oldest !== undefined) entries.delete(oldest);
    entries.set(key, current);
  }
  const states = statesOf(hass, ids);
  const changed = states.some((state, index) => state !== current.states[index]);
  const age = now.getTime() - current.loadedAt;
  const stale = !current.data || current.data.day !== day || age > MAX_AGE_MS || changed;
  if (stale && !current.loading && (changed || age > (current.data ? 0 : RETRY_MS))) {
    current.loading = true;
    current.loadedAt = now.getTime();
    current.states = states;
    void load(current, hass, calendars, lists, now, day);
  }
  return current.data?.day === day ? current.data : undefined;
}

async function load(
  target: Entry,
  hass: HomeAssistant,
  calendars: readonly string[],
  lists: readonly string[],
  now: Date,
  day: number
): Promise<void> {
  const from = new Date(day);
  const failed = new Set<string>();
  const onFail = (id: string) => void failed.add(id);
  const [events, todos] = await Promise.all([
    fetchEvents(hass, calendars, from, addDays(from, AGENDA_DAYS), onFail),
    fetchTodos(hass, lists, now, onFail),
  ]);
  // What failed keeps what was known, and everything is asked for again soon.
  const known = target.data?.day === day ? target.data : undefined;
  target.data = {
    events: failed.size ? [...events, ...(known?.events || []).filter(event => failed.has(event.calendar))] : events,
    todos: failed.size ? [...todos, ...(known?.todos || []).filter(todo => failed.has(todo.list))] : todos,
    day,
  };
  if (failed.size) target.loadedAt = now.getTime() - MAX_AGE_MS + RETRY_MS;
  target.loading = false;
  if (entries.get(target.key) === target && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(AGENDA_CHANGED_EVENT));
}

/** For tests. */
export function resetAgendaStore(): void {
  entries.clear();
}
