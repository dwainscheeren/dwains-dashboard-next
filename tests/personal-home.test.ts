import { describe, expect, it } from 'vitest';
import { currentPeriod, editPeriod, navigationStyle, resetHomeLayout, needsAttention, personalHomeKey, prioritize,
  readPersonalHome } from '../src/utils/personal-home';
import { entityState } from './helpers';

describe('personal home', () => {
  it('detects Android browsers and allows an explicit choice on each browser', () => {
    expect(navigationStyle('auto', 'Mozilla/5.0 (Linux; Android 15; Pixel)')).toBe('android');
    expect(navigationStyle('auto', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18)')).toBe('ios');
    expect(navigationStyle('auto', 'Macintosh')).toBe('ios');
    expect(navigationStyle('ios', 'Android')).toBe('ios');
    expect(navigationStyle('android', 'iPad')).toBe('android');
    expect(readPersonalHome('{"navigation":"invalid"}').navigation).toBe('auto');
  });

  it('keeps unsaved changes independent from the stored layout and the other period', () => {
    const original = readPersonalHome('{"navigation":"ios","away":"script.out","sleep":"scene.night","mode":"auto"}');
    const changed = editPeriod(original, 'night', { favorites: ['light.bedroom'], first: 'scenes' });
    expect(original.night.favorites).toEqual([]);
    expect(changed.day.first).toBeUndefined();
    expect(changed.mode).toBe('auto');
    expect(changed.night.first).toBe('scenes');
    expect(resetHomeLayout(changed)).toMatchObject({
      navigation:'ios', away:'script.out', sleep:'scene.night', mode:'default', night:{ favorites:[] },
    });
  });

  it('requires an authenticated profile and separates dashboards and users', () => {
    expect(personalHomeKey('home')).toBeUndefined();
    expect(personalHomeKey('one','user')).not.toBe(personalHomeKey('two','user'));
    expect(personalHomeKey('home','one')).not.toBe(personalHomeKey('home','two'));
  });

  it('handles invalid and old storage and does not reveal hidden items', () => {
    expect(readPersonalHome('{').mode).toBe('default');
    expect(readPersonalHome('null').day.favorites).toEqual([]);
    const p = readPersonalHome('{"mode":"day","day":{"first":"invalid","favorites":[42,"b","z","b"]}}');
    expect(p.day.first).toBeUndefined();
    expect(prioritize(['a','b','c'], p.day.favorites)).toEqual(['b','a','c']);
  });

  it('honors fixed views, the night signal and clock boundaries', () => {
    const p = readPersonalHome();
    expect(currentPeriod(p, 0)).toBeUndefined();
    p.mode = 'night';
    expect(currentPeriod(p, 12, 'off')).toBe('night');
    p.mode = 'auto';
    expect([6,7,21,22].map(hour => currentPeriod(p,hour,'unavailable'))).toEqual(['night','day','day','night']);
    expect(currentPeriod(p, 23, 'above_horizon')).toBe('day');
    expect(currentPeriod(p, 10, 'below_horizon')).toBe('night');
    expect(currentPeriod(p, 14, 'on')).toBe('night');
    expect(currentPeriod(p, 2, 'off')).toBe('day');
  });

  it('keeps open, unlocked and uncertain readings visible in checks', () => {
    expect(needsAttention(entityState('light.hall','off'))).toBe(false);
    expect(needsAttention(entityState('lock.front','locked'))).toBe(false);
    for (const state of ['unlocked','jammed','unknown','unavailable']) {
      expect(needsAttention(entityState('lock.front',state))).toBe(true);
    }
    expect(needsAttention(entityState('binary_sensor.hall','on',{device_class:'motion'}))).toBe(false);
    expect(needsAttention(entityState('binary_sensor.front','on',{device_class:'window'}))).toBe(true);
    expect(needsAttention(entityState('cover.car','opening',{device_class:'garage'}))).toBe(true);
  });
});
