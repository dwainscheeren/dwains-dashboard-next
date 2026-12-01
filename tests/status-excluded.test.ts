import { describe, expect, it } from 'vitest';
import type { DwainsDashboardConfig } from '../src/types/strategy';
import type { HomeAssistant } from '../src/types/home-assistant';
import { getAreaData } from '../src/utils/area';

const entity = (entity_id: string) => ({ entity_id, area_id: 'hall', device_id: null });
const state = (entity_id: string, value: string, attributes: object = {}) => ({
  entity_id, state: value, attributes, last_changed: '', last_updated: '', context: { id: '' },
});

const hass = {
  language: 'en',
  localize: () => '',
  areas: { hall: { area_id: 'hall', name: 'Hall' } },
  devices: {},
  entities: {},
  states: {
    'light.hall': state('light.hall', 'on'),
    'light.night': state('light.night', 'on'),
    'binary_sensor.door': state('binary_sensor.door', 'on', { device_class: 'door' }),
  },
} as unknown as HomeAssistant;

const area = { area_id: 'hall', name: 'Hall' };
const entities = Object.keys(hass.states).map(entity);
const data = (excluded?: string[]) => getAreaData(area as never, hass, entities as never, {
  areas: [area], entities, settings: excluded ? { status_excluded_entities: excluded } : {},
} as unknown as DwainsDashboardConfig);

describe('entities left out of the status', () => {
  it('do not count in the badges of the room', () => {
    expect(data().domains!.light).toMatchObject({ on: 2 });
    expect(data().alerts!.map(alert => alert.entity_id)).toEqual(['binary_sensor.door']);
    const excluded = data(['light.night', 'binary_sensor.door']);
    expect(excluded.domains!.light).toMatchObject({ on: 1 });
    expect(excluded.alerts).toEqual([]);
  });

  it('a list that is stored wrong does not break the dashboard', () => {
    expect(data('light.night' as never).domains!.light).toMatchObject({ on: 2 });
  });

  it('count again as soon as the setting changes', () => {
    expect(data(['light.night', 'light.hall']).domains!.light?.on ?? 0).toBe(0);
    expect(data([]).domains!.light).toMatchObject({ on: 2 });
  });
});
