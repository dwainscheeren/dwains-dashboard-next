import type { HassEntity, HomeAssistant } from '../types/home-assistant';

// The last 24 hours of numeric sensors, for the line on their tiles. Readings
// come from the recorder of Home Assistant, are kept for a few minutes and are
// asked for in one request for all sensors that came into view together.
// Sensors with long-term statistics use the averages the recorder keeps, because
// a sensor that reports every second has tens of thousands of readings a day.

export const SENSOR_HISTORY_HOURS = 24;
const HOUR_MS = 3_600_000;
/** Points per line: more than this can not be seen on a tile. */
const BUCKETS = 48;
const MAX_AGE_MS = 5 * 60_000;
const BATCH_DELAY_MS = 60;
/** The height of a tile is at least this part of the reading itself. */
const MIN_RELATIVE_SPAN = 0.02;
const MAX_BATCH = 40;
/** Fired on window when readings arrived. */
export const SENSOR_HISTORY_EVENT = 'dwains-dashboard-next-sensor-history';

export interface HistoryPoint {
  /** Milliseconds. */
  time: number;
  value: number;
}

/** Sensors with a number that can be drawn. Texts, times and counters are not. */
export function hasSensorGraph(state: HassEntity | undefined): boolean {
  if (!state || !state.entity_id.startsWith('sensor.')) return false;
  const attributes = state.attributes || {};
  if (!attributes.unit_of_measurement) return false;
  if (['timestamp', 'date', 'enum', 'duration'].includes(attributes.device_class)) return false;
  // A meter that only counts up is a straight line.
  if (attributes.state_class === 'total_increasing' || attributes.state_class === 'total') return false;
  return state.state !== '' && Number.isFinite(Number(state.state));
}

/** Points of one entity in a `history/history_during_period` answer (compressed states). */
export function parseHistory(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw)) return [];
  const points: HistoryPoint[] = [];
  for (const item of raw) {
    const entry = item as { s?: string; lu?: number; lc?: number } | null;
    const value = entry?.s === undefined || entry.s === '' ? NaN : Number(entry.s);
    const time = Number(entry?.lu ?? entry?.lc) * 1000;
    if (Number.isFinite(value) && Number.isFinite(time)) points.push({ time, value });
  }
  return points.sort((a, b) => a.time - b.time);
}

/** Points of one entity in a `recorder/statistics_during_period` answer. */
export function parseStatistics(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw)) return [];
  const points: HistoryPoint[] = [];
  for (const item of raw) {
    const entry = item as { start?: number | string; mean?: number | null } | null;
    if (entry?.mean === null || entry?.mean === undefined) continue;
    const time = new Date(entry.start ?? NaN).getTime();
    if (Number.isFinite(entry.mean) && Number.isFinite(time)) points.push({ time, value: entry.mean });
  }
  return points.sort((a, b) => a.time - b.time);
}

/**
 * The average per slot of time. A slot without a reading keeps the value
 * before it, because a sensor that does not report has not changed.
 */
export function bucketHistory(points: readonly HistoryPoint[], from: number, to: number, buckets = BUCKETS): number[] {
  if (!points.length || to <= from || buckets < 2) return [];
  const size = (to - from) / buckets;
  const sums = new Array<number>(buckets).fill(0);
  const counts = new Array<number>(buckets).fill(0);
  let before: number | undefined;
  for (const point of points) {
    if (point.time < from) {
      before = point.value;
      continue;
    }
    if (point.time > to) break;
    const index = Math.min(buckets - 1, Math.floor((point.time - from) / size));
    sums[index]! += point.value;
    counts[index]! += 1;
  }
  const values: number[] = [];
  let last = before;
  for (let index = 0; index < buckets; index++) {
    if (counts[index]! > 0) last = sums[index]! / counts[index]!;
    if (last !== undefined) values.push(last);
  }
  return values;
}

export interface SparklinePaths {
  line: string;
  area: string;
}

/** SVG paths of a smooth line within the given box. */
export function sparklinePaths(values: readonly number[], width: number, height: number, padding = 2): SparklinePaths | undefined {
  if (values.length < 2) return undefined;
  const low = Math.min(...values);
  const high = Math.max(...values);
  // Noise stays small: a room that moves a tenth of a degree is almost a flat line.
  const span = Math.max(high - low, Math.abs(high + low) / 2 * MIN_RELATIVE_SPAN);
  const min = (low + high - span) / 2;
  const usable = height - padding * 2;
  const round = (value: number) => Math.round(value * 100) / 100;
  const points = values.map((value, index) => ({
    x: round((index / (values.length - 1)) * width),
    // A reading that never changes is drawn in the middle.
    y: round(span > 0 ? padding + (1 - (value - min) / span) * usable : height / 2),
  }));
  let line = `M${points[0]!.x},${points[0]!.y}`;
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1]!;
    const to = points[index]!;
    const middle = round((from.x + to.x) / 2);
    line += ` C${middle},${from.y} ${middle},${to.y} ${to.x},${to.y}`;
  }
  return { line, area: `${line} L${width},${height} L0,${height} Z` };
}

interface CacheEntry {
  loadedAt: number;
  paths?: SparklinePaths;
}

export const SPARKLINE_WIDTH = 160;
export const SPARKLINE_HEIGHT = 40;

const cache = new Map<string, CacheEntry>();
const queued = new Set<string>();
let timer: ReturnType<typeof setTimeout> | undefined;
let latestHass: HomeAssistant | undefined;

/** The answer of the recorder. Without a recorder there is no line; it is asked again after a while. */
async function ask(hass: HomeAssistant, message: { type: string; [key: string]: unknown }): Promise<Record<string, unknown>> {
  try {
    return await hass.callWS<Record<string, unknown>>(message) || {};
  } catch {
    return {};
  }
}

async function load(hass: HomeAssistant, ids: string[]): Promise<void> {
  const to = Date.now();
  const from = to - SENSOR_HISTORY_HOURS * HOUR_MS;
  const period = { start_time: new Date(from).toISOString(), end_time: new Date(to).toISOString() };
  const readings = new Map<string, HistoryPoint[]>();

  const measured = ids.filter(id => hass.states?.[id]?.attributes?.state_class === 'measurement');
  if (measured.length) {
    const statistics = await ask(hass, {
      type: 'recorder/statistics_during_period', ...period, statistic_ids: measured, period: '5minute', types: ['mean'],
    });
    for (const id of measured) {
      const points = parseStatistics(statistics[id]);
      if (points.length > 1) readings.set(id, points);
    }
  }

  const others = ids.filter(id => !readings.has(id));
  if (others.length) {
    const history = await ask(hass, {
      type: 'history/history_during_period', ...period, entity_ids: others,
      minimal_response: true, no_attributes: true, significant_changes_only: false, include_start_time_state: true,
    });
    for (const id of others) readings.set(id, parseHistory(history[id]));
  }

  for (const id of ids) {
    const values = bucketHistory(readings.get(id)!, from, to);
    const paths = sparklinePaths(values, SPARKLINE_WIDTH, SPARKLINE_HEIGHT);
    cache.set(id, { loadedAt: to, ...(paths ? { paths } : {}) });
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(SENSOR_HISTORY_EVENT));
}

function flush(): void {
  timer = undefined;
  const hass = latestHass;
  const ids = [...queued];
  queued.clear();
  if (!hass) return;
  for (let index = 0; index < ids.length; index += MAX_BATCH) void load(hass, ids.slice(index, index + MAX_BATCH));
}

/** The line of a sensor when it is known. Asks for it when it is missing or old. */
export function sensorSparkline(hass: HomeAssistant, entityId: string): SparklinePaths | undefined {
  const entry = cache.get(entityId);
  const stale = !entry || Date.now() - entry.loadedAt > MAX_AGE_MS;
  if (stale && !queued.has(entityId)) {
    latestHass = hass;
    queued.add(entityId);
    // The old line stays until the new one arrives, and is not asked for twice.
    cache.set(entityId, { loadedAt: Date.now(), ...(entry?.paths ? { paths: entry.paths } : {}) });
    timer ??= setTimeout(flush, BATCH_DELAY_MS);
  }
  return entry?.paths;
}

/** For tests and for a new connection. */
export function clearSensorHistory(): void {
  cache.clear();
  queued.clear();
  if (timer !== undefined) clearTimeout(timer);
  timer = undefined;
}
