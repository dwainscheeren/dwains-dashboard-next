import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import { getDeviceClassName, getDomainName, prettifyDomain } from './domain-names';
import { ddLocalize } from './localize';
import {
  getEntityConfigMap,
  getHiddenPersonIdSet,
  getStatusExcludedEntityIdSet,
  resolveStatusEntityAreaId,
} from './entity-lookups';
import { isEntityVisibleInArea } from './entity-visibility';
import { getAlertIcon, getDeviceClassIcon, getDomainIcon } from './icons';
import { buildHousePowerUsage } from './power-usage';
import { getStateIndex } from './state-index';
import { getEntityRegistry } from './entity-registry';
import { coverStatusKind, isCoverStatusActive, type CoverStatusKind } from './cover-status';
import { ALWAYS_URGENT_DEVICE_CLASSES } from './status-urgency';

export { coverStatusKind, isCoverStatusActive, type CoverStatusKind } from './cover-status';

export interface DomainCount {
  domain: string;
  count: number;
  name: string;
  icon: string;
  value?: string;
  deviceClass?: string;
  /** For covers: the chip the cover is counted in. */
  statusKind?: CoverStatusKind;
  entities?: string[]; // de 'aan'-entiteiten van dit domein
  /** Set by applyStatusUrgency(): shown in red and sorted first. */
  urgent?: boolean;
}

// Constants for state checks
const STATES_OFF = ['closed', 'locked', 'off', 'false', 'not_home', 'idle'];
const UNAVAILABLE_STATES = ['unavailable', 'unknown'];
const ACTIVE_MEDIA_PLAYER_STATES = ['playing', 'buffering'];
const ACTIVE_VACUUM_STATES = ['cleaning', 'returning'];
const ACTIVE_ALARM_STATES = ['arming', 'pending', 'triggered'];

// Domain configuration with icons and names
const DOMAIN_CONFIG: Record<string, { icon: string }> = {
  light: { icon: getDomainIcon('light') },
  switch: { icon: getDomainIcon('switch') },
  fan: { icon: getDomainIcon('fan') },
  cover: { icon: getDomainIcon('cover') },
  lock: { icon: getDomainIcon('lock') },
  climate: { icon: getDomainIcon('climate') },
  media_player: { icon: getDomainIcon('media_player') },
  camera: { icon: getDomainIcon('camera') },
  person: { icon: getDomainIcon('person') },
  vacuum: { icon: getDomainIcon('vacuum') },
  alarm_control_panel: { icon: getDomainIcon('alarm_control_panel') }
};

// Binary sensor device classes configuration. Chips only show active sensors,
// so the alert classes use their "active" icon (open window, open door, ...).
const BINARY_SENSOR_CONFIG: Record<string, { icon: string }> = {
  window: { icon: getAlertIcon('window') },
  door: { icon: getAlertIcon('door') },
  motion: { icon: getDeviceClassIcon('binary_sensor', 'motion') },
  smoke: { icon: getAlertIcon('smoke') },
  gas: { icon: getDeviceClassIcon('binary_sensor', 'gas') },
  moisture: { icon: getAlertIcon('moisture') },
  occupancy: { icon: getDeviceClassIcon('binary_sensor', 'occupancy') },
  opening: { icon: getDeviceClassIcon('binary_sensor', 'opening') },
  presence: { icon: getDeviceClassIcon('binary_sensor', 'presence') },
  safety: { icon: getDeviceClassIcon('binary_sensor', 'safety') },
  tamper: { icon: getAlertIcon('tamper') },
  vibration: { icon: getDeviceClassIcon('binary_sensor', 'vibration') },
  garage_door: { icon: getAlertIcon('garage_door') },
};
for (const deviceClass of ALWAYS_URGENT_DEVICE_CLASSES) {
  BINARY_SENSOR_CONFIG[deviceClass] ??= { icon: getAlertIcon(deviceClass) };
}

// Covers are split in one chip per kind, in this order.
const COVER_STATUS_KINDS: readonly CoverStatusKind[] = ['window', 'door', 'gate', 'shading'];

const COVER_STATUS_ICONS: Record<CoverStatusKind, string> = {
  window: getAlertIcon('window'),
  door: getAlertIcon('door'),
  gate: 'mdi:gate-open',
  shading: 'mdi:blinds-horizontal-closed',
};

function coverStatusName(hass: HomeAssistant, kind: CoverStatusKind): string {
  switch (kind) {
    case 'window': return getDeviceClassName(hass, 'window');
    case 'door': return getDeviceClassName(hass, 'door');
    case 'gate': return getDomainName(hass, 'cover_gates');
    default: return getDomainName(hass, 'cover_shading');
  }
}

const STATUS_DOMAINS: ReadonlySet<string> = new Set(Object.keys(DOMAIN_CONFIG));
const STATUS_BINARY_SENSOR_CLASSES: ReadonlySet<string> = new Set(Object.keys(BINARY_SENSOR_CONFIG));

function entityDomain(entityId: string): string {
  const dot = entityId.indexOf('.');
  return dot === -1 ? entityId : entityId.slice(0, dot);
}

/**
 * Only these entities can end up in a status card, the rest is skipped. The
 * list is grouped per domain; the counts do not depend on the order between
 * domains and the order within a domain is kept.
 */
function statusCandidates(states: HomeAssistant['states']): HassEntity[] {
  const index = getStateIndex(states);
  const candidates: HassEntity[] = [];
  STATUS_DOMAINS.forEach((domain) => {
    index.byDomain.get(domain)?.forEach((state) => candidates.push(state));
  });
  index.byDomain.get('binary_sensor')?.forEach((state) => {
    if (STATUS_BINARY_SENSOR_CLASSES.has(state.attributes?.device_class)) candidates.push(state);
  });
  return candidates;
}

// Everything in the status filter apart from the state itself depends only on
// the entity registry and the dashboard config, so the answer is kept per
// entity until either of them is replaced.
const visibilityCache = new WeakMap<object, WeakMap<object, Map<string, boolean>>>();

function statusVisibilityCache(hass: HomeAssistant, config: object): Map<string, boolean> {
  const registryKey = getEntityRegistry(hass);
  let byConfig = visibilityCache.get(registryKey);
  if (!byConfig) {
    byConfig = new WeakMap();
    visibilityCache.set(registryKey, byConfig);
  }
  let cache = byConfig.get(config);
  if (!cache) {
    cache = new Map();
    byConfig.set(config, cache);
  }
  return cache;
}

function isStatusEntityVisible(hass: HomeAssistant, config: any, entityId: string): boolean {
  // Left out of the status cards on purpose, like a sliding door that is open all day.
  if (getStatusExcludedEntityIdSet(config).has(entityId)) return false;

  // Same rules as the room pages: hidden, disabled, config and diagnostic
  // entities, hidden devices, hidden areas and entities hidden in an area are
  // left out, and so are entities without a (known) area.
  const entityReg = getEntityConfigMap(config).get(entityId);
  const entityAreaId = resolveStatusEntityAreaId(hass, config, entityId, entityReg);
  if (!isEntityVisibleInArea(hass, config, entityId, entityAreaId, entityReg)) {
    return false;
  }

  // Check if person is hidden in settings
  if (getHiddenPersonIdSet(config).has(entityId) && entityDomain(entityId) === 'person') {
    return false;
  }

  return true;
}

/**
 * Members of a group entity (light, cover, switch, fan, lock or media player
 * group, or any other entity that lists its members in an `entity_id`
 * attribute), limited to the group's own domain.
 */
export function getGroupMemberIds(state: HassEntity | undefined): string[] {
  const members = state?.attributes?.entity_id;
  if (!Array.isArray(members)) return [];
  const domain = entityDomain(state!.entity_id);
  return members.filter((member): member is string =>
    typeof member === 'string' && member !== state!.entity_id && entityDomain(member) === domain
  );
}

/**
 * Group entities are skipped when at least one of their members is counted
 * on its own, so a cover chip counts the physical covers and not the group
 * on top of them. A group whose members are all hidden or outside the
 * dashboard still counts as one entity. Member visibility is decided by the
 * registry and the dashboard config only, not by the member's current
 * state, so the counts do not jump when a member becomes unavailable.
 */
export function shouldSkipGroupEntity(
  state: HassEntity,
  isMemberCounted: (memberId: string) => boolean
): boolean {
  const members = getGroupMemberIds(state);
  return members.length > 0 && members.some(isMemberCounted);
}

export function getStatusDomains(hass: HomeAssistant, config: any): DomainCount[] {
  if (!hass?.states) return [];

  // If config is not loaded yet, don't show any entities until it is.
  const configLoaded = Boolean(config?.entities && config?.devices);
  const visibility = configLoaded ? statusVisibilityCache(hass, config) : undefined;

  const isVisible = (entityId: string): boolean => {
    if (!visibility) return false;
    let visible = visibility.get(entityId);
    if (visible === undefined) {
      visible = isStatusEntityVisible(hass, config, entityId);
      visibility.set(entityId, visible);
    }
    return visible;
  };
  const isMemberCounted = (memberId: string): boolean =>
    Boolean(hass.states[memberId]) && isVisible(memberId);

  const allEntities = !visibility ? [] : statusCandidates(hass.states).filter((entityState) => {
    // Check state availability
    if ((entityState as any).state === 'unavailable') return false;
    if (!isVisible(entityState.entity_id)) return false;
    return !shouldSkipGroupEntity(entityState, isMemberCounted);
  });

  // Count entities per domain (incl. de 'aan'-entiteit-ids)
  const domainCounts: Record<string, { total: number; on: number; entities: string[] }> = {};

  // Initialize domain counts
  Object.keys(DOMAIN_CONFIG).forEach(domain => {
    domainCounts[domain] = { total: 0, on: 0, entities: [] };
  });

  // Binary sensors with device classes
  const binarySensorCounts: Record<string, { total: number; on: number; entities: string[] }> = {};
  Object.keys(BINARY_SENSOR_CONFIG).forEach(deviceClass => {
    binarySensorCounts[deviceClass] = { total: 0, on: 0, entities: [] };
  });

  // Covers per status kind (windows, doors, gates and shading)
  const coverCounts = {} as Record<CoverStatusKind, { total: number; on: number; entities: string[] }>;
  COVER_STATUS_KINDS.forEach(kind => {
    coverCounts[kind] = { total: 0, on: 0, entities: [] };
  });

  const addOn = (bucket: { on: number; entities: string[] }, id: string) => {
    bucket.on++;
    bucket.entities.push(id);
  };

  // Count all entities
  allEntities.forEach(entityState => {
    const entityId = (entityState as any).entity_id;
    const domain = entityId ? entityDomain(entityId) : undefined;
    if (!domain) return;

    // Skip unavailable entities
    if (UNAVAILABLE_STATES.includes((entityState as any).state)) return;



    if (domain === 'cover') {
      const coverCount = coverCounts[coverStatusKind(entityState)];
      coverCount.total++;
      if (isCoverStatusActive(entityState)) addOn(coverCount, entityId);
      return;
    }

    // Handle regular domains
    if (domain in domainCounts) {
      const domainCount = domainCounts[domain];
      if (domainCount) {
        domainCount.total++;
      }

      const state = String((entityState as any).state || '').toLowerCase();
      const isOn = !STATES_OFF.includes(state) &&
                   !UNAVAILABLE_STATES.includes(state);

      // Special handling for different domains
      if (domain === 'climate') {
        // Check if climate is actively heating/cooling
        if ((entityState as any).attributes?.hvac_action &&
            String((entityState as any).attributes.hvac_action).toLowerCase() !== 'idle' &&
            String((entityState as any).attributes.hvac_action).toLowerCase() !== 'off') {
          if (domainCount) addOn(domainCount, entityId);
        } else if (!(entityState as any).attributes?.hvac_action && state !== 'off') {
          if (domainCount) addOn(domainCount, entityId);
        }
      } else if (domain === 'person') {
        // Count persons who are home
        if (state === 'home') {
          if (domainCount) addOn(domainCount, entityId);
        }
      } else if (domain === 'media_player') {
        // Count only actively playing media players. Paused is not considered "on".
        if (ACTIVE_MEDIA_PLAYER_STATES.includes(state)) {
          if (domainCount) addOn(domainCount, entityId);
        }
      } else if (domain === 'lock') {
        // Count unlocked locks
        if (state === 'unlocked') {
          if (domainCount) addOn(domainCount, entityId);
        }
      } else if (domain === 'vacuum') {
        // Count only moving/cleaning vacuums. Docked is not considered "on".
        if (ACTIVE_VACUUM_STATES.includes(state)) {
          if (domainCount) addOn(domainCount, entityId);
        }
      } else if (domain === 'alarm_control_panel') {
        // Count only armed/alarming states. "disarmed" must not match.
        if (state.startsWith('armed') || ACTIVE_ALARM_STATES.includes(state)) {
          if (domainCount) addOn(domainCount, entityId);
        }
      } else if (domain === 'camera') {
        // Cameras often report "recording" permanently; keep them in the dedicated Cameras section, not House information.
      } else if (isOn) {
        // For other domains (light, switch, fan, etc.) use simple on/off logic
        if (domainCount) addOn(domainCount, entityId);


      }
    }

    // Handle binary sensors with device classes
    if (domain === 'binary_sensor' && (entityState as any).attributes?.device_class) {
      const deviceClass = (entityState as any).attributes.device_class;
      if (deviceClass in binarySensorCounts) {
        const sensorCount = binarySensorCounts[deviceClass];
        if (sensorCount) {
          sensorCount.total++;
          if ((entityState as any).state === 'on') {
            addOn(sensorCount, entityId);
          }
        }
      }
    }
  });



  const result: DomainCount[] = [];

  // Add persons badge FIRST (always show if there are persons)
  const personData = domainCounts['person'];
  if (personData && personData.total > 0) {
    const config = DOMAIN_CONFIG['person'];
    if (config) {
      // Logic: if <= 2 persons, show home count, if > 2 persons, show home vs total
      if (personData.total <= 2) {
        // "Home" with the count in the badge, or "Nobody home"
        result.push({
          domain: 'person',
          count: personData.on,
          name: personData.on === 0
            ? ddLocalize(hass, 'person.nobody_home')
            : ddLocalize(hass, 'person.home'),
          icon: config.icon
        });
      } else {
        // Show home vs away: "2/4 home"
        result.push({
          domain: 'person',
          count: personData.on,
          name: `${personData.on}/${personData.total} ${ddLocalize(hass, 'person.home').toLowerCase()}`,
          icon: config.icon
        });
      }
    }
  }

  // Add other domain cards - only show if something is on (excluding person)
  Object.entries(domainCounts).forEach(([domain, data]) => {
    if (domain === 'person') return; // Already handled above
    if (domain === 'cover') {
      // One chip per kind: open windows, doors and gates, and closed shading.
      COVER_STATUS_KINDS.forEach(kind => {
        const cover = coverCounts[kind];
        if (!cover.on) return;
        result.push({
          domain: 'cover',
          statusKind: kind,
          count: cover.on,
          name: coverStatusName(hass, kind),
          icon: COVER_STATUS_ICONS[kind],
          entities: cover.entities
        });
      });
      return;
    }
    if (data.total > 0 && data.on > 0) {
      const config = DOMAIN_CONFIG[domain];
      if (config) {
        result.push({
          domain,
          count: data.on,
          name: getDomainName(hass, domain),
          icon: config.icon,
          entities: data.entities
        });
      }
    }
  });

  // Add binary sensor cards - only show if something is active
  Object.entries(binarySensorCounts).forEach(([deviceClass, data]) => {
    if (data.total > 0 && data.on > 0) {
      const config = BINARY_SENSOR_CONFIG[deviceClass];
      if (config) {
        result.push({
          domain: 'binary_sensor',
          deviceClass,
          count: data.on,
          name: getDeviceClassName(hass, deviceClass),
          icon: config.icon,
          entities: data.entities
        });
      }
    }
  });

  // No need to sort - persons already added first, others follow in order

  return result;
}

export function getTotalWattage(hass: HomeAssistant, config?: any): string | undefined {
  const summary = buildHousePowerUsage(hass, config);
  return summary.sensorCount ? summary.formattedTotal : undefined;
}

export function getDomainTitle(domain: string, hass?: HomeAssistant): string {
  return hass ? getDomainName(hass, domain) : prettifyDomain(domain);
}
