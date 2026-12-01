import type { DwainsDashboardSettings, HolidayKey } from '../types/strategy';

// Decorations on special dates. They are drawn by the dashboard itself, follow
// the local date of the device and are off until they are turned on.

export const HOLIDAY_KEYS: readonly HolidayKey[] = Object.freeze(['christmas', 'new_year']);
/** Fired on window by the settings page: `detail.holiday` shows the decoration for a moment. */
export const HOLIDAY_PREVIEW_EVENT = 'dwains-dashboard-next-holiday-preview';
export const HOLIDAY_PREVIEW_MS = 12_000;

interface HolidayPeriod {
  /** Month (1 to 12) and day, both included. */
  from: [number, number];
  to: [number, number];
}

const PERIODS: Record<HolidayKey, HolidayPeriod> = {
  christmas: { from: [12, 6], to: [12, 30] },
  new_year: { from: [12, 31], to: [1, 1] },
};

function dayNumber([month, day]: [number, number]): number {
  return month * 100 + day;
}

/** Whether the date falls in the period; a period may run into the new year. */
export function inPeriod(date: Date, period: HolidayPeriod): boolean {
  const today = dayNumber([date.getMonth() + 1, date.getDate()]);
  const from = dayNumber(period.from);
  const to = dayNumber(period.to);
  return from <= to ? today >= from && today <= to : today >= from || today <= to;
}

export function normalizeHolidays(value: unknown): HolidayKey[] {
  if (!Array.isArray(value)) return [];
  return HOLIDAY_KEYS.filter(key => value.includes(key));
}

/** The decoration to show on this date, or undefined. */
export function activeHoliday(
  settings: DwainsDashboardSettings | null | undefined,
  date: Date
): HolidayKey | undefined {
  return normalizeHolidays(settings?.holidays).find(key => inPeriod(date, PERIODS[key]));
}

/** Milliseconds until the next local midnight, when the decoration can change. */
export function msUntilTomorrow(date: Date): number {
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return Math.max(1000, tomorrow.getTime() - date.getTime());
}
