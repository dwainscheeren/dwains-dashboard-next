import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { AirAdviceAreaOptions, AreaConfig, DwainsDashboardConfig } from '../types/strategy';
import { getAreaHiddenEntityIdSet, getViewerHiddenAreaIdSet, isHiddenForViewer, resolveStatusEntityAreaId } from './entity-lookups';
import { getEntityRegistry } from './entity-registry';
import { hasRelevantStateChange } from './state-relevance';
import { getDomainStates } from './state-index';

export const AIR_SENSOR_METRICS = ['co2', 'humidity', 'temperature'] as const;
export type AirSensorMetric = typeof AIR_SENSOR_METRICS[number];
export const CO2_ADVICE_THRESHOLD = 1200;
export const HUMIDITY_ADVICE_THRESHOLD = 65;

const DEVICE_CLASSES: Record<AirSensorMetric, string> = {
  co2: 'carbon_dioxide', humidity: 'humidity', temperature: 'temperature',
};
const BASIC_PRIORITIES = { co2: 4, dry_out: 3, high_humidity: 1, cool: 2, normal: 0 };
const SHOP_PRIORITIES: Record<string, number> = {
  close_window: 7, time_to_close: 7, check_window: 7, aired_enough: 6, airing_time_over: 6,
  cool_enough: 6, air: 5, air_briefly: 5, window_needed: 5, airing: 4,
  wait: 0, keep_closed: 0, warming_up: 0, paused: 0, air_when_cooler: 0, co2_fine: 0, ok: 0,
};

export type AirAdviceAction = 'mark_aired' | 'snooze' | 'end_airing';

export interface RoomAirAdvice {
  area: AreaConfig;
  basic?: keyof typeof BASIC_PRIORITIES | 'no_readings' | 'temperature_only';
  readings: Partial<Record<AirSensorMetric, HassEntity>>;
  shop?: {
    entityId: string;
    roomId?: string;
    state: string;
    reason?: string;
    minutes?: number;
    remaining?: number;
    started: boolean;
    via: string[];
    shared: string[];
    routeDoors: number;
    hasWindow: boolean;
    readings: Partial<Record<AirSensorMetric, number>>;
  };
  priority: number;
}

function numeric(value: unknown): number | undefined {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function amount(value: unknown): number | undefined {
  const number = numeric(value);
  return number !== undefined && number >= 0 ? number : undefined;
}

function textList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && id !== '') : [];
}

function celsius(value: number | undefined, unit: unknown): number | undefined {
  if (value === undefined) return undefined;
  if (unit === '°F') return (value - 32) * 5 / 9;
  return unit === '°C' ? value : undefined;
}

/** Template sensors without a device class can be selected explicitly by unit. */
export function isAirMeasurement(state: HassEntity, metric: AirSensorMetric, manual = false): boolean {
  if (!state.entity_id.startsWith('sensor.')) return false;
  const { device_class: deviceClass, unit_of_measurement: unit } = state.attributes;
  if (deviceClass) return deviceClass === DEVICE_CLASSES[metric];
  if (!manual) return false;
  if (metric === 'temperature') return unit === '°C' || unit === '°F';
  return unit === (metric === 'co2' ? 'ppm' : '%');
}

export function airMeasurementArea(hass: HomeAssistant, config: DwainsDashboardConfig, entityId: string) {
  const entry = getEntityRegistry(hass)[entityId];
  return resolveStatusEntityAreaId(hass, config, entityId)
    || (entry?.device_id ? hass.devices?.[entry.device_id]?.area_id : undefined);
}

function reading(state: HassEntity | undefined, metric: AirSensorMetric): number | undefined {
  if (!state) return undefined;
  const value = numeric(state.state);
  if (metric === 'temperature') return celsius(value, state.attributes.unit_of_measurement);
  if (value === undefined || value < 0 || (metric === 'humidity' && value > 100)) return undefined;
  return value;
}

/** Vapour pressure at the measured temperature. At the same temperature a
 * lower vapour pressure means lower relative humidity. */
function vapourPressure(temperature: number, humidity: number): number {
  return humidity * Math.exp(17.62 * temperature / (243.12 + temperature));
}

function basicAdvice(readings: RoomAirAdvice['readings'], weather?: HassEntity): keyof typeof BASIC_PRIORITIES | undefined {
  const co2 = reading(readings.co2, 'co2');
  const humidity = reading(readings.humidity, 'humidity');
  const temperature = reading(readings.temperature, 'temperature');
  const outdoor = weather && !['unknown', 'unavailable'].includes(weather.state) ? weather.attributes : undefined;
  const outsideTemperature = celsius(numeric(outdoor?.temperature), outdoor?.temperature_unit);
  const outsideHumidity = numeric(outdoor?.humidity);
  if (co2 !== undefined && co2 >= CO2_ADVICE_THRESHOLD) return 'co2';
  if (humidity !== undefined && humidity >= HUMIDITY_ADVICE_THRESHOLD) {
    if (temperature !== undefined && outsideTemperature !== undefined
        && outsideHumidity !== undefined && outsideHumidity >= 0 && outsideHumidity <= 100
        && vapourPressure(outsideTemperature, outsideHumidity) < 0.9 * vapourPressure(temperature, humidity)) {
      return 'dry_out';
    }
    return 'high_humidity';
  }
  if (temperature !== undefined && temperature >= 26 && outsideTemperature !== undefined
      && temperature - outsideTemperature >= 2) return 'cool';
  if (co2 !== undefined || humidity !== undefined) return 'normal';
  return undefined;
}

export function isSmartHomeShopAdvice(state: HassEntity, hass: HomeAssistant): boolean {
  const entry = getEntityRegistry(hass)[state.entity_id];
  return state.entity_id.startsWith('sensor.') && entry?.platform === 'smarthomeshop'
    && (entry.translation_key === 'air_advice' || typeof state.attributes.advice_room_id === 'string');
}

export function smartHomeShopAdviceArea(state: HassEntity, hass: HomeAssistant, config: DwainsDashboardConfig) {
  const linkedArea = state.attributes.home_assistant_area_id;
  return typeof linkedArea === 'string' && linkedArea ? linkedArea : airMeasurementArea(hass, config, state.entity_id);
}

function shopAdvice(state: HassEntity): RoomAirAdvice['shop'] {
  if (!Object.prototype.hasOwnProperty.call(SHOP_PRIORITIES, state.state)) return undefined;
  const attrs = state.attributes;
  return {
    entityId: state.entity_id,
    roomId: typeof attrs.advice_room_id === 'string' && attrs.advice_room_id ? attrs.advice_room_id : undefined,
    state: state.state,
    reason: typeof attrs.reason === 'string' ? attrs.reason : undefined,
    minutes: amount(attrs.airing_planned_minutes ?? attrs.shared_minutes ?? attrs.minutes),
    remaining: amount(attrs.airing_remaining_minutes),
    started: Boolean(attrs.airing_started),
    via: textList(attrs.via_room_ids),
    shared: textList(attrs.shared_room_ids),
    routeDoors: amount(attrs.route_doors) ?? 0,
    hasWindow: attrs.has_window === true,
    readings: {
      co2: amount(attrs.measurements?.co2),
      humidity: amount(attrs.measurements?.humidity),
      temperature: numeric(attrs.measurements?.temperature_celsius),
    },
  };
}

/** Per dashboard instance. A light or media update need not rebuild every room. */
export function createAirAdviceCache() {
  let last: {
    states: HomeAssistant['states'];
    registry: ReturnType<typeof getEntityRegistry>;
    devices: HomeAssistant['devices'];
    config: DwainsDashboardConfig;
    weather?: HassEntity;
    rooms: RoomAirAdvice[];
  } | undefined;

  return (hass: HomeAssistant, config: DwainsDashboardConfig, weather?: HassEntity): RoomAirAdvice[] => {
    const registry = getEntityRegistry(hass);
    const { states, devices } = hass;
    if (last && last.config === config && last.registry === registry && last.devices === devices &&
        last.weather === weather && !hasRelevantStateChange(last.states, states, (_id, before, after) =>
          isAirAdviceStateChange(before) || isAirAdviceStateChange(after))) {
      last.states = states;
      return last.rooms;
    }
    const rooms = buildAirAdvice(hass, config, weather);
    last = { states, registry, devices, config, weather, rooms };
    return rooms;
  };
}

export function buildAirAdvice(
  hass: HomeAssistant, config: DwainsDashboardConfig, weather?: HassEntity
): RoomAirAdvice[] {
  if (config.settings?.air_advice_enabled !== true) return [];
  const registry = getEntityRegistry(hass);
  const hiddenAreas = new Set([
    ...getViewerHiddenAreaIdSet(config),
    ...(config.areas_display?.hidden || []),
    ...(config.settings.home_outdoor_climate_areas || []),
  ]);
  const areas = new Map((config.areas || []).filter(area => !hiddenAreas.has(area.area_id)).map(area => [area.area_id, area]));
  const usable = (entityId: string, areaId: string) => !registry[entityId]?.hidden_by
    && !registry[entityId]?.disabled_by
    && !getAreaHiddenEntityIdSet(config, areaId).has(entityId)
    && !isHiddenForViewer(hass, config, entityId);

  const automatic = new Map<string, RoomAirAdvice['readings']>();
  const shop = new Map<string, HassEntity[]>();
  for (const state of getDomainStates(hass.states, 'sensor')) {
    const entry = registry[state.entity_id];
    const isShop = isSmartHomeShopAdvice(state, hass);
    const metric = AIR_SENSOR_METRICS.find(kind => isAirMeasurement(state, kind));
    if (!metric && !isShop) continue;
    const areaId = isShop ? smartHomeShopAdviceArea(state, hass, config) : airMeasurementArea(hass, config, state.entity_id);
    if (!areaId || !areas.has(areaId) || !usable(state.entity_id, areaId)) continue;
    if (isShop) {
      const candidates = shop.get(areaId) || [];
      candidates.push(state);
      shop.set(areaId, candidates);
    }
    if (!metric || entry?.entity_category === 'diagnostic' || entry?.entity_category === 'config') continue;
    const readings = automatic.get(areaId) || {};
    const previous = readings[metric];
    // Prefer a usable reading, with entity ID as a stable tie breaker.
    const rank = Number(reading(state, metric) !== undefined);
    const previousRank = Number(reading(previous, metric) !== undefined);
    if (!previous || rank > previousRank || (rank === previousRank && state.entity_id < previous.entity_id)) {
      readings[metric] = state;
      automatic.set(areaId, readings);
    }
  }

  return Array.from(areas.values()).flatMap(area => {
    const areaId = area.area_id;
    const options: AirAdviceAreaOptions | undefined = config.areas_options?.[areaId]?.air_advice;
    if (options?.enabled === false) return [];
    const readings: RoomAirAdvice['readings'] = {};
    let configured = false;
    for (const metric of AIR_SENSOR_METRICS) {
      const chosen = options?.[metric];
      const areaSensor = metric === 'co2' ? undefined : area[`${metric}_entity_id`];
      const state = chosen ? hass.states[chosen] :
        (areaSensor && hass.states[areaSensor]) || automatic.get(areaId)?.[metric];
      configured ||= Boolean(chosen || state);
      if (state && usable(state.entity_id, areaId) && isAirMeasurement(state, metric, Boolean(chosen || areaSensor))
          && reading(state, metric) !== undefined) readings[metric] = state;
      else if (!chosen) {
        const fallback = automatic.get(areaId)?.[metric];
        if (reading(fallback, metric) !== undefined) readings[metric] = fallback;
      }
    }
    const candidates = shop.get(areaId) || [];
    const source = options?.shop_entity ? candidates.find(item => item.entity_id === options.shop_entity)
      : candidates.length === 1 ? candidates[0] : undefined;
    const extended = source ? shopAdvice(source) : undefined;
    const basic = basicAdvice(readings, weather) ?? (readings.temperature ? 'temperature_only'
      : configured || source ? 'no_readings' : undefined);
    if (!basic && !extended && !Object.keys(readings).length) return [];
    return [{
      area, basic, readings, shop: extended,
      priority: extended ? SHOP_PRIORITIES[extended.state]! : basic && basic in BASIC_PRIORITIES ? BASIC_PRIORITIES[basic as keyof typeof BASIC_PRIORITIES] : 0,
    }];
  });
}

export function homeAirAdvice(rooms: readonly RoomAirAdvice[]): RoomAirAdvice[] {
  const active = rooms.filter(room => room.priority > 0);
  const groups = new Map<string, RoomAirAdvice>();
  for (const room of active) {
    const shop = room.shop;
    const key = shop
      ? JSON.stringify(['shop', ...(shop.shared.length ? [...new Set(shop.shared)].sort()
        : [shop.via.length === 1 ? shop.via[0] : shop.roomId ?? room.area.area_id])])
      : JSON.stringify(['basic', room.area.area_id]);
    const current = groups.get(key);
    if (!current || room.priority > current.priority
        || (room.priority === current.priority && shop?.hasWindow && !current.shop?.hasWindow)) groups.set(key, room);
  }
  return [...groups.values()].sort((a, b) => b.priority - a.priority);
}

export function isAirAdviceStateChange(state: HassEntity | undefined): boolean {
  return Boolean(state && (typeof state.attributes.advice_room_id === 'string'
    || AIR_SENSOR_METRICS.some(metric => isAirMeasurement(state, metric, true))
    || (state.entity_id.startsWith('sensor.') && Object.prototype.hasOwnProperty.call(SHOP_PRIORITIES, state.state))));
}
