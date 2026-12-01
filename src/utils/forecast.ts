import type { HassEntity, HomeAssistant } from '../types/home-assistant';

// The weather forecast of Home Assistant (`weather/subscribe_forecast`).

export type ForecastType = 'hourly' | 'daily' | 'twice_daily';

// Bits of `supported_features` of a weather entity.
const FEATURE_BY_TYPE: Record<ForecastType, number> = { daily: 1, hourly: 2, twice_daily: 4 };

export interface ForecastEntry {
  datetime: Date;
  condition: string;
  temperature: number;
  /** Night temperature of a daily forecast. */
  low?: number;
  precipitation?: number;
  /** Chance of rain, in percent. */
  probability?: number;
}

export function supportsForecast(state: HassEntity | undefined, type: ForecastType): boolean {
  const features = Number(state?.attributes?.supported_features);
  return Number.isFinite(features) && (features & FEATURE_BY_TYPE[type]) !== 0;
}

function finite(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

export function parseForecast(raw: unknown): ForecastEntry[] {
  if (!Array.isArray(raw)) return [];
  const result: ForecastEntry[] = [];
  for (const item of raw) {
    const entry = item as Record<string, unknown> | null;
    const datetime = new Date(String(entry?.datetime ?? ''));
    const temperature = finite(entry?.temperature);
    if (!entry || Number.isNaN(datetime.getTime()) || temperature === undefined) continue;
    const low = finite(entry.templow);
    const precipitation = finite(entry.precipitation);
    const probability = finite(entry.precipitation_probability);
    result.push({
      datetime,
      condition: typeof entry.condition === 'string' ? entry.condition : '',
      temperature,
      ...(low !== undefined ? { low } : {}),
      ...(precipitation !== undefined ? { precipitation } : {}),
      ...(probability !== undefined ? { probability: Math.max(0, Math.min(100, Math.round(probability))) } : {}),
    });
  }
  return result.sort((a, b) => a.datetime.getTime() - b.datetime.getTime());
}

/** The coming hours, starting with the hour that is running. */
export function nextHours(entries: readonly ForecastEntry[], now: Date, count: number): ForecastEntry[] {
  const from = now.getTime() - 3_600_000;
  return entries.filter(entry => entry.datetime.getTime() > from).slice(0, count);
}

/**
 * The day a daily forecast is for. Some providers give midnight in UTC, which is still
 * the evening before in America. That day is the one in UTC.
 */
export function forecastDay(entry: ForecastEntry): Date {
  const date = entry.datetime;
  return date.getTime() % 86_400_000 === 0
    ? new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
    : new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The coming days, starting with today. */
export function nextDays(entries: readonly ForecastEntry[], now: Date, count: number): ForecastEntry[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return entries.filter(entry => forecastDay(entry).getTime() >= today).slice(0, count);
}

export interface TemperatureRange {
  min: number;
  max: number;
}

export function temperatureRange(entries: readonly ForecastEntry[]): TemperatureRange | undefined {
  if (!entries.length) return undefined;
  let min = Infinity;
  let max = -Infinity;
  for (const entry of entries) {
    min = Math.min(min, entry.low ?? entry.temperature);
    max = Math.max(max, entry.temperature);
  }
  return { min, max };
}

/** Where the bar of a day starts and ends, in percent of the range of the week. */
export function rangeBar(entry: ForecastEntry, range: TemperatureRange): { start: number; width: number } {
  const span = range.max - range.min;
  if (span <= 0) return { start: 0, width: 100 };
  const low = entry.low ?? entry.temperature;
  const start = ((Math.min(low, entry.temperature) - range.min) / span) * 100;
  const width = (Math.abs(entry.temperature - low) / span) * 100;
  // A day without a range still gets a visible dot.
  const visible = Math.max(width, 4);
  return { start: Math.min(start, 100 - visible), width: visible };
}

/** Follow the forecast of an entity. Returns the function that stops it. */
export async function subscribeForecast(
  hass: HomeAssistant,
  entityId: string,
  type: ForecastType,
  onForecast: (entries: ForecastEntry[]) => void
): Promise<() => void> {
  const unsubscribe = await hass.connection!.subscribeMessage<{ forecast?: unknown }>(
    message => onForecast(parseForecast(message?.forecast)),
    { type: 'weather/subscribe_forecast', entity_id: entityId, forecast_type: type }
  );
  return () => void unsubscribe();
}
