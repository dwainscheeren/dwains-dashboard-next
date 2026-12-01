import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HassEntity, HomeAssistant } from '../src/types/home-assistant';
import { bucketHistory, clearSensorHistory, hasSensorGraph, parseHistory, parseStatistics, sensorSparkline, sparklinePaths } from '../src/utils/sensor-history';

const sensor = (state: string, attributes: object, entity_id = 'sensor.a') => ({ entity_id, state, attributes }) as unknown as HassEntity;

describe('hasSensorGraph', () => {
  it('draws measurements', () => {
    expect(hasSensorGraph(sensor('20.1', { unit_of_measurement: '°C', state_class: 'measurement' }))).toBe(true);
    expect(hasSensorGraph(sensor('0', { unit_of_measurement: 'W' }))).toBe(true);
  });

  it('leaves out texts, times, counters and other domains', () => {
    expect(hasSensorGraph(sensor('warm', { unit_of_measurement: '°C' }))).toBe(false);
    expect(hasSensorGraph(sensor('20', {}))).toBe(false);
    expect(hasSensorGraph(sensor('900', { unit_of_measurement: 'kWh', state_class: 'total_increasing' }))).toBe(false);
    expect(hasSensorGraph(sensor('5', { unit_of_measurement: 'min', device_class: 'duration' }))).toBe(false);
    expect(hasSensorGraph(sensor('20', { unit_of_measurement: '%' }, 'number.a'))).toBe(false);
    expect(hasSensorGraph(sensor('unavailable', { unit_of_measurement: '%' }))).toBe(false);
    expect(hasSensorGraph(undefined)).toBe(false);
  });
});

describe('sparkline', () => {
  it('reads compressed states and skips what is not a number', () => {
    expect(parseHistory([{ s: '3', lu: 2 }, { s: 'unknown', lu: 3 }, { s: '1', lc: 1 }, {}, { s: '', lu: 5 }])).toEqual([{ time: 1000, value: 1 }, { time: 2000, value: 3 }]);
    expect(parseHistory(undefined)).toEqual([]);
  });

  it('reads averages and skips hours without one', () => {
    expect(parseStatistics([{ start: 2000, mean: 5 }, { start: 1000, mean: 4 }, { start: 3000, mean: null }, { mean: 1 }, {}]))
      .toEqual([{ time: 1000, value: 4 }, { time: 2000, value: 5 }]);
    expect(parseStatistics([{ start: '1970-01-01T00:00:01Z', mean: 4 }])).toEqual([{ time: 1000, value: 4 }]);
    expect(parseStatistics(undefined)).toEqual([]);
  });

  it('averages per slot and keeps the last value in between', () => {
    const points = [{ time: -5, value: 10 }, { time: 25, value: 20 }, { time: 26, value: 30 }, { time: 80, value: 5 }];
    expect(bucketHistory(points, 0, 100, 4)).toEqual([10, 25, 25, 5]);
    expect(bucketHistory([{ time: 60, value: 1 }], 0, 100, 4)).toEqual([1, 1]);
    expect(bucketHistory([], 0, 100, 4)).toEqual([]);
  });

  it('stays inside the box', () => {
    const paths = sparklinePaths([1, 5, 3], 100, 40, 2)!;
    expect(paths.line.startsWith('M0,38')).toBe(true);
    expect(paths.line).toContain('50,2');
    expect(paths.area.endsWith('L100,40 L0,40 Z')).toBe(true);
    expect(sparklinePaths([4, 4], 100, 40)!.line).toContain('M0,20');
    expect(sparklinePaths([0, 0], 100, 40)!.line).toContain('M0,20');
    expect(sparklinePaths([4], 100, 40)).toBeUndefined();
  });

  it('keeps noise small', () => {
    const heights = (values: number[]) => sparklinePaths(values, 100, 40, 2)!.line.match(/M0,([\d.]+).*,([\d.]+)$/)!.slice(1).map(Number);
    const [from, to] = heights([21, 21.1]);
    expect(from! - to!).toBeLessThan(10);
    expect((from! + to!) / 2).toBeCloseTo(20);
    expect(heights([18, 22])).toEqual([38, 2]);
  });
});

describe('sensorSparkline', () => {
  beforeEach(() => {
    clearSensorHistory();
    vi.useFakeTimers();
  });

  it('asks for all sensors in view in one request', async () => {
    const now = Date.now() / 1000;
    const callWS = vi.fn(async () => ({ 'sensor.a': [{ s: '1', lu: now - 80_000 }, { s: '2', lu: now - 100 }], 'sensor.b': [] }));
    const hass = { callWS } as unknown as HomeAssistant;
    expect(sensorSparkline(hass, 'sensor.a')).toBeUndefined();
    expect(sensorSparkline(hass, 'sensor.b')).toBeUndefined();
    await vi.advanceTimersByTimeAsync(100);
    expect(callWS).toHaveBeenCalledTimes(1);
    expect((callWS.mock.calls as any)[0][0].entity_ids).toEqual(['sensor.a', 'sensor.b']);
    expect(sensorSparkline(hass, 'sensor.a')?.line).toContain('M0,');
    expect(sensorSparkline(hass, 'sensor.b')).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1000);
    expect(callWS).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('uses the averages of the recorder, and the readings when there are none', async () => {
    const now = Date.now();
    const callWS = vi.fn(async (message: any) => message.type === 'recorder/statistics_during_period'
      ? { 'sensor.a': [{ start: now - 7_200_000, mean: 1 }, { start: now - 3_600_000, mean: 2 }], 'sensor.new': [] }
      : { 'sensor.new': [{ s: '1', lu: now / 1000 - 80_000 }, { s: '3', lu: now / 1000 - 100 }], 'sensor.b': [] });
    const measured = { attributes: { state_class: 'measurement' } };
    const hass = { callWS, states: { 'sensor.a': measured, 'sensor.new': measured, 'sensor.b': { attributes: {} } } } as unknown as HomeAssistant;
    ['sensor.a', 'sensor.new', 'sensor.b'].forEach(id => sensorSparkline(hass, id));
    await vi.advanceTimersByTimeAsync(100);
    expect(callWS.mock.calls.map(([message]) => message.statistic_ids ?? message.entity_ids)).toEqual([
      ['sensor.a', 'sensor.new'], ['sensor.new', 'sensor.b'],
    ]);
    expect(sensorSparkline(hass, 'sensor.a')).toBeDefined();
    expect(sensorSparkline(hass, 'sensor.new')).toBeDefined();
    vi.useRealTimers();
  });

  it('does not break without a recorder', async () => {
    const hass = { callWS: vi.fn(async () => { throw new Error('unknown command'); }) } as unknown as HomeAssistant;
    sensorSparkline(hass, 'sensor.a');
    await vi.advanceTimersByTimeAsync(100);
    expect(sensorSparkline(hass, 'sensor.a')).toBeUndefined();
    vi.useRealTimers();
  });
});
