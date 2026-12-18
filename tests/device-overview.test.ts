import { describe, expect, it } from 'vitest';
import { activityKind, isDeviceActive, isLowBattery, liveRoomAction, matchesDeviceFilter } from '../src/utils/device-overview';
import { entityState } from './helpers';

describe('device overview', () => {
  it('counts battery alerts and percentages without confusing voltage or invalid values', () => {
    const battery = (value:string, unit='%') => entityState('sensor.battery',value,
      { device_class:'battery', unit_of_measurement:unit });
    expect(isLowBattery(battery('20'))).toBe(true);
    for (const value of ['21','-1','unknown','','unavailable']) expect(isLowBattery(battery(value))).toBe(false);
    expect(isLowBattery(battery('3.7','V'))).toBe(false);
    expect(isLowBattery(entityState('binary_sensor.battery','on',{device_class:'battery'}))).toBe(true);
  });

  it('uses the live light states for every group action', () => {
    const ids = ['light.a','light.b'];
    const action = (a: string, b: string) => liveRoomAction('light',ids,{
      'light.a':entityState('light.a',a), 'light.b':entityState('light.b',b),
    });
    expect(action('off','off')).toMatchObject({action:'turn_on',activeCount:0,totalCount:2});
    expect(action('on','off')).toMatchObject({action:'turn_off',activeCount:1,totalCount:2});
    expect(action('off','off')).toMatchObject({action:'turn_on',activeCount:0});
    expect(action('on','on')).toMatchObject({action:'turn_off',activeCount:2});
    expect(action('unavailable','on')).toBeUndefined();
    expect(liveRoomAction('light', ids, {})).toBeUndefined();
  });

  it('distinguishes heating, playback, windows, locks and unavailable states', () => {
    expect(activityKind('binary_sensor.window')).toBe('open');
    expect(isDeviceActive('binary_sensor.window', entityState('binary_sensor.glass','on'))).toBe(true);
    expect(isDeviceActive('lock',entityState('lock.front','unlocked'))).toBe(true);
    expect(isDeviceActive('climate',entityState('climate.ac','heat',{hvac_action:'idle'}))).toBe(false);
    expect(isDeviceActive('climate',entityState('climate.ac','heat',{hvac_action:'heating'}))).toBe(true);
    expect(isDeviceActive('media_player',entityState('media_player.tv','paused'))).toBe(false);
    const offline = entityState('light.kitchen','unavailable');
    expect(matchesDeviceFilter('active','light',offline)).toBe(false);
    expect(matchesDeviceFilter('unavailable','light',offline)).toBe(true);
    expect(matchesDeviceFilter('unavailable','scene',entityState('scene.day','unknown'))).toBe(false);
    expect(matchesDeviceFilter('all','light',offline)).toBe(true);
  });
});
