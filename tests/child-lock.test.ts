import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isChildLockAvailable, isChildLocked, setChildLocked } from '../src/utils/child-lock';
import { MAX_SCREENSAVER_AREAS, normalizeWallTabletPrefs, updateWallTabletPrefs } from '../src/utils/wall-tablet';

describe('child lock', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    const localStorage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    };
    vi.stubGlobal('localStorage', localStorage);
    vi.stubGlobal('window', { localStorage, dispatchEvent: () => true, addEventListener: () => undefined });
  });
  afterEach(() => void vi.unstubAllGlobals());

  it('only locks on a device where it is turned on', () => {
    expect(isChildLockAvailable('dash')).toBe(false);
    setChildLocked('dash', true);
    expect(isChildLocked('dash')).toBe(false);
    updateWallTabletPrefs('dash', { childLock: true });
    expect(isChildLockAvailable('dash')).toBe(true);
    setChildLocked('dash', true);
    expect(isChildLocked('dash')).toBe(true);
    expect(isChildLocked('other-dash')).toBe(false);
  });

  it('is unlocked when it is turned off', () => {
    updateWallTabletPrefs('dash', { childLock: true });
    setChildLocked('dash', true);
    updateWallTabletPrefs('dash', { childLock: false });
    expect(isChildLocked('dash')).toBe(false);
    updateWallTabletPrefs('dash', { childLock: true });
    expect(isChildLocked('dash')).toBe(false);
  });
});

describe('new device preferences', () => {
  it('are read back and cleaned up', () => {
    const prefs = normalizeWallTabletPrefs({
      keepAwake: true,
      screensaverEvents: true,
      screensaverTodos: 'yes',
      screensaverAreas: ['a', 'a', '', 3, 'b', ...Array.from({ length: 20 }, (_, index) => `room_${index}`)],
      childLocked: true,
    });
    expect(prefs).toMatchObject({ keepAwake: true, screensaverEvents: true, screensaverTodos: false, childLock: false, childLocked: false });
    expect(prefs.screensaverAreas.slice(0, 2)).toEqual(['a', 'b']);
    expect(prefs.screensaverAreas).toHaveLength(MAX_SCREENSAVER_AREAS);
  });
});
