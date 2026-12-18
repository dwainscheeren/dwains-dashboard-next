import { describe, expect, it } from 'vitest';
import type { DwainsDashboardConfig } from '../src/types/strategy';
import { buildAirAdvice, createAirAdviceCache, homeAirAdvice, isAirMeasurement } from '../src/utils/air-advice';
import { entityState, hassWithStates } from './helpers';

const areas = [
  { area_id: 'kitchen', name: 'Kitchen', picture: null, icon: null },
  { area_id: 'bath', name: 'Bathroom', picture: null, icon: null },
];
const config: DwainsDashboardConfig = { type: 'custom:dwains-dashboard-next', areas, settings: { air_advice_enabled: true } };
const assigned = (ids: string[], area_id = 'kitchen') =>
  Object.fromEntries(ids.map(id => [id, { area_id }]));
const co2 = (value: string, id = 'sensor.any_brand_co2') =>
  entityState(id, value, { device_class: 'carbon_dioxide', unit_of_measurement: 'ppm' });
const temperature = entityState('sensor.temperature', '68', { device_class: 'temperature', unit_of_measurement: '°F' });
const moisture = entityState('sensor.moisture', '70', { device_class: 'humidity', unit_of_measurement: '%' });
const climate = (outsideHumidity: number) => entityState('weather.home', 'cloudy',
  { temperature: 50, temperature_unit: '°F', humidity: outsideHumidity });
const shopEntity = (area: string, status: string, extra = {}) => entityState(`sensor.${area}_renamed`, status, {
  device_class: 'enum', home_assistant_area_id: area, advice_room_id: `shs-${area}`, ...extra,
});
const shopRegistry = (areas: string[]) => Object.fromEntries(areas.map(area => [
  `sensor.${area}_renamed`, { platform: 'smarthomeshop', translation_key: 'air_advice' },
]));

describe('room air advice', () => {
  it('reuses readings between unrelated changes and invalidates for CO2, weather and visibility', () => {
    const cached = createAirAdviceCache();
    const sensor = co2('1400');
    const hass = hassWithStates([sensor], { entities: assigned([sensor.entity_id]) });
    const first = cached(hass, config);
    expect(first[0]?.basic).toBe('co2');
    const lit = { ...hass, states: { ...hass.states, 'light.kitchen': entityState('light.kitchen', 'on') } };
    expect(cached(lit, config)).toBe(first);
    const fresh = { ...lit, states: { ...lit.states, [sensor.entity_id]: co2('700') } };
    const next = cached(fresh, config);
    expect(next).not.toBe(first);
    expect(next[0]?.basic).not.toBe('co2');
    const outside = climate(70);
    expect(cached(fresh, config, outside)).not.toBe(next);
    expect(cached(fresh, { ...config, areas_display: { hidden: ['kitchen'] } }, outside)
      .some(room => room.area.area_id === 'kitchen')).toBe(false);
  });

  it('detects an added or removed SmartHomeShop reading and timer updates', () => {
    const cached = createAirAdviceCache();
    const hass = hassWithStates([], { entities: shopRegistry(['kitchen']) });
    const blank = cached(hass, config);
    const withShop = (remaining: number) => ({ ...hass, states: {
      'sensor.kitchen_renamed': shopEntity('kitchen', 'airing', { remaining_minutes: remaining }),
    } });
    const started = cached(withShop(10), config);
    expect(started).not.toBe(blank);
    expect(cached(withShop(8), config)).not.toBe(started);
    expect(cached(hass, config)).toEqual(blank);
  });
  it('is opt-in and accepts a CO2 sensor regardless of its platform', () => {
    const sensor = co2('1250');
    const hass = hassWithStates([sensor], { entities: assigned([sensor.entity_id]) });
    expect(buildAirAdvice(hass, { ...config, settings: {} })).toEqual([]);
    expect(homeAirAdvice(buildAirAdvice(hass, config)).map(room => room.basic)).toEqual(['co2']);
  });

  it('uses the area of its device and respects an explicit choice', () => {
    const active = co2('1500');
    const chosen = entityState('sensor.manual_carbon_dioxide', '750', { unit_of_measurement: 'ppm' });
    const hass = hassWithStates([active, chosen], {
      entities: { [active.entity_id]: { device_id: 'air-meter' } },
      devices: { 'air-meter': { area_id: 'kitchen' } },
    });
    expect(buildAirAdvice(hass, config)[0]?.basic).toBe('co2');
    const edited = { ...config, areas_options: { kitchen: { air_advice: { co2: chosen.entity_id } } } };
    expect(buildAirAdvice(hass, edited)[0]).toMatchObject({ basic: 'normal', readings: { co2: chosen } });
    expect(homeAirAdvice(buildAirAdvice(hass, edited))).toEqual([]);
  });

  it('does not use a CO sensor for CO2 or silently switch an unavailable override', () => {
    const sensor = co2('unavailable');
    const monoxide = entityState('sensor.co', '1800', { device_class: 'carbon_monoxide', unit_of_measurement: 'ppm' });
    const hass = hassWithStates([sensor, monoxide, co2('1500', 'sensor.spare')], {
      entities: assigned([sensor.entity_id, monoxide.entity_id, 'sensor.spare']),
    });
    expect(isAirMeasurement(monoxide, 'co2', true)).toBe(false);
    const edited = { ...config, areas_options: { kitchen: { air_advice: { co2: sensor.entity_id } } } };
    expect(buildAirAdvice(hass, edited)[0]?.basic).toBe('no_readings');
  });

  it('compares moisture at the same temperature and stays factual when outdoor data is missing', () => {
    const hass = hassWithStates([temperature, moisture], { entities: assigned([temperature.entity_id, moisture.entity_id]) });
    expect(buildAirAdvice(hass, config)[0]?.basic).toBe('high_humidity');
    expect(buildAirAdvice(hass, config, climate(95))[0]?.basic).toBe('dry_out');
    const warmWeather = entityState('weather.home', 'rainy', { temperature: 75, temperature_unit: '°F', humidity: 95 });
    expect(buildAirAdvice(hass, config, warmWeather)[0]?.basic).toBe('high_humidity');
  });

  it('keeps hidden and outdoor rooms out of the advice', () => {
    const sensor = co2('1600');
    const hass = hassWithStates([sensor], { entities: assigned([sensor.entity_id]) });
    expect(buildAirAdvice(hass, { ...config, viewer: { hidden_areas: ['kitchen'], hidden_entities: [] } })).toEqual([]);
    expect(buildAirAdvice(hass, { ...config, settings: { ...config.settings, home_outdoor_climate_areas: ['kitchen'] } })).toEqual([]);
    expect(homeAirAdvice(buildAirAdvice(hass, { ...config, viewer: { hidden_areas: [], hidden_entities: [sensor.entity_id] } }))).toEqual([]);
  });

  it('shows a single plan for shared windows while keeping the detail of each room', () => {
    const peers = ['shs-bath', 'shs-kitchen'];
    const bath = shopEntity('bath', 'air', { shared_room_ids: peers, via_room_ids: ['shs-kitchen'], shared_minutes: 9 });
    const kitchen = shopEntity('kitchen', 'window_needed', { shared_room_ids: [...peers].reverse(), has_window: true, shared_minutes: 9 });
    const hass = hassWithStates([bath, kitchen], { entities: shopRegistry(['bath', 'kitchen']) });
    const rooms = buildAirAdvice(hass, config);
    expect(rooms.find(room => room.area.area_id === 'bath')?.shop).toMatchObject({ via: ['shs-kitchen'], minutes: 9 });
    expect(homeAirAdvice(rooms).map(room => room.area.area_id)).toEqual(['kitchen']);
  });

  it('keeps a pause or good advanced reading in charge and falls back when the provider is unavailable', () => {
    const sensor = co2('1600');
    const entities = { ...assigned([sensor.entity_id]), ...shopRegistry(['kitchen']) };
    for (const state of ['ok', 'paused']) {
      const room = buildAirAdvice(hassWithStates([sensor, shopEntity('kitchen', state)], { entities }), config)[0];
      expect(room?.shop?.state).toBe(state);
      expect(room?.priority).toBe(0);
    }
    const room = buildAirAdvice(hassWithStates([sensor, shopEntity('kitchen', 'unavailable')], { entities }), config)[0];
    expect(room?.shop).toBeUndefined();
    expect(room?.basic).toBe('co2');
  });

  it('preserves zero remaining time and ignores forged provider attributes on other brands', () => {
    const airing = shopEntity('kitchen', 'aired_enough', {
      airing_started: '2026-12-05T13:00:00Z', airing_remaining_minutes: 0, airing_planned_minutes: 8,
      measurements: { co2: 780, humidity: 48, temperature_celsius: 21.3 },
    });
    expect(buildAirAdvice(hassWithStates([airing], { entities: assigned([airing.entity_id]) }), config)).toEqual([]);
    const hass = hassWithStates([airing], { entities: shopRegistry(['kitchen']) });
    expect(buildAirAdvice(hass, config)[0]?.shop).toMatchObject({
      remaining: 0, minutes: 8, started: true, readings: { co2: 780, humidity: 48, temperature: 21.3 },
    });
  });
});
