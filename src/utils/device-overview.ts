import type { HassEntity } from '../types/home-assistant';
import { isEntityActionAvailable } from './entity-availability';
import { isRoomActionEntityActive, TOGGLE_DOMAINS, getRoomAction } from './home-information';

export type DeviceFilter = 'all' | 'active' | 'unavailable';

/** Some devices report a low-battery contact instead of a percentage. */
export function isLowBattery(state: HassEntity): boolean {
  if (state.attributes.device_class !== 'battery') return false;
  if (state.entity_id.startsWith('binary_sensor.')) return state.state === 'on';
  if (!state.entity_id.startsWith('sensor.') || !state.state.trim()) return false;
  const unit = state.attributes.unit_of_measurement;
  if (unit && unit !== '%') return false;
  const level = Number(state.state);
  return level >= 0 && level <= 20;
}

export function activityKind(key: string) {
  if (TOGGLE_DOMAINS.has(key)) return 'on';
  if (key === 'cover' || ['binary_sensor.door', 'binary_sensor.window', 'binary_sensor.opening',
    'binary_sensor.garage_door'].includes(key)) return 'open';
  if (key === 'lock') return 'unlocked';
  if (key.startsWith('binary_sensor') || ['climate', 'media_player', 'vacuum', 'person', 'alarm_control_panel'].includes(key)) return 'active';
  return undefined;
}

export function isDeviceActive(key: string, entity?: HassEntity): boolean {
  if (!entity || !isEntityActionAvailable(entity)) return false;
  if (key === 'climate') return !['idle', 'off', 'unknown', 'unavailable'].includes(entity.attributes.hvac_action ?? entity.state);
  if (key === 'person') return entity.state === 'home';
  if (key === 'media_player') return ['playing', 'buffering'].includes(entity.state);
  if (key === 'vacuum') return ['cleaning', 'returning'].includes(entity.state);
  if (key === 'alarm_control_panel') return entity.state !== 'disarmed';
  return isRoomActionEntityActive(entity, key);
}

export function matchesDeviceFilter(mode: DeviceFilter, key: string, entity?: HassEntity): boolean {
  return mode === 'all' || (mode === 'active' ? isDeviceActive(key, entity) : !isEntityActionAvailable(entity));
}

/** Read the current states at the point of use, including after a confirmation dialog. */
export function liveRoomAction(domain: string, ids: string[], states: Record<string, HassEntity>) {
  const available = ids.filter(id => isEntityActionAvailable(states[id]));
  const active = available.filter(id => isRoomActionEntityActive(states[id], domain)).length;
  return getRoomAction(domain, active, available.length);
}
