import type { DwainsDashboardSettings, ViewerAccess } from '../types/strategy';

// Who can see a room or an entity. The stored lists hold the user ids that may
// see it. The dashboard is generated for one user, so what that user may not
// see is worked out once and put on the runtime config (`config.viewer`).
// This decides what Dwains Dashboard shows; it does not change what a user may
// do in Home Assistant.

export interface ViewerHidden {
  hidden_areas: string[];
  hidden_entities: string[];
}

type AccessKind = 'areas' | 'entities';

function accessEntries(access: ViewerAccess | undefined, kind: AccessKind): Array<[string, string[]]> {
  const record = access?.[kind];
  if (!record || typeof record !== 'object') return [];
  return Object.entries(record).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]));
}

/** What the user may not see. An empty list means everyone may see it. */
export function viewerHidden(
  settings: DwainsDashboardSettings | null | undefined,
  userId: string | undefined
): ViewerHidden | undefined {
  const hidden = (kind: AccessKind): string[] =>
    accessEntries(settings?.viewer_access, kind)
      .filter(([, users]) => users.length > 0 && !(userId && users.includes(userId)))
      .map(([id]) => id);
  const result: ViewerHidden = { hidden_areas: hidden('areas'), hidden_entities: hidden('entities') };
  return result.hidden_areas.length || result.hidden_entities.length ? result : undefined;
}

const viewerApplied = new WeakMap<object, string>();

/**
 * The config with `viewer` worked out for this user. Every card does this for
 * itself, so it is right for a card on a dashboard someone built by hand too,
 * and a stored `viewer` of someone else is never used.
 */
export function configForViewer<C extends { settings?: DwainsDashboardSettings; viewer?: ViewerHidden }>(
  config: C,
  userId: string | undefined
): C {
  if (viewerApplied.get(config) === (userId ?? '')) return config;
  const viewer = viewerHidden(config.settings, userId);
  let result = config;
  if (viewer || config.viewer) {
    result = { ...config, viewer };
    if (!viewer) delete result.viewer;
  }
  viewerApplied.set(result, userId ?? '');
  return result;
}

interface RegistryHass {
  user?: { id?: string } | null;
  entities?: Record<string, { area_id?: string | null; device_id?: string | null } | undefined>;
  devices?: Record<string, { area_id?: string | null } | undefined>;
}

/** Whether something is hidden from the current user: the entity, or the room it is in. */
export function viewerFilter(
  hass: RegistryHass | undefined,
  settings: DwainsDashboardSettings | null | undefined
): { hidesArea: (areaId: string) => boolean; hidesEntity: (entityId: string) => boolean } {
  const hidden = viewerHidden(settings, hass?.user?.id);
  const hidesArea = (areaId: string) => Boolean(hidden?.hidden_areas.includes(areaId));
  return {
    hidesArea,
    hidesEntity: entityId => {
      if (!hidden) return false;
      if (hidden.hidden_entities.includes(entityId)) return true;
      const entry = hass?.entities?.[entityId];
      const areaId = entry?.area_id || (entry?.device_id ? hass?.devices?.[entry.device_id]?.area_id : undefined);
      return Boolean(areaId && hidesArea(areaId));
    },
  };
}

/** The users that may see it, or an empty list for everyone. */
export function viewersOf(
  settings: DwainsDashboardSettings | null | undefined,
  kind: AccessKind,
  id: string
): string[] {
  const users = settings?.viewer_access?.[kind]?.[id];
  return Array.isArray(users) ? users.filter(user => typeof user === 'string') : [];
}

/**
 * The stored access after choosing who may see a room or entity. Everyone (no
 * users, or all of them) removes the entry, and empty parts are not stored.
 */
export function withViewers(
  access: ViewerAccess | undefined,
  kind: AccessKind,
  id: string,
  users: readonly string[],
  allUsers: readonly string[]
): ViewerAccess | undefined {
  const next: ViewerAccess = { ...access };
  const record = { ...(next[kind] || {}) };
  const everyone = !users.length || allUsers.every(user => users.includes(user));
  if (everyone) delete record[id];
  else record[id] = [...users];
  if (Object.keys(record).length) next[kind] = record;
  else delete next[kind];
  return Object.keys(next).length ? next : undefined;
}

/** How many rooms and entities are limited to certain users. */
export function limitedCount(settings: DwainsDashboardSettings | null | undefined): number {
  return accessEntries(settings?.viewer_access, 'areas').length +
    accessEntries(settings?.viewer_access, 'entities').length;
}
