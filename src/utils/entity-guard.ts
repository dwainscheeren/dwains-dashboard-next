import type { HassEntity } from '../types/home-assistant';
import type { DwainsDashboardSettings } from '../types/strategy';

// Two ways to keep a tile from being switched by accident. "Ask first" wants a
// second tap within a few seconds. The child lock of a device blocks the
// chosen entities until it is unlocked.

export type EntityGuard = 'none' | 'confirm' | 'locked';

/** How long the second tap may take. */
export const CONFIRM_WINDOW_MS = 4000;
/** Fired on window when the armed entity changes, so its tile can show it. */
export const ENTITY_GUARD_CHANGED_EVENT = 'dwains-dashboard-next-entity-guard-changed';

// Domains with something to control; other entities have nothing to protect.
const CONTROLLABLE_DOMAINS: ReadonlySet<string> = new Set([
  'light', 'switch', 'fan', 'cover', 'lock', 'climate', 'media_player', 'vacuum', 'input_boolean', 'scene', 'script',
  'button', 'input_button', 'select', 'input_select', 'number', 'input_number', 'humidifier', 'water_heater', 'valve',
  'siren', 'automation', 'lawn_mower', 'alarm_control_panel', 'remote',
]);

export function isControllableEntity(entityId: string): boolean {
  const dot = entityId.indexOf('.');
  return dot > 0 && CONTROLLABLE_DOMAINS.has(entityId.slice(0, dot));
}

/** A stored entity list: strings only, each once. */
export function normalizeEntityIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const id of value) {
    if (typeof id === 'string' && id.includes('.') && !result.includes(id)) result.push(id);
  }
  return result;
}

const idSets = new WeakMap<object, ReadonlySet<string>>();
const EMPTY: ReadonlySet<string> = new Set();

function idSet(list: string[] | undefined): ReadonlySet<string> {
  if (!Array.isArray(list)) return EMPTY;
  let set = idSets.get(list);
  if (!set) {
    set = new Set(list);
    idSets.set(list, set);
  }
  return set;
}

type Settings = DwainsDashboardSettings | null | undefined;
/** The states of Home Assistant, to look inside groups and scenes. */
type States = Record<string, HassEntity | undefined> | undefined;

/** Groups inside groups are followed this far. */
const MAX_GROUP_DEPTH = 4;

/** Whether the entity is in the set, or a member when it is a group or a scene. */
function holds(set: ReadonlySet<string>, entityId: string, states: States, depth = 0): boolean {
  if (!set.size) return false;
  if (set.has(entityId)) return true;
  const members = depth < MAX_GROUP_DEPTH ? states?.[entityId]?.attributes?.entity_id : undefined;
  return Array.isArray(members) &&
    members.some(member => typeof member === 'string' && member !== entityId && holds(set, member, states, depth + 1));
}

export function isChildLockEntity(settings: Settings, entityId: string, states?: States): boolean {
  return holds(idSet(settings?.child_lock_entities), entityId, states);
}

export function isConfirmEntity(settings: Settings, entityId: string, states?: States): boolean {
  return holds(idSet(settings?.confirm_entities), entityId, states);
}

/** What has to happen before this entity is controlled. The child lock wins. */
export function entityGuard(
  settings: Settings,
  entityId: string,
  childLocked: boolean,
  states?: States
): EntityGuard {
  if (childLocked && isChildLockEntity(settings, entityId, states)) return 'locked';
  return isConfirmEntity(settings, entityId, states) ? 'confirm' : 'none';
}

/** The entities a group action may control: locked ones are left alone. */
export function unlockedEntityIds(
  settings: Settings,
  entityIds: readonly string[],
  childLocked: boolean,
  states?: States
): string[] {
  return childLocked ? entityIds.filter(id => !isChildLockEntity(settings, id, states)) : [...entityIds];
}

/** A group action with an entity that asks first always asks, whatever the group setting is. */
export function groupNeedsConfirmation(
  settings: Settings,
  entityIds: readonly string[],
  states?: States
): boolean {
  return entityIds.some(id => isConfirmEntity(settings, id, states));
}

export interface GateTimers {
  set(callback: () => void, ms: number): number;
  clear(id: number): void;
}

const windowTimers: GateTimers = {
  set: (callback, ms) => window.setTimeout(callback, ms),
  clear: id => window.clearTimeout(id),
};

/**
 * Remembers which control was tapped first. `request` answers true for the
 * second tap on the same control within the window, and arms it otherwise.
 * The key includes the action, so "open" does not confirm "close".
 */
export class ConfirmGate {
  private _key = '';
  private _entityId = '';
  private _timer?: number;

  constructor(
    private readonly _onChange: () => void = () => undefined,
    private readonly _timers: GateTimers = windowTimers,
    private readonly _windowMs = CONFIRM_WINDOW_MS
  ) {}

  request(entityId: string, action = ''): boolean {
    const key = `${entityId}|${action}`;
    if (this._key === key) {
      this.reset();
      return true;
    }
    this._clearTimer();
    this._key = key;
    this._entityId = entityId;
    this._timer = this._timers.set(() => this.reset(), this._windowMs);
    this._onChange();
    return false;
  }

  /** Whether this entity waits for its second tap. */
  isArmed(entityId: string): boolean {
    return this._key !== '' && this._entityId === entityId;
  }

  reset(): void {
    this._clearTimer();
    if (!this._key) return;
    this._key = '';
    this._entityId = '';
    this._onChange();
  }

  private _clearTimer(): void {
    if (this._timer !== undefined) this._timers.clear(this._timer);
    this._timer = undefined;
  }
}

/** Shared by every tile on the page. */
export const confirmGate = new ConfirmGate(() => {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(ENTITY_GUARD_CHANGED_EVENT));
});
