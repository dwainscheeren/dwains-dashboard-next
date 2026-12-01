import type { HassEntity } from '../types/home-assistant';
import type { DwainsDashboardSettings, NoticeCondition, NoticeConfig, NoticeTapAction } from '../types/strategy';

// Notices in the Home header: the mailbox, the washing machine, the garage
// door. A notice is only there while its condition is met.

export const NOTICE_CONDITIONS: readonly NoticeCondition[] = Object.freeze(['active', 'state', 'not_state', 'above', 'below']);
export const NOTICE_TAP_ACTIONS: readonly NoticeTapAction[] = Object.freeze(['details', 'dismiss']);
const MAX_TEXT_LENGTH = 60;

const UNKNOWN_STATES: ReadonlySet<string> = new Set(['unavailable', 'unknown', '']);
// What "active" means when a state is not simply on or off.
const INACTIVE_STATES: ReadonlySet<string> = new Set([
  'off', 'closed', 'locked', 'not_home', 'idle', 'standby', 'paused', 'stopped', 'docked', 'disarmed', 'no', 'false',
  'none', 'empty', 'clear', 'ok', 'normal', 'below_horizon', '0',
]);

function asNumber(value: unknown): number | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const text = String(value).trim().replace(',', '.');
  if (!text) return undefined;
  const number = Number(text);
  return Number.isFinite(number) ? number : undefined;
}

export function needsNoticeValue(condition: NoticeCondition): boolean {
  return condition !== 'active';
}

/** Stored notices that are complete. */
export function normalizeNotices(value: unknown): NoticeConfig[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: NoticeConfig[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Partial<NoticeConfig>;
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue;
    if (typeof raw.entity !== 'string' || !raw.entity.includes('.')) continue;
    const condition = raw.condition && NOTICE_CONDITIONS.includes(raw.condition) ? raw.condition : 'active';
    const text = typeof raw.text === 'string' ? raw.text.trim().slice(0, MAX_TEXT_LENGTH) : '';
    const icon = typeof raw.icon === 'string' && /^[a-z0-9]+:[a-z0-9-]+$/i.test(raw.icon.trim()) ? raw.icon.trim() : '';
    const compare = typeof raw.value === 'string' ? raw.value.trim() : '';
    seen.add(raw.id);
    result.push({
      id: raw.id,
      entity: raw.entity,
      condition,
      ...(needsNoticeValue(condition) ? { value: compare } : {}),
      ...(text ? { text } : {}),
      ...(icon ? { icon } : {}),
      ...(raw.tap === 'dismiss' ? { tap: 'dismiss' as const } : {}),
    });
  }
  return result;
}

/** Whether the notice applies to this state. A state that is unknown never shows one. */
export function noticeMatches(notice: NoticeConfig, state: HassEntity | undefined): boolean {
  if (!state || UNKNOWN_STATES.has(state.state)) return false;
  const value = state.state;
  switch (notice.condition) {
    case 'state':
      return Boolean(notice.value) && value.toLowerCase() === notice.value!.toLowerCase();
    case 'not_state':
      return Boolean(notice.value) && value.toLowerCase() !== notice.value!.toLowerCase();
    case 'above':
    case 'below': {
      const number = asNumber(value);
      const limit = asNumber(notice.value);
      if (number === undefined || limit === undefined) return false;
      return notice.condition === 'above' ? number > limit : number < limit;
    }
    default: {
      const number = asNumber(value);
      if (number !== undefined) return number > 0;
      return !INACTIVE_STATES.has(value.toLowerCase());
    }
  }
}

/**
 * Identifies this occurrence of a notice. Dismissing hides the notice until
 * the entity changes state again.
 */
export function noticeOccurrence(notice: NoticeConfig, state: HassEntity | undefined): string {
  return `${notice.id}|${state?.last_changed || state?.state || ''}`;
}

export interface ActiveNotice {
  notice: NoticeConfig;
  state: HassEntity;
}

export function activeNotices(
  settings: DwainsDashboardSettings | null | undefined,
  states: Record<string, HassEntity | undefined> | undefined,
  dismissed: ReadonlySet<string>
): ActiveNotice[] {
  if (!states) return [];
  const result: ActiveNotice[] = [];
  for (const notice of normalizeNotices(settings?.notices)) {
    const state = states[notice.entity];
    if (!state || !noticeMatches(notice, state)) continue;
    if (dismissed.has(noticeOccurrence(notice, state))) continue;
    result.push({ notice, state });
  }
  return result;
}

// ---- Dismissed notices --------------------------------------------------------
// Per device: a notice one person dismissed on the phone stays on the tablet.

const DISMISSED_KEY = 'dd-next-dismissed-notices';
const MAX_DISMISSED = 40;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function browserStorage(): StorageLike | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function readDismissedNotices(storage: StorageLike | undefined = browserStorage()): ReadonlySet<string> {
  try {
    const stored = JSON.parse(storage?.getItem(DISMISSED_KEY) || '[]');
    return new Set(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

/** Remember a dismissed occurrence; only the latest ones are kept. */
export function dismissNotice(
  occurrence: string,
  storage: StorageLike | undefined = browserStorage()
): ReadonlySet<string> {
  const id = occurrence.split('|')[0]!;
  const kept = [...readDismissedNotices(storage)].filter(entry => entry.split('|')[0] !== id);
  const next = [...kept, occurrence].slice(-MAX_DISMISSED);
  try {
    storage?.setItem(DISMISSED_KEY, JSON.stringify(next));
  } catch {
    // Without storage the notice stays away until the page is reloaded.
  }
  return new Set(next);
}
