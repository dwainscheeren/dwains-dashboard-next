import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import { resolveClockTimeZone } from './clock';
import { parseHistory, parseStatistics, type HistoryPoint } from './sensor-history';

export type ActivityRange = 'today' | 'yesterday' | 'week';
type Action = 'on' | 'off' | 'opened' | 'closed' | 'motion' | 'presence' | 'heating' | 'cooling'
  | 'heating_stopped' | 'cooling_stopped' | 'playing' | 'paused' | 'locked' | 'unlocked';

export interface Activity {
  id: string;
  time: number;
  state: string;
  action?: Action;
  from?: string;
}

interface ActivityWindow { start: number; end: number }

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const controls = new Set(['light', 'binary_sensor', 'switch', 'fan', 'cover', 'lock', 'input_boolean', 'media_player', 'vacuum']);
const contacts = new Set(['door', 'garage_door', 'gate', 'opening', 'window']);
const motion = new Set(['motion', 'moving', 'occupancy', 'presence']);
const toggles = new Set(['light', 'switch', 'input_boolean', 'fan', 'media_player']);

/** Calendar boundaries in the same time zone as the header, even on 23/25 hour days. */
export function activityWindow(range: ActivityRange, now: number, timeZone?: string): ActivityWindow {
  const offset = range === 'week' ? -6 : range === 'yesterday' ? -1 : 0;
  let formatter: Intl.DateTimeFormat | undefined;
  if (timeZone) {
    try {
      formatter = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone });
    } catch { /* An invalid server zone falls back to local time, like the clock. */ }
  }
  function dayNumber(time: number) {
    const parts = formatter!.formatToParts(time);
    const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
    return Date.UTC(get('year'), get('month') - 1, get('day'));
  }
  function midnight(days: number) {
    if (!formatter) {
      const local = new Date(now);
      return new Date(local.getFullYear(), local.getMonth(), local.getDate() + days).getTime();
    }
    // Find the first instant of the requested calendar date, including zones
    // whose offset changes at midnight.
    const target = dayNumber(now) + days * DAY;
    let low = target - DAY, high = target + DAY;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (dayNumber(mid) < target) low = mid + 1;
      else high = mid;
    }
    return low;
  }
  return { start: midnight(offset), end: range === 'yesterday' ? midnight(0) : now };
}

function stateAction(domain: string, device: string, state: string): Action | undefined {
  if (domain === 'binary_sensor') {
    if (motion.has(device) && state === 'on') return device === 'motion' || device === 'moving' ? 'motion' : 'presence';
    if (contacts.has(device) && (state === 'on' || state === 'off')) return state === 'on' ? 'opened' : 'closed';
  }
  if (domain === 'cover' && (state === 'open' || state === 'closed')) return state === 'open' ? 'opened' : 'closed';
  if (domain === 'lock' && (state === 'locked' || state === 'unlocked')) return state;
  if (domain === 'media_player' && (state === 'playing' || state === 'paused')) return state;
  if (toggles.has(domain) && (state === 'on' || state === 'off')) return state;
  return undefined;
}

/** State history is chronological. HA also supplies a synthetic initial state at the query start. */
export function deviceActivity(entity: HassEntity, rows: unknown, period: ActivityWindow): Activity[] {
  if (!Array.isArray(rows)) return [];
  const id = entity.entity_id;
  const domain = id.split('.')[0]!;
  const device = entity.attributes.device_class;
  const result: Activity[] = [];
  let previous: string | undefined;
  let previousAction: string | undefined;
  let lastMotion = -Infinity;
  for (const row of rows) {
    const time = Number(row?.lu ?? row?.lc) * 1000;
    const state = row?.s;
    if (typeof state !== 'string' || !Number.isFinite(time) || time >= period.end) continue;
    const old = previous, oldAction = previousAction;
    previous = state;
    previousAction = row.a?.hvac_action;
    if (time < period.start || !state || state === 'unknown' || state === 'unavailable' ||
        old === 'unknown' || old === 'unavailable') continue;

    if (domain === 'climate') {
      // The HVAC mode can stay "heat" all day. Only an action change proves a cycle started.
      let action: Action | undefined;
      if (oldAction && previousAction && previousAction !== oldAction) {
        if (previousAction === 'heating' || previousAction === 'cooling') action = previousAction;
        else if (oldAction === 'heating' || oldAction === 'cooling') {
          // A thermostat hovering around its setpoint can briefly flicker between idle and active.
          const start = result[result.length - 1];
          if (start?.action === oldAction && time - start.time < 30_000) {
            result.pop();
            continue;
          }
          action = oldAction === 'heating' ? 'heating_stopped' : 'cooling_stopped';
        }
      }
      if (action || (old && old !== state)) result.push({ id, time, state, action });
      continue;
    }

    if (state === old || (domain === 'cover' && ['closing', 'opening'].includes(state)) ||
        (domain === 'lock' && ['locking', 'unlocking'].includes(state)) ||
        (domain === 'media_player' && state === 'buffering')) continue;
    if (domain === 'binary_sensor' && motion.has(device)) {
      if (state !== 'on' || time - lastMotion < 3 * MINUTE) continue;
      lastMotion = time;
    }
    result.push({ id, time, state, action: stateAction(domain, device, state) });
  }
  return result;
}

function sensorStep(entity: HassEntity): number | undefined {
  const { device_class: device, unit_of_measurement: unit } = entity.attributes;
  if (device === 'temperature') return unit === '°F' ? 1.8 : 1;
  if (device === 'humidity') return 5;
  if (device === 'carbon_dioxide') return 200;
  return undefined;
}

/** Accumulate gradual changes, ignoring noise and repeated swings within half an hour. */
export function sensorActivity(entity: HassEntity, points: HistoryPoint[], period: ActivityWindow): Activity[] {
  const step = sensorStep(entity);
  if (!step) return [];
  const result: Activity[] = [];
  let base: number | undefined;
  let last = -Infinity;
  for (const { time, value } of points) {
    if (!Number.isFinite(time) || time >= period.end || !Number.isFinite(value)) continue;
    if (time < period.start || base === undefined) { base = value; continue; }
    if (time - last < 30 * MINUTE || Math.abs(value - base) + 1e-8 < step) continue;
    const digits = entity.attributes.device_class === 'temperature' ? 1 : 0;
    result.push({ id: entity.entity_id, time, state: value.toFixed(digits), from: base.toFixed(digits) });
    last = time;
    base = value;
  }
  return result;
}

export async function fetchRoomActivity(
  hass: HomeAssistant, ids: string[], range: ActivityRange, now = Date.now()
): Promise<{ events: Activity[]; incomplete: boolean }> {
  const zone = resolveClockTimeZone(hass.locale?.time_zone, hass.config?.time_zone);
  const period = activityWindow(range, now, zone);
  const devices: HassEntity[] = [], climates: HassEntity[] = [], sensors: HassEntity[] = [];
  for (const id of new Set(ids)) {
    const entity = hass.states[id];
    if (!entity) continue;
    const domain = id.split('.')[0]!;
    if (controls.has(domain)) devices.push(entity);
    else if (domain === 'climate') climates.push(entity);
    else if (domain === 'sensor' && sensorStep(entity)) {
      if (entity.attributes.state_class === 'measurement') sensors.push(entity);
      else devices.push(entity);
    }
  }

  const end_time = new Date(period.end).toISOString();
  const events: Activity[] = [];
  // Never send an empty filter. Request attributes only for thermostats.
  async function history(group: HassEntity[], attributes: boolean) {
    if (!group.length) return;
    const data = await hass.callWS<Record<string, unknown>>({
      type: 'history/history_during_period', start_time: new Date(period.start - 1).toISOString(), end_time,
      entity_ids: group.map(e => e.entity_id), minimal_response: true, no_attributes: !attributes,
      significant_changes_only: true, include_start_time_state: true,
    });
    for (const entity of group) {
      const rows = data[entity.entity_id];
      const changes = entity.entity_id.startsWith('sensor.')
        ? sensorActivity(entity, parseHistory(rows), period)
        : deviceActivity(entity, rows, period);
      for (const change of changes) events.push(change);
    }
  }
  async function statistics() {
    if (!sensors.length) return;
    // A single CO2 sensor can report tens of thousands of times per day.
    const data = await hass.callWS<Record<string, unknown>>({
      type: 'recorder/statistics_during_period', start_time: new Date(period.start - 5 * MINUTE).toISOString(),
      end_time, statistic_ids: sensors.map(e => e.entity_id), period: '5minute', types: ['mean'],
    });
    for (const entity of sensors) {
      events.push(...sensorActivity(entity, parseStatistics(data[entity.entity_id]), period));
    }
  }
  const batches = await Promise.allSettled([history(devices, false), history(climates, true), statistics()]);
  return { events: events.sort((a, b) => b.time - a.time), incomplete: batches.some(r => r.status === 'rejected') };
}
