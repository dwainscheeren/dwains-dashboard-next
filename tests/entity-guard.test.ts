import { describe, expect, it, vi } from 'vitest';
import { ConfirmGate, entityGuard, groupNeedsConfirmation, isControllableEntity, normalizeEntityIds, unlockedEntityIds } from '../src/utils/entity-guard';

const settings = { confirm_entities: ['switch.freezer'], child_lock_entities: ['cover.garage', 'switch.freezer'] };

function fakeTimers() {
  let callback: (() => void) | undefined;
  return {
    set: vi.fn((fn: () => void) => { callback = fn; return 1; }),
    clear: vi.fn(() => { callback = undefined; }),
    run: () => callback?.(),
  };
}

describe('entityGuard', () => {
  it('asks first, and the child lock wins', () => {
    expect(entityGuard(settings, 'switch.freezer', false)).toBe('confirm');
    expect(entityGuard(settings, 'switch.freezer', true)).toBe('locked');
    expect(entityGuard(settings, 'cover.garage', false)).toBe('none');
    expect(entityGuard(settings, 'cover.garage', true)).toBe('locked');
    expect(entityGuard(undefined, 'light.x', true)).toBe('none');
  });

  it('keeps locked entities out of group actions', () => {
    expect(unlockedEntityIds(settings, ['cover.garage', 'light.x'], true)).toEqual(['light.x']);
    expect(unlockedEntityIds(settings, ['cover.garage', 'light.x'], false)).toEqual(['cover.garage', 'light.x']);
  });

  it('asks for a group with a protected entity', () => {
    expect(groupNeedsConfirmation(settings, ['light.x', 'switch.freezer'])).toBe(true);
    expect(groupNeedsConfirmation(settings, ['light.x'])).toBe(false);
  });

  it('looks inside groups and scenes', () => {
    const states = {
      'light.group': { attributes: { entity_id: ['light.x', 'light.nested'] } },
      'light.nested': { attributes: { entity_id: ['switch.freezer', 'light.group'] } },
      'scene.night': { attributes: { entity_id: ['cover.garage'] } },
      'light.odd': { attributes: { entity_id: 'switch.freezer' } },
    } as never;
    expect(entityGuard(settings, 'light.group', false, states)).toBe('confirm');
    expect(entityGuard(settings, 'light.group', true, states)).toBe('locked');
    expect(entityGuard(settings, 'scene.night', true, states)).toBe('locked');
    expect(entityGuard(settings, 'scene.night', false, states)).toBe('none');
    expect(entityGuard(settings, 'light.odd', true, states)).toBe('none');
    expect(unlockedEntityIds(settings, ['light.group', 'light.x'], true, states)).toEqual(['light.x']);
    expect(groupNeedsConfirmation(settings, ['light.group'], states)).toBe(true);
  });

  it('normalizes stored lists', () => {
    expect(normalizeEntityIds(['light.a', 'light.a', 3, 'nodot', null])).toEqual(['light.a']);
    expect(normalizeEntityIds('light.a')).toEqual([]);
    expect(isControllableEntity('light.a')).toBe(true);
    expect(isControllableEntity('sensor.a')).toBe(false);
  });
});

describe('ConfirmGate', () => {
  it('accepts the second tap on the same control', () => {
    const changed = vi.fn();
    const gate = new ConfirmGate(changed, fakeTimers());
    expect(gate.request('light.a', 'toggle')).toBe(false);
    expect(gate.isArmed('light.a')).toBe(true);
    expect(gate.request('light.a', 'toggle')).toBe(true);
    expect(gate.isArmed('light.a')).toBe(false);
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it('does not confirm another action or entity', () => {
    const gate = new ConfirmGate(() => undefined, fakeTimers());
    expect(gate.request('cover.a', 'open_cover')).toBe(false);
    expect(gate.request('cover.a', 'close_cover')).toBe(false);
    expect(gate.request('cover.b', 'close_cover')).toBe(false);
    expect(gate.isArmed('cover.a')).toBe(false);
  });

  it('forgets the first tap after a while', () => {
    const timers = fakeTimers();
    const gate = new ConfirmGate(() => undefined, timers);
    gate.request('light.a', 'toggle');
    timers.run();
    expect(gate.isArmed('light.a')).toBe(false);
    expect(gate.request('light.a', 'toggle')).toBe(false);
  });
});
