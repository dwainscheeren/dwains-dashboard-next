import type { HassEntity } from '../types/home-assistant';
import type { HomeSectionKey } from '../types/strategy';
import { DEFAULT_HOME_SECTIONS_ORDER } from './home-sections';
import { isEntityActionAvailable } from './entity-availability';

export type Period = 'day' | 'night';
export type Routine = 'away' | 'sleep';
export type NavigationStyle = 'auto' | 'ios' | 'android';
export const HOME_PREFERENCES_CHANGED = 'dwains-dashboard-next-home-preferences-changed';

export function navigationStyle(preference: NavigationStyle, userAgent: string): Exclude<NavigationStyle, 'auto'> {
  if (preference !== 'auto') return preference;
  return /\bAndroid\b/i.test(userAgent) ? 'android' : 'ios';
}

export interface PersonalHome {
  navigation: NavigationStyle;
  mode: Period | 'auto' | 'default';
  nightEntity?: string;
  away?: string;
  sleep?: string;
  day: { first?: HomeSectionKey; favorites: string[] };
  night: { first?: HomeSectionKey; favorites: string[] };
}

export function personalHomeKey(dashboard: string, user?: string): string | undefined {
  return dashboard && user ? `dd-personal-home:${encodeURIComponent(dashboard)}:${encodeURIComponent(user)}` : undefined;
}

export function readPersonalHome(stored?: string | null): PersonalHome {
  let obj: any;
  try { obj = JSON.parse(stored || '{}'); } catch { obj = {}; }
  const profile = (p: any) => ({
    first: DEFAULT_HOME_SECTIONS_ORDER.includes(p?.first) ? p.first : undefined,
    favorites: Array.isArray(p?.favorites) ? p.favorites.filter((s: unknown) => typeof s === 'string') : [],
  });
  const entity = (value: unknown) => typeof value === 'string' ? value : undefined;
  return {
    navigation: obj?.navigation === 'ios' || obj?.navigation === 'android' ? obj.navigation : 'auto',
    mode: ['day','night','auto'].includes(obj?.mode) ? obj.mode : 'default',
    day: profile(obj?.day), night: profile(obj?.night),
    away: entity(obj?.away), sleep: entity(obj?.sleep), nightEntity: entity(obj?.nightEntity),
  };
}

/** Keep the edits in the dialog isolated until Save. */
export function editPeriod(profile: PersonalHome, period: Period, patch: Partial<PersonalHome[Period]>): PersonalHome {
  return { ...profile, [period]: { ...profile[period], ...patch } };
}

export function resetHomeLayout(profile: PersonalHome): PersonalHome {
  return { ...readPersonalHome(), away: profile.away, sleep: profile.sleep, navigation: profile.navigation };
}

export function currentPeriod(prefs: PersonalHome, hour: number, signal?: string): Period | undefined {
  if (prefs.mode === 'default') return undefined;
  if (prefs.mode !== 'auto') return prefs.mode;
  if (signal === 'on' || signal === 'below_horizon') return 'night';
  if (signal === 'off' || signal === 'above_horizon') return 'day';
  return hour >= 22 || hour < 7 ? 'night' : 'day';
}

/** Reorder only items already allowed by the dashboard and the current viewer. */
export function prioritize<T>(items: T[], selected: T[]): T[] {
  const available = new Set(items);
  return [...new Set([...selected.filter(item => available.has(item)), ...items])];
}

const contacts = new Set(['door','garage_door','window','opening']);
export function checkKind(s: HassEntity) {
  const domain = s.entity_id.split('.')[0];
  if (domain === 'light' || domain === 'lock') return domain;
  if (domain === 'binary_sensor' && contacts.has(s.attributes.device_class)) return 'opening';
  if (domain === 'cover' && ['door','garage','gate','window'].includes(s.attributes.device_class)) return 'cover';
  return undefined;
}

/** Missing/uncertain readings must never be treated as a successful check. */
export function needsAttention(s: HassEntity) {
  const kind = checkKind(s);
  if (!kind) return false;
  const expected = kind === 'lock' ? 'locked' : kind === 'cover' ? 'closed' : 'off';
  return !isEntityActionAvailable(s) || s.state !== expected;
}
