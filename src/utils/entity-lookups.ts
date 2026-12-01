import type { HomeAssistant } from '../types/home-assistant';
import type { AreaConfig, AreaOptions, AreasDisplay, DeviceConfig, DwainsDashboardConfig, EntityConfig } from '../types/strategy';
import { getEntityRegistry } from './entity-registry';

// Lookup tables derived from the dashboard config. Home Assistant sets `hass`
// on every state change, while the config only changes when the registries or
// the dashboard settings change. Building these once per config object turns
// the per-state `Array.find` / `includes` calls into constant time lookups.
//
// Every table is cached on the identity of the config part it is built from,
// so a new config object (the config is always replaced, never mutated) simply
// produces new tables.

const EMPTY_SET: ReadonlySet<string> = new Set<string>();

function memoByIdentity<K extends object, V>(build: (key: K) => V): (key: K | null | undefined, fallback: V) => V {
  const cache = new WeakMap<K, V>();
  return (key, fallback) => {
    // Stored by hand, a list can be anything.
    if (!key || typeof key !== 'object') return fallback;
    let value = cache.get(key);
    if (value === undefined) {
      value = build(key);
      cache.set(key, value);
    }
    return value;
  };
}

/** First match wins, like `Array.prototype.find`. */
function firstById<T, K extends keyof T>(items: readonly T[], idKey: K): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    const id = item?.[idKey] as unknown as string;
    if (id !== undefined && id !== null && !map.has(id)) map.set(id, item);
  }
  return map;
}

const entityMapCache = memoByIdentity((entities: EntityConfig[]) => firstById(entities, 'entity_id'));
const deviceMapCache = memoByIdentity((devices: DeviceConfig[]) => firstById(devices, 'device_id'));
const areaMapCache = memoByIdentity((areas: AreaConfig[]) => firstById(areas, 'area_id'));
const stringSetCache = memoByIdentity((values: string[]) => new Set(values) as ReadonlySet<string>);
const groupsHiddenCache = memoByIdentity((groupsOptions: NonNullable<AreaOptions['groups_options']>) => {
  const hidden = new Set<string>();
  for (const groupOptions of Object.values(groupsOptions)) {
    groupOptions?.hidden?.forEach((entityId) => hidden.add(entityId));
  }
  return hidden as ReadonlySet<string>;
});

// A stored set together with what the current user may not see. Both parts
// keep their identity while the config is unchanged, so the union is kept too.
const unionCache = new WeakMap<object, WeakMap<object, ReadonlySet<string>>>();

function unionSet(stored: ReadonlySet<string>, viewer: ReadonlySet<string>): ReadonlySet<string> {
  if (!viewer.size) return stored;
  if (!stored.size) return viewer;
  let byViewer = unionCache.get(stored);
  if (!byViewer) {
    byViewer = new WeakMap();
    unionCache.set(stored, byViewer);
  }
  let union = byViewer.get(viewer);
  if (!union) {
    union = new Set([...stored, ...viewer]);
    byViewer.set(viewer, union);
  }
  return union;
}

const EMPTY_ENTITY_MAP = new Map<string, EntityConfig>();
const EMPTY_DEVICE_MAP = new Map<string, DeviceConfig>();
const EMPTY_AREA_MAP = new Map<string, AreaConfig>();

export function getEntityConfigMap(config?: DwainsDashboardConfig | null): ReadonlyMap<string, EntityConfig> {
  return entityMapCache(config?.entities, EMPTY_ENTITY_MAP);
}

export function getDeviceConfigMap(config?: DwainsDashboardConfig | null): ReadonlyMap<string, DeviceConfig> {
  return deviceMapCache(config?.devices, EMPTY_DEVICE_MAP);
}

export function getAreaConfigMap(config?: DwainsDashboardConfig | null): ReadonlyMap<string, AreaConfig> {
  return areaMapCache(config?.areas, EMPTY_AREA_MAP);
}

/** Devices hidden through device admission. Read only, shared between callers. */
export function getHiddenDeviceIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return stringSetCache(config?.device_admission?.hidden_devices, EMPTY_SET);
}

/** Entities hidden on the Devices page only. Read only, shared between callers. */
export function getDevicesPageHiddenEntityIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return stringSetCache(config?.device_admission?.hidden_entities, EMPTY_SET);
}

/** Areas the current user may not see. */
export function getViewerHiddenAreaIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return stringSetCache(config?.viewer?.hidden_areas, EMPTY_SET);
}

/** Entities the current user may not see. */
export function getViewerHiddenEntityIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return stringSetCache(config?.viewer?.hidden_entities, EMPTY_SET);
}

/** Areas hidden in the dashboard area settings or for the current user. */
export function getHiddenAreaIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return unionSet(stringSetCache(config?.areas_display?.hidden, EMPTY_SET), getViewerHiddenAreaIdSet(config));
}

const displayCache = new WeakMap<object, WeakMap<object, AreasDisplay>>();
const NO_DISPLAY: AreasDisplay = {};

/** The area order and visibility with the areas hidden for the current user added. */
export function visibleAreasDisplay(config?: DwainsDashboardConfig | null): AreasDisplay | undefined {
  const viewerAreas = config?.viewer?.hidden_areas;
  if (!viewerAreas?.length) return config?.areas_display;
  const display = config?.areas_display || NO_DISPLAY;
  let byViewer = displayCache.get(display);
  if (!byViewer) {
    byViewer = new WeakMap();
    displayCache.set(display, byViewer);
  }
  let result = byViewer.get(viewerAreas);
  if (!result) {
    result = { ...display, hidden: [...new Set([...(display.hidden || []), ...viewerAreas])] };
    byViewer.set(viewerAreas, result);
  }
  return result;
}

/** Entities left out of the status cards, badges and alerts. */
export function getStatusExcludedEntityIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return stringSetCache(config?.settings?.status_excluded_entities, EMPTY_SET);
}

/** Persons hidden in the dashboard settings or for the current user. */
export function getHiddenPersonIdSet(config?: DwainsDashboardConfig | null): ReadonlySet<string> {
  return unionSet(stringSetCache(config?.settings?.hidden_persons, EMPTY_SET), getViewerHiddenEntityIdSet(config));
}

/** Every entity hidden in any group of this area or for the current user. */
export function getAreaHiddenEntityIdSet(
  config: DwainsDashboardConfig | null | undefined,
  areaId: string
): ReadonlySet<string> {
  return unionSet(
    groupsHiddenCache(config?.areas_options?.[areaId]?.groups_options, EMPTY_SET),
    getViewerHiddenEntityIdSet(config)
  );
}

/**
 * Area of a config entity, the way Home Assistant assigns it: the entity's own
 * area when it has one, otherwise the area of its device. An entity with its
 * own area is never also part of the area of its device.
 */
export function configEntityAreaId(
  config: DwainsDashboardConfig | null | undefined,
  entity: Pick<EntityConfig, 'area_id' | 'device_id'>
): string | null | undefined {
  if (entity.area_id) return entity.area_id;
  if (!entity.device_id) return undefined;
  return getDeviceConfigMap(config).get(entity.device_id)?.area_id;
}

/** Whether a config entity belongs to the area. See `configEntityAreaId`. */
export function isConfigEntityInArea(
  config: DwainsDashboardConfig | null | undefined,
  entity: Pick<EntityConfig, 'area_id' | 'device_id'>,
  areaId: string
): boolean {
  return Boolean(areaId) && configEntityAreaId(config, entity) === areaId;
}

/**
 * Area of an entity as used by the status cards: the entity's own area, then
 * the area of its device from the config, then the Home Assistant registry.
 */
export function resolveStatusEntityAreaId(
  hass: HomeAssistant | undefined,
  config: DwainsDashboardConfig | null | undefined,
  entityId: string,
  entityConfig: EntityConfig | undefined = getEntityConfigMap(config).get(entityId)
): string | null | undefined {
  return (entityConfig && configEntityAreaId(config, entityConfig)) || getEntityRegistry(hass)[entityId]?.area_id;
}

/** Whether the current user may not see this entity, or the room it is in. */
export function isHiddenForViewer(
  hass: HomeAssistant | undefined,
  config: DwainsDashboardConfig | null | undefined,
  entityId: string
): boolean {
  if (!config?.viewer) return false;
  if (getViewerHiddenEntityIdSet(config).has(entityId)) return true;
  const areas = getViewerHiddenAreaIdSet(config);
  if (!areas.size) return false;
  const areaId = resolveStatusEntityAreaId(hass, config, entityId);
  return Boolean(areaId && areas.has(areaId));
}
