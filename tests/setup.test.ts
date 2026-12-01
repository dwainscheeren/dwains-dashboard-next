import { describe, expect, it } from 'vitest';
import { applySetup, canStoreSetup, isFreshDashboard, type SetupChoices } from '../src/utils/setup';

const choices: SetupChoices = { hiddenAreas: [], calendars: [], favorites: [], tapToggles: false, sensorGraphs: false };

describe('isFreshDashboard', () => {
  it('is only a dashboard nothing was chosen on', () => {
    expect(isFreshDashboard({ areas: [], settings: {}, favorites: [], device_admission: {} } as never)).toBe(true);
    expect(isFreshDashboard({ areas_display: { hidden: [] } } as never)).toBe(true);
    expect(isFreshDashboard({ settings: { show_time: false } } as never)).toBe(false);
    expect(isFreshDashboard({ favorites: ['light.a'] } as never)).toBe(false);
    expect(isFreshDashboard({ device_admission: { first_seen_devices: { a: 1 } } } as never)).toBe(false);
    expect(isFreshDashboard({ settings: { setup_done: true } } as never)).toBe(false);
    expect(isFreshDashboard(undefined)).toBe(false);
  });
});

describe('applySetup', () => {
  it('stores only what differs from the defaults', () => {
    expect(applySetup({ type: 'custom:dwains-dashboard-next' }, { ...choices, tileStyle: 'tinted' }))
      .toEqual({ type: 'custom:dwains-dashboard-next', settings: { setup_done: true } });
  });

  it('stores the choices', () => {
    expect(applySetup({}, {
      hiddenAreas: ['attic'], weather: 'weather.home', alarm: 'alarm_control_panel.home', calendars: ['calendar.a'],
      favorites: ['light.a'], tileStyle: 'bold', tapToggles: true, sensorGraphs: true,
    })).toEqual({
      settings: {
        setup_done: true, weather_entity_id: 'weather.home', alarm_entity_id: 'alarm_control_panel.home', show_alarm: true,
        calendars: ['calendar.a'], tile_active_style: 'bold', tile_tap_action: 'toggle', sensor_graphs: true,
      },
      areas_display: { hidden: ['attic'] },
      favorites: ['light.a'],
    });
  });

  it('only writes what was changed, and clears what was cleared', () => {
    const before = {
      settings: { show_time: false, tile_tap_action: 'toggle', sensor_graphs: true, weather_entity_id: 'weather.a', alarm_entity_id: 'alarm_control_panel.a', show_alarm: false, calendars: ['calendar.a'] },
      areas_display: { order: ['hall'], hidden: ['attic'] },
      favorites: ['light.a'],
      pages: [{ id: 'p' }],
    };
    const copy = structuredClone(before);
    const initial: SetupChoices = {
      hiddenAreas: ['attic'], weather: 'weather.a', alarm: 'alarm_control_panel.a', calendars: ['calendar.a'],
      favorites: ['light.a'], tapToggles: true, sensorGraphs: true,
    };
    // Nothing changed: an alarm chip that was turned off stays off, and what was changed elsewhere stays.
    const elsewhere = { ...before, favorites: ['light.a', 'light.new'] };
    expect(applySetup(elsewhere, structuredClone(initial), initial)).toEqual({ ...elsewhere, settings: { ...before.settings, setup_done: true } });
    expect(applySetup(before, choices, initial)).toEqual({
      settings: { show_time: false, setup_done: true },
      areas_display: { order: ['hall'] },
      pages: [{ id: 'p' }],
    });
    expect(before).toEqual(copy);
  });
});

describe('canStoreSetup', () => {
  it('is only for a dashboard that uses the strategy', () => {
    expect(canStoreSetup({ strategy: { type: 'custom:dwains-dashboard-next' } })).toBe(true);
    expect(canStoreSetup({ views: [] } as never)).toBe(false);
    expect(canStoreSetup({ strategy: {} })).toBe(false);
    expect(canStoreSetup({ strategy: { type: 'original-states' } })).toBe(false);
    expect(canStoreSetup(undefined)).toBe(false);
  });
});
