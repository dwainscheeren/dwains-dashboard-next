import type { HassEntity } from '../types/home-assistant';
import type { DoorbellConfig, DoorbellDevices, DwainsDashboardSettings } from '../types/strategy';

// Doorbell pop-up: when a doorbell rings, its camera shows up over the
// dashboard (and over the screensaver) for a while.

export const DOORBELL_SECONDS_OPTIONS = [15, 30, 60, 120] as const;
export const DEFAULT_DOORBELL_SECONDS = 30;
/** Fired on window by the settings page: `detail.doorbell` shows the pop-up right away. */
export const DOORBELL_PREVIEW_EVENT = 'dwains-dashboard-next-doorbell-preview';
/** Fired on window when the pop-up opens, so the screensaver steps aside. */
export const DOORBELL_OPENED_EVENT = 'dwains-dashboard-next-doorbell-opened';
/** Fired on window when the pop-up closes, so the time without input starts again. */
export const DOORBELL_CLOSED_EVENT = 'dwains-dashboard-next-doorbell-closed';

let open = false;

/** Whether the pop-up is open now: the screensaver waits for it. */
export function isDoorbellOpen(): boolean {
  return open;
}

/** Called by the pop-up. Tells the rest of the dashboard when it opens or closes. */
export function setDoorbellOpen(value: boolean): void {
  if (value) {
    open = true;
    window.dispatchEvent(new CustomEvent(DOORBELL_OPENED_EVENT));
  } else if (open) {
    open = false;
    window.dispatchEvent(new CustomEvent(DOORBELL_CLOSED_EVENT));
  }
}

const TRIGGER_DOMAINS: ReadonlySet<string> = new Set(['event', 'binary_sensor', 'button', 'input_button', 'input_boolean', 'switch']);
/** Their state is the time of the last press. */
const TIMESTAMP_DOMAINS: ReadonlySet<string> = new Set(['event', 'button', 'input_button']);
const NO_STATE: ReadonlySet<string> = new Set(['unavailable', 'unknown', '']);
/** After a reconnect, or when a doorbell comes back, a ring longer ago than this is old news. */
const MAX_RING_AGE_MS = 120_000;
/** After a reconnect the new states arrive a moment later. */
const RECONNECT_MS = 30_000;

export function entityDomainOf(entityId: string): string {
  const dot = entityId.indexOf('.');
  return dot === -1 ? '' : entityId.slice(0, dot);
}

export function isDoorbellTrigger(entityId: unknown): entityId is string {
  return typeof entityId === 'string' && TRIGGER_DOMAINS.has(entityDomainOf(entityId));
}

/** Doorbells and motion events are the likely picks, so they are listed first. */
export function isLikelyDoorbell(state: HassEntity | undefined): boolean {
  if (!state) return false;
  const deviceClass = state.attributes?.device_class;
  if (deviceClass === 'doorbell') return true;
  return /door_?bell|deurbel|klingel|sonnette|timbre|campanello/i.test(state.entity_id);
}

/** Stored doorbells that are complete: a known trigger type and a camera. */
export function normalizeDoorbells(value: unknown): DoorbellConfig[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: DoorbellConfig[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const { id, trigger, camera, name } = entry as Partial<DoorbellConfig>;
    if (typeof id !== 'string' || !id || seen.has(id)) continue;
    if (!isDoorbellTrigger(trigger)) continue;
    if (typeof camera !== 'string' || entityDomainOf(camera) !== 'camera') continue;
    seen.add(id);
    result.push({ id, trigger, camera, ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}) });
  }
  return result;
}

export function doorbellSeconds(settings?: DwainsDashboardSettings | null): number {
  const seconds = settings?.doorbell_seconds;
  return typeof seconds === 'number' && (DOORBELL_SECONDS_OPTIONS as readonly number[]).includes(seconds)
    ? seconds
    : DEFAULT_DOORBELL_SECONDS;
}

export function doorbellDevices(settings?: DwainsDashboardSettings | null): DoorbellDevices {
  return settings?.doorbell_devices === 'wall_tablets' ? 'wall_tablets' : 'all';
}

/** Whether this device shows the pop-up. */
export function showsDoorbell(settings: DwainsDashboardSettings | null | undefined, wallTablet: boolean): boolean {
  return doorbellDevices(settings) === 'all' || wallTablet;
}

interface TriggerMemory {
  /** The last state that was not unavailable or unknown. */
  state?: string;
  /** Time of the last press, for events and buttons. */
  pressed?: number;
  /** It was unavailable since then. */
  gap: boolean;
}

/**
 * Follows the doorbells and tells which one rings. A sensor rings when it turns
 * on. Event entities and buttons hold the time of the last press, so a newer
 * time is a ring, also when a battery doorbell was unavailable in between.
 *
 * What is there when the page opens is not a ring. After a reconnect, and for a
 * doorbell that comes back, only a recent press counts. Otherwise the clock of
 * this device does not matter, because tablets can be minutes off.
 */
export class DoorbellWatcher {
  private readonly _memory = new Map<string, TriggerMemory>();
  private _started = false;
  private _wasOffline = false;
  private _reconnectingUntil = 0;

  /** Forget everything, for another connection. */
  reset(): void {
    this._memory.clear();
    this._started = false;
    this._wasOffline = false;
    this._reconnectingUntil = 0;
  }

  update(
    doorbells: readonly DoorbellConfig[],
    states: Record<string, HassEntity> | undefined,
    connected: boolean,
    now: number
  ): DoorbellConfig[] {
    if (!connected) {
      this._wasOffline = true;
      return [];
    }
    if (!states) return [];
    const first = !this._started;
    this._started = true;
    if (this._wasOffline) this._reconnectingUntil = now + RECONNECT_MS;
    this._wasOffline = false;
    const afterGap = now < this._reconnectingUntil;
    const rung = new Set<string>();
    for (const trigger of new Set(doorbells.map(doorbell => doorbell.trigger))) {
      if (this._rang(trigger, states[trigger], first, afterGap, now)) rung.add(trigger);
    }
    return rung.size ? doorbells.filter(doorbell => rung.has(doorbell.trigger)) : [];
  }

  private _rang(trigger: string, state: HassEntity | undefined, first: boolean, afterGap: boolean, now: number): boolean {
    const known = this._memory.get(trigger);
    if (!state || NO_STATE.has(state.state)) {
      // Never pressed yet ("unknown") is a fine start for the first press.
      this._memory.set(trigger, { ...known, gap: known?.gap || state?.state !== 'unknown' });
      return false;
    }
    if (TIMESTAMP_DOMAINS.has(entityDomainOf(trigger))) {
      const pressed = Date.parse(state.state);
      if (!Number.isFinite(pressed)) return false;
      this._memory.set(trigger, { state: state.state, pressed, gap: false });
      if (first || !known || (known.pressed !== undefined && pressed <= known.pressed)) return false;
      const recent = now - pressed <= MAX_RING_AGE_MS;
      return recent || !(afterGap || known.gap);
    }
    this._memory.set(trigger, { state: state.state, gap: false });
    if (first || !known || known.gap || state.state !== 'on' || known.state !== 'off') return false;
    if (!afterGap) return true;
    const changed = Date.parse(state.last_changed || '');
    return !Number.isFinite(changed) || now - changed <= MAX_RING_AGE_MS;
  }
}
