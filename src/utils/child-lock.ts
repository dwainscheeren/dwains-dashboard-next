import { WALL_TABLET_CHANGED_EVENT, readWallTabletPrefs, updateWallTabletPrefs } from './wall-tablet';

// The child lock belongs to one device, like wall tablet mode: the tablet in
// the hall can be locked while the phones are not. Whether it is available and
// whether it is locked are both stored with the device preferences.

/** Hold the lock this long to lock or unlock. */
export const CHILD_LOCK_HOLD_MS = 2000;

export function isChildLockAvailable(dashSegment: string): boolean {
  return readWallTabletPrefs(dashSegment).childLock;
}

export function isChildLocked(dashSegment: string): boolean {
  const prefs = readWallTabletPrefs(dashSegment);
  return prefs.childLock && prefs.childLocked;
}

export function setChildLocked(dashSegment: string, locked: boolean): void {
  updateWallTabletPrefs(dashSegment, { childLocked: locked });
}

/** Fired on window when the lock or another device preference changes. */
export const CHILD_LOCK_CHANGED_EVENT = WALL_TABLET_CHANGED_EVENT;
