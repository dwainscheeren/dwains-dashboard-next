import { describe, expect, it } from 'vitest';
import type { HassEntity } from '../src/types/home-assistant';
import { activeNotices, dismissNotice, normalizeNotices, noticeMatches, noticeOccurrence, readDismissedNotices } from '../src/utils/notices';

const state = (value: string, last_changed = 't1'): HassEntity =>
  ({ entity_id: 'sensor.x', state: value, attributes: {}, last_changed }) as unknown as HassEntity;
const notice = (condition: any, value?: string) => ({ id: 'n', entity: 'sensor.x', condition, value });

function memoryStorage() {
  const data = new Map<string, string>();
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value) };
}

describe('noticeMatches', () => {
  it('knows when something is active', () => {
    for (const value of ['on', 'open', 'detected', 'home', 'playing', 'cleaning', '3', 'unlocked']) {
      expect(noticeMatches(notice('active'), state(value)), value).toBe(true);
    }
    for (const value of ['off', 'closed', 'locked', 'idle', '0', 'docked', 'unavailable', 'unknown', 'not_home']) {
      expect(noticeMatches(notice('active'), state(value)), value).toBe(false);
    }
  });

  it('compares states and numbers', () => {
    expect(noticeMatches(notice('state', 'Docked'), state('docked'))).toBe(true);
    expect(noticeMatches(notice('not_state', 'docked'), state('cleaning'))).toBe(true);
    expect(noticeMatches(notice('above', '15'), state('20.5'))).toBe(true);
    expect(noticeMatches(notice('above', '20,5'), state('20.5'))).toBe(false);
    expect(noticeMatches(notice('below', '10'), state('9'))).toBe(true);
    expect(noticeMatches(notice('above', '15'), state('warm'))).toBe(false);
    expect(noticeMatches(notice('not_state', 'x'), state('unavailable'))).toBe(false);
    expect(noticeMatches(notice('state', ''), state(''))).toBe(false);
  });
});

describe('notices', () => {
  it('cleans up what is stored', () => {
    expect(normalizeNotices([
      { id: 'a', entity: 'light.a', condition: 'weird', value: 'x', text: '  Hi ', icon: 'not an icon', tap: 'dismiss' },
      { id: 'a', entity: 'light.b', condition: 'active' },
      { id: 'b', entity: 'nodot', condition: 'active' },
      { id: 'c', entity: 'sensor.c', condition: 'above', value: ' 3 ', icon: 'mdi:mailbox' },
    ])).toEqual([
      { id: 'a', entity: 'light.a', condition: 'active', text: 'Hi', tap: 'dismiss' },
      { id: 'c', entity: 'sensor.c', condition: 'above', value: '3', icon: 'mdi:mailbox' },
    ]);
  });

  it('stays dismissed until the entity changes', () => {
    const storage = memoryStorage();
    const settings = { notices: [{ id: 'n', entity: 'sensor.x', condition: 'active' as const }] };
    const first = state('on', 't1');
    const dismissed = dismissNotice(noticeOccurrence(settings.notices[0]!, first), storage);
    expect(activeNotices(settings, { 'sensor.x': first }, dismissed)).toEqual([]);
    expect(activeNotices(settings, { 'sensor.x': state('on', 't2') }, dismissed)).toHaveLength(1);
    expect(readDismissedNotices(storage).size).toBe(1);
    // Only the latest occurrence of a notice is remembered.
    expect([...dismissNotice('n|t2', storage)]).toEqual(['n|t2']);
  });

  it('survives storage that is broken', () => {
    expect(readDismissedNotices({ getItem: () => '{', setItem: () => undefined }).size).toBe(0);
    expect(dismissNotice('n|1', { getItem: () => null, setItem: () => { throw new Error('full'); } }).has('n|1')).toBe(true);
  });
});
