import { describe, expect, it, vi } from 'vitest';
import { ScreenWakeLock, wakeLockSupported } from '../src/utils/wake-lock';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

function setup(visibilityState: DocumentVisibilityState = 'visible') {
  let released: (() => void) | undefined;
  const sentinel = { release: vi.fn(async () => released?.()), addEventListener: vi.fn((_type: string, listener: () => void) => { released = listener; }) };
  const wakeLock = { request: vi.fn(async () => sentinel) };
  let listener: (() => void) | undefined;
  const doc = {
    visibilityState,
    addEventListener: vi.fn((_type: string, fn: () => void) => { listener = fn; }),
    removeEventListener: vi.fn(() => { listener = undefined; }),
  };
  return { lock: new ScreenWakeLock(wakeLock as never, doc as never), wakeLock, sentinel, doc, change: () => listener?.(), drop: () => released?.() };
}

describe('ScreenWakeLock', () => {
  it('holds the screen while it is on', async () => {
    const { lock, wakeLock, sentinel } = setup();
    lock.on();
    lock.on();
    await flush();
    expect(wakeLock.request).toHaveBeenCalledTimes(1);
    expect(lock.held).toBe(true);
    lock.off();
    expect(sentinel.release).toHaveBeenCalled();
    expect(lock.held).toBe(false);
  });

  it('takes the screen again when the page comes back', async () => {
    const { lock, wakeLock, doc, change, drop } = setup();
    lock.on();
    await flush();
    drop();
    expect(lock.held).toBe(false);
    doc.visibilityState = 'hidden';
    change();
    await flush();
    expect(wakeLock.request).toHaveBeenCalledTimes(1);
    doc.visibilityState = 'visible';
    change();
    await flush();
    expect(wakeLock.request).toHaveBeenCalledTimes(2);
  });

  it('lets go when it was turned off while asking, and survives a refusal', async () => {
    const { lock, sentinel } = setup();
    lock.on();
    lock.off();
    await flush();
    expect(sentinel.release).toHaveBeenCalled();
    expect(lock.held).toBe(false);
    const refused = new ScreenWakeLock({ request: async () => { throw new Error('NotAllowedError'); } } as never, setup().doc as never);
    refused.on();
    await flush();
    expect(refused.held).toBe(false);
  });

  it('takes the screen again when the system let it go', async () => {
    vi.useFakeTimers();
    const { lock, wakeLock, drop } = setup();
    lock.on();
    await vi.advanceTimersByTimeAsync(0);
    drop();
    await vi.advanceTimersByTimeAsync(31_000);
    expect(wakeLock.request).toHaveBeenCalledTimes(2);
    expect(lock.held).toBe(true);
    drop();
    lock.off();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(wakeLock.request).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it('does nothing without support', () => {
    expect(wakeLockSupported(undefined)).toBe(false);
    const lock = new ScreenWakeLock(undefined, setup().doc as never);
    expect(() => { lock.on(); lock.off(); }).not.toThrow();
  });
});
