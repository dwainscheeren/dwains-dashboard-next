import { describe, expect, it, vi } from 'vitest';
import { activityWindow, deviceActivity, fetchRoomActivity, sensorActivity } from '../src/utils/room-activity';
import { entityState, hassWithStates } from './helpers';

const period = { start: 1000, end: 86400000 };
const now = Date.parse('2026-04-04T14:25:00Z');
const sec = now / 1000;

describe('room calendar', () => {
  it.each([
    ['2026-03-30', '2026-03-28T23:00Z', 23],
    ['2026-10-26', '2026-10-24T22:00Z', 25],
  ] as const)('uses the entire previous day on %s in Amsterdam', (day, start, hours) => {
    const window = activityWindow('yesterday', Date.parse(day + 'T09:00Z'), 'Europe/Amsterdam');
    expect(window.start).toBe(Date.parse(start));
    expect(window.end - window.start).toBe(hours * 3600000);
  });

  it('includes the current calendar day in the week and respects non-hour offsets', () => {
    const time = Date.parse('2026-03-31T19:00Z');
    expect(activityWindow('today', time, 'Asia/Kathmandu')).toEqual({start: Date.parse('2026-03-31T18:15Z'), end:time});
    expect(activityWindow('week', time, 'Europe/Amsterdam')).toEqual({start: Date.parse('2026-03-24T23:00Z'), end:time});
    expect(activityWindow('today', now, 'bad/zone')).toEqual(activityWindow('today', now));
  });
});

describe('device events', () => {
  it('excludes the baseline, duplicates, unknown states, reconnections and the end boundary', () => {
    const light = entityState('light.desk', 'off');
    expect(deviceActivity(light, [
      {lu:0.999,s:'off'}, {lu:1,s:'on'}, {lu:2,s:'on'}, {lu:3,s:'unavailable'}, {lc:4,s:'on'},
      {lu:5,s:'unknown'}, {lu:6,s:'on'}, {lc:7,s:'off'}, {lu:86400,s:'on'}, {s:'on'}, null,
    ], period)).toEqual([
      {id:'light.desk', time:1000, state:'on', action:'on'},
      {id:'light.desk', time:7000, state:'off', action:'off'},
    ]);
  });

  it.each([
    ['binary_sensor.window', 'window', ['on','off'], ['opened','closed']],
    ['binary_sensor.door', 'door', ['on','off'], ['opened','closed']],
    ['lock.front', '', ['unlocking','unlocked','locking','locked'], ['unlocked','locked']],
    ['cover.blinds', 'blind', ['opening','open','closing','closed'], ['opened','closed']],
    ['media_player.tv', 'tv', ['on','buffering','playing','paused','off'], ['on','playing','paused','off']],
    ['switch.coffee', 'outlet', ['on','off'], ['on','off']],
  ] as const)('describes %s and skips transient states', (id, device_class, states, expected) => {
    const entity = entityState(id,'off',{device_class});
    const rows = states.map((s, i) => ({s,lu:i+1}));
    expect(deviceActivity(entity, rows, period).map(e => e.action)).toEqual(expected);
  });

  it('groups repeat motion and omits sensor resets', () => {
    const motion = entityState('binary_sensor.hall','off',{device_class:'motion'});
    const rows = [1,5,20,45,181,190].map((lu,i) => ({lu,s:i%2 ? 'off' : 'on'}));
    expect(deviceActivity(motion,rows,period).map(e => [e.action,e.time]))
      .toEqual([['motion',1000],['motion',181000]]);
  });

  it('uses the time of the HVAC action even when the thermostat mode stays the same', () => {
    const thermostat = entityState('climate.room','heat');
    const heat = (lu:number, hvac_action:string) => ({s:'heat',a:{hvac_action},lc:0,lu});
    const rows = [heat(0,'idle'), heat(3,'idle'), heat(4,'heating'), heat(5,'heating'),
      heat(15,'idle'), heat(40,'heating'), heat(70,'idle'), heat(90,'cooling')];
    expect(deviceActivity(thermostat,rows,period).map(e => [e.action,e.time])).toEqual([
      ['heating',40000],['heating_stopped',70000],['cooling',90000],
    ]);
    expect(deviceActivity(thermostat,[heat(0,'heating'), heat(1,'heating')],period)).toEqual([]);
  });
});

describe('room measurement events', () => {
  it.each([
    ['temperature','°C',20,21], ['temperature','°F',68,69.8],
    ['humidity','%',56,61], ['carbon_dioxide','ppm',680,880],
  ] as const)('filters small changes to %s (%s) and limits repeat readings', (device_class,unit,low,high) => {
    const sensor = entityState('sensor.air','0',{device_class,unit_of_measurement:unit});
    const points = [low,high-0.1,high,low,low].map((value,i)=>({time:i*900000,value}));
    expect(sensorActivity(sensor,points,period).map(e=>[e.time,Number(e.from),Number(e.state)]))
      .toEqual([[1800000,low,high],[3600000,high,low]]);
  });
});

describe('room history requests', () => {
  it('never sends an unrestricted query or returns another room, even with no visible entities', async () => {
    const callWS = vi.fn().mockResolvedValue({'light.desk':[{lu:sec-1,s:'on'}], 'light.hidden':[{lu:sec-1,s:'on'}]});
    const hass = hassWithStates([entityState('light.desk','on'),entityState('light.hidden','on'),
      entityState('sensor.power','10',{device_class:'power'})],{callWS});
    expect((await fetchRoomActivity(hass, [], 'today', now)).events).toEqual([]);
    await fetchRoomActivity(hass, ['sensor.power','light.unknown'], 'today', now);
    expect(callWS).not.toHaveBeenCalled();
    const {events} = await fetchRoomActivity(hass,['light.desk','light.desk'],'today',now);
    expect(events.map(e=>e.id)).toEqual(['light.desk']);
    expect(callWS).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      type:'history/history_during_period', entity_ids:['light.desk'], no_attributes:true,
    }));
  });

  it('separates thermostat attributes and averaged sensors, and merges by time without dropping older pages', async () => {
    const callWS = vi.fn(async msg => {
      if (msg.statistic_ids) return { 'sensor.co2':[{start:now-600000,mean:600},{start:now-300000,mean:820}] };
      if (!msg.no_attributes) return { 'climate.room': [
        {s:'heat',lu:sec-90,a:{hvac_action:'idle'}}, {s:'heat',lu:sec-1,a:{hvac_action:'heating'}},
      ]};
      return { 'light.room':Array.from({length:25},(_,i)=>({lu:sec-60+i,s:i%2 ? 'on' : 'off'})) };
    });
    const hass = hassWithStates([entityState('light.room','off'),entityState('climate.room','heat'),
      entityState('sensor.co2','820',{device_class:'carbon_dioxide',state_class:'measurement'})],{callWS});
    const result = await fetchRoomActivity(hass, Object.keys(hass.states), 'week', now);
    expect(result.incomplete).toBe(false);
    expect(result.events).toHaveLength(27);
    expect(result.events[0]?.action).toBe('heating');
    expect(result.events[26]?.from).toBe('600');
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({entity_ids:['climate.room'],no_attributes:false}));
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      statistic_ids:['sensor.co2'],period:'5minute',types:['mean'],
    }));
  });

  it('retains the available devices when statistics fail', async () => {
    const callWS = vi.fn(async msg => {
      if (msg.statistic_ids) throw Error('unavailable');
      return { 'light.desk':[{lu:sec-20,s:'off'}] };
    });
    const hass = hassWithStates([entityState('light.desk','off'),
      entityState('sensor.temp','21',{device_class:'temperature',state_class:'measurement'})],{callWS});
    const result = await fetchRoomActivity(hass, Object.keys(hass.states), 'today', now);
    expect(result.incomplete).toBe(true);
    expect(result.events.map(e=>e.id)).toEqual(['light.desk']);
  });
});
