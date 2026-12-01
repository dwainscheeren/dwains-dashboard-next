import { describe, expect, it } from 'vitest';
import { activeHoliday, inPeriod, msUntilTomorrow, normalizeHolidays } from '../src/utils/holidays';

const both = { holidays: ['christmas', 'new_year'] as never };

describe('holidays', () => {
  it('follow the date', () => {
    expect(activeHoliday(both, new Date(2026, 11, 5))).toBeUndefined();
    expect(activeHoliday(both, new Date(2026, 11, 6))).toBe('christmas');
    expect(activeHoliday(both, new Date(2026, 11, 30, 23, 59))).toBe('christmas');
    expect(activeHoliday(both, new Date(2026, 11, 31))).toBe('new_year');
    expect(activeHoliday(both, new Date(2027, 0, 1, 12))).toBe('new_year');
    expect(activeHoliday(both, new Date(2027, 0, 2))).toBeUndefined();
  });

  it('are off until they are chosen', () => {
    expect(activeHoliday({}, new Date(2026, 11, 25))).toBeUndefined();
    expect(activeHoliday({ holidays: ['new_year'] }, new Date(2026, 11, 25))).toBeUndefined();
    expect(normalizeHolidays(['new_year', 'x', 'christmas'])).toEqual(['christmas', 'new_year']);
  });

  it('a period can run into the new year', () => {
    const period = { from: [12, 31], to: [1, 1] } as { from: [number, number]; to: [number, number] };
    expect(inPeriod(new Date(2026, 5, 1), period)).toBe(false);
    expect(msUntilTomorrow(new Date(2026, 11, 31, 23, 59))).toBe(60_000);
  });
});
