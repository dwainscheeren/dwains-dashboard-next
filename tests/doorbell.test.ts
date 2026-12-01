import { describe, expect, it } from 'vitest';
import type { HassEntity } from '../src/types/home-assistant';
import { DoorbellWatcher, doorbellSeconds, isLikelyDoorbell, normalizeDoorbells, showsDoorbell } from '../src/utils/doorbell';

const NOW = Date.parse('2026-12-01T12:00:00Z');
const iso = (ms: number) => new Date(NOW + ms).toISOString();
const state = (entity_id: string, value: string, last_changed = iso(0)): HassEntity =>
  ({ entity_id, state: value, attributes: {}, last_changed }) as unknown as HassEntity;

const DOORBELL = { id: 'a', trigger: 'event.bell', camera: 'camera.door' };
const SENSOR = { id: 'b', trigger: 'binary_sensor.bell', camera: 'camera.door' };

/** Feeds the watcher one state after another and tells for which ones it rang. */
function rings(doorbell: typeof DOORBELL, ...steps: Array<HassEntity | undefined | 'offline' | number>): boolean[] {
  const watcher = new DoorbellWatcher();
  let now = NOW;
  let last: HassEntity | undefined;
  const result: boolean[] = [];
  for (const step of steps) {
    if (typeof step === 'number') {
      now += step;
      continue;
    }
    if (step !== 'offline') last = step;
    const states = last ? { [doorbell.trigger]: last } : {};
    result.push(watcher.update([doorbell], states, step !== 'offline', now).length > 0);
  }
  return result;
}
const press = (ms: number) => state('event.bell', iso(ms));
const sensor = (value: string, ms = 0) => state('binary_sensor.bell', value, iso(ms));

describe('DoorbellWatcher', () => {
  it('rings when a sensor turns on', () => {
    expect(rings(SENSOR, sensor('off'), sensor('on'), sensor('on'), sensor('off'), sensor('on'))).toEqual([false, true, false, false, true]);
  });

  it('does not ring for what is there when the page opens', () => {
    expect(rings(SENSOR, sensor('on'))).toEqual([false]);
    expect(rings(DOORBELL, press(-500))).toEqual([false]);
    expect(rings(DOORBELL, undefined, press(-500), press(-100))).toEqual([false, true, true]);
  });

  it('does not ring when a sensor comes back', () => {
    expect(rings(SENSOR, sensor('off'), sensor('unavailable'), sensor('on'))).toEqual([false, false, false]);
  });

  it('rings for every new press of an event or button', () => {
    expect(rings(DOORBELL, press(-90_000), press(-500), press(-500), press(-100))).toEqual([false, true, false, true]);
    expect(rings(DOORBELL, state('event.bell', 'unknown'), press(-500))).toEqual([false, true]);
  });

  it('rings when a battery doorbell comes back with a new press, not with the old one', () => {
    const gone = state('event.bell', 'unavailable');
    expect(rings(DOORBELL, press(-90_000), gone, press(-1000))).toEqual([false, false, true]);
    expect(rings(DOORBELL, press(-90_000), gone, press(-90_000))).toEqual([false, false, false]);
    expect(rings(DOORBELL, press(-9_000_000), gone, press(-900_000))).toEqual([false, false, false]);
  });

  it('does not depend on the clock of this device', () => {
    expect(rings(DOORBELL, press(-9_000_000), press(-900_000))).toEqual([false, true]);
    expect(rings(DOORBELL, press(0), press(900_000))).toEqual([false, true]);
  });

  it('only rings for a recent press after a reconnect', () => {
    expect(rings(DOORBELL, press(-9_000_000), 'offline', press(-9_000_000), press(-900_000))).toEqual([false, false, false, false]);
    expect(rings(DOORBELL, press(-9_000_000), 'offline', press(-9_000_000), press(-1000))).toEqual([false, false, false, true]);
    expect(rings(DOORBELL, press(-9_000_000), 'offline', press(-9_000_000), 60_000, press(-900_000))).toEqual([false, false, false, true]);
    expect(rings(SENSOR, sensor('off'), 'offline', sensor('on', -900_000))).toEqual([false, false, false]);
  });

  it('starts again for another connection', () => {
    const watcher = new DoorbellWatcher();
    watcher.update([DOORBELL], { 'event.bell': press(-90_000) }, true, NOW);
    watcher.reset();
    expect(watcher.update([DOORBELL], { 'event.bell': press(-500) }, true, NOW)).toEqual([]);
  });

  it('tells every doorbell with the same trigger', () => {
    const second = { ...DOORBELL, id: 'c', camera: 'camera.garden' };
    const watcher = new DoorbellWatcher();
    watcher.update([DOORBELL, second], { 'event.bell': press(-90_000) }, true, NOW);
    expect(watcher.update([DOORBELL, second], { 'event.bell': press(-500) }, true, NOW)).toEqual([DOORBELL, second]);
  });
});

describe('doorbell settings', () => {
  const bell = { id: 'a', trigger: 'event.bell', camera: 'camera.door' };

  it('keeps complete doorbells once', () => {
    expect(normalizeDoorbells([bell, bell, { id: 'b', trigger: 'light.x', camera: 'camera.door' }, { id: 'c', trigger: 'event.x', camera: 'light.y' }, null]))
      .toEqual([bell]);
    expect(normalizeDoorbells(undefined)).toEqual([]);
    expect(normalizeDoorbells([{ ...bell, name: '  Front  ' }])).toEqual([{ ...bell, name: 'Front' }]);
  });

  it('follows the device and time settings', () => {
    expect(showsDoorbell({}, false)).toBe(true);
    expect(showsDoorbell({ doorbell_devices: 'wall_tablets' }, false)).toBe(false);
    expect(showsDoorbell({ doorbell_devices: 'wall_tablets' }, true)).toBe(true);
    expect(doorbellSeconds({ doorbell_seconds: 60 })).toBe(60);
    expect(doorbellSeconds({ doorbell_seconds: 7 })).toBe(30);
  });

  it('recognizes likely doorbells', () => {
    expect(isLikelyDoorbell({ ...state('event.front', ''), attributes: { device_class: 'doorbell' } } as HassEntity)).toBe(true);
    expect(isLikelyDoorbell(state('binary_sensor.voordeur_deurbel', 'off'))).toBe(true);
    expect(isLikelyDoorbell(state('binary_sensor.hall_motion', 'off'))).toBe(false);
  });
});
