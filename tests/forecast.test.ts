import { describe, expect, it, vi } from 'vitest';
import type { HassEntity, HomeAssistant } from '../src/types/home-assistant';
import { forecastDay, nextDays, nextHours, parseForecast, rangeBar, subscribeForecast, supportsForecast, temperatureRange } from '../src/utils/forecast';

const raw = [
  { datetime: '2026-12-02T00:00:00Z', condition: 'rainy', temperature: 8, templow: 2, precipitation_probability: 70.4 },
  { datetime: '2026-12-01T00:00:00Z', condition: 'sunny', temperature: '10', templow: 4, precipitation_probability: null },
  { datetime: 'nonsense', temperature: 1 },
  { datetime: '2026-12-03T00:00:00Z', condition: 'cloudy', temperature: null },
];

describe('forecast', () => {
  it('reads, sorts and skips what is incomplete', () => {
    const days = parseForecast(raw);
    expect(days.map(entry => entry.temperature)).toEqual([10, 8]);
    expect(days[0]).not.toHaveProperty('probability');
    expect(days[1]).toMatchObject({ low: 2, probability: 70 });
    expect(parseForecast(undefined)).toEqual([]);
  });

  it('knows what a weather entity offers', () => {
    const weather = (features: unknown) => ({ attributes: { supported_features: features } }) as unknown as HassEntity;
    expect(supportsForecast(weather(3), 'daily')).toBe(true);
    expect(supportsForecast(weather(3), 'hourly')).toBe(true);
    expect(supportsForecast(weather(1), 'hourly')).toBe(false);
    expect(supportsForecast(weather(4), 'twice_daily')).toBe(true);
    expect(supportsForecast(undefined, 'daily')).toBe(false);
  });

  it('starts with the running hour and with today', () => {
    const hours = parseForecast(Array.from({ length: 6 }, (_, hour) => ({ datetime: `2026-12-01T1${hour}:00:00Z`, temperature: hour })));
    expect(nextHours(hours, new Date('2026-12-01T12:40:00Z'), 2).map(entry => entry.temperature)).toEqual([2, 3]);
    const days = parseForecast(Array.from({ length: 5 }, (_, day) => ({ datetime: new Date(2026, 11, 1 + day, 12).toISOString(), temperature: day })));
    expect(nextDays(days, new Date(2026, 11, 3, 18), 8).map(entry => entry.temperature)).toEqual([2, 3, 4]);
  });

  it('reads midnight in UTC as that day in every time zone', () => {
    const entry = (iso: string) => ({ datetime: new Date(iso), condition: '', temperature: 1 });
    expect(forecastDay(entry('2026-12-03T00:00:00Z'))).toEqual(new Date(2026, 11, 3));
    expect(forecastDay({ ...entry(''), datetime: new Date(2026, 11, 3, 12, 0, 1) })).toEqual(new Date(2026, 11, 3));
  });

  it('places a day within the range of the week', () => {
    const days = parseForecast(raw);
    const range = temperatureRange(days)!;
    expect(range).toEqual({ min: 2, max: 10 });
    expect(rangeBar(days[0]!, range)).toEqual({ start: 25, width: 75 });
    expect(rangeBar(days[1]!, range)).toEqual({ start: 0, width: 75 });
    expect(rangeBar(days[0]!, { min: 5, max: 5 })).toEqual({ start: 0, width: 100 });
    const point = rangeBar({ datetime: new Date(), condition: '', temperature: 10 }, range);
    expect(point.start + point.width).toBeLessThanOrEqual(100);
    expect(temperatureRange([])).toBeUndefined();
  });

  it('follows the forecast until it is stopped', async () => {
    const stop = vi.fn();
    const subscribeMessage = vi.fn(async (callback: (message: object) => void) => { callback({ forecast: raw }); return stop; });
    const seen = vi.fn();
    const end = await subscribeForecast({ connection: { subscribeMessage } } as unknown as HomeAssistant, 'weather.home', 'daily', seen);
    expect(seen.mock.calls[0]![0]).toHaveLength(2);
    expect(subscribeMessage.mock.calls[0]![1 as never]).toEqual({ type: 'weather/subscribe_forecast', entity_id: 'weather.home', forecast_type: 'daily' });
    end();
    expect(stop).toHaveBeenCalled();
  });
});
