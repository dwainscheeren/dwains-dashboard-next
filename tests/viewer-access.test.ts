import { describe, expect, it } from 'vitest';
import type { DwainsDashboardConfig } from '../src/types/strategy';
import { configForViewer, limitedCount, viewerFilter, viewerHidden, viewersOf, withViewers } from '../src/utils/viewer-access';
import { getAreaHiddenEntityIdSet, getHiddenAreaIdSet, isHiddenForViewer, visibleAreasDisplay } from '../src/utils/entity-lookups';
import { persistableConfig, settingsEditorConfig } from '../src/utils/dashboard-config';
import { DwainsDashboardStrategy } from '../src/strategies/dashboard-strategy';
import { restrictNonAdminDashboardSettings } from '../src/utils/security';
import { mockHass } from './helpers';

const access = { areas: { office: ['dwain'], garden: [] }, entities: { 'lock.door': ['dwain', 'lisa'] } };

describe('viewer access', () => {
  it('hides what a user may not see', () => {
    expect(viewerHidden({ viewer_access: access }, 'lisa')).toEqual({ hidden_areas: ['office'], hidden_entities: [] });
    expect(viewerHidden({ viewer_access: access }, 'kid')).toEqual({ hidden_areas: ['office'], hidden_entities: ['lock.door'] });
    expect(viewerHidden({ viewer_access: access }, 'dwain')).toBeUndefined();
    expect(viewerHidden({}, 'kid')).toBeUndefined();
    expect(viewersOf({ viewer_access: access }, 'areas', 'office')).toEqual(['dwain']);
    expect(limitedCount({ viewer_access: access })).toBe(3);
  });

  it('stores only real limits', () => {
    const all = ['dwain', 'lisa'];
    expect(withViewers(undefined, 'areas', 'office', ['dwain'], all)).toEqual({ areas: { office: ['dwain'] } });
    expect(withViewers({ areas: { office: ['dwain'] } }, 'areas', 'office', all, all)).toBeUndefined();
    expect(withViewers({ areas: { office: ['dwain'] } }, 'areas', 'office', [], all)).toBeUndefined();
    expect(withViewers(access, 'entities', 'lock.door', [], all)).toEqual({ areas: access.areas });
  });

  it('adds the limits to the lookups without touching the stored config', () => {
    const config = {
      areas: [{ area_id: 'office', name: 'Office' }, { area_id: 'hall', name: 'Hall' }],
      entities: [{ entity_id: 'light.desk', area_id: 'office', device_id: null }],
      areas_display: { hidden: ['attic'], order: ['hall'] },
      viewer: { hidden_areas: ['office'], hidden_entities: ['lock.door'] },
    } as unknown as DwainsDashboardConfig;
    expect([...getHiddenAreaIdSet(config)]).toEqual(['attic', 'office']);
    expect(getAreaHiddenEntityIdSet(config, 'hall').has('lock.door')).toBe(true);
    expect(visibleAreasDisplay(config)).toEqual({ hidden: ['attic', 'office'], order: ['hall'] });
    expect(visibleAreasDisplay(config)).toBe(visibleAreasDisplay(config));
    expect(config.areas_display).toEqual({ hidden: ['attic'], order: ['hall'] });
    expect(isHiddenForViewer(undefined, config, 'light.desk')).toBe(true);
    expect(isHiddenForViewer(undefined, config, 'lock.door')).toBe(true);
    expect(isHiddenForViewer(undefined, config, 'light.hall')).toBe(false);
    expect(isHiddenForViewer(undefined, { ...config, viewer: undefined }, 'lock.door')).toBe(false);
  });

  it('never stores the limits of one user', () => {
    const config = { settings: {}, viewer: { hidden_areas: ['office'], hidden_entities: [] } };
    expect(persistableConfig(config)).not.toHaveProperty('viewer');
    expect(settingsEditorConfig(config)).not.toHaveProperty('viewer');
  });

  it('is worked out by every card for the current user', async () => {
    const config = { settings: { viewer_access: access } };
    const kid = configForViewer(config, 'kid');
    expect((kid as any).viewer).toEqual({ hidden_areas: ['office'], hidden_entities: ['lock.door'] });
    expect(configForViewer(kid, 'kid')).toBe(kid);
    expect(configForViewer(config, 'dwain')).toBe(config);
    // What was stored for someone else is not used.
    expect(configForViewer({ ...config, viewer: { hidden_areas: ['hall'], hidden_entities: [] } }, 'dwain')).toEqual(config);
    expect((configForViewer(kid, 'lisa') as any).viewer).toEqual({ hidden_areas: ['office'], hidden_entities: [] });
  });

  it('is not part of the generated dashboard, which can be taken over and stored', async () => {
    const hass = mockHass();
    (hass as any).user = { id: 'kid', name: 'Kid', is_admin: false };
    const result = await new DwainsDashboardStrategy().generate({ type: 'custom:dwains-dashboard-next', settings: { viewer_access: access } } as any, hass);
    expect(JSON.stringify(result)).not.toContain('hidden_areas');
  });

  it('hides an entity with its room', () => {
    const hass = {
      user: { id: 'kid' },
      entities: { 'camera.desk': { area_id: 'office' }, 'light.desk': { device_id: 'lamp' }, 'light.hall': { area_id: 'hall' } },
      devices: { lamp: { area_id: 'office' } },
    };
    const filter = viewerFilter(hass, { viewer_access: access });
    expect(['camera.desk', 'light.desk', 'lock.door'].every(filter.hidesEntity)).toBe(true);
    expect(['light.hall', 'calendar.x'].some(filter.hidesEntity)).toBe(false);
    expect(filter.hidesArea('office')).toBe(true);
    const open = viewerFilter({ ...hass, user: { id: 'dwain' } }, { viewer_access: access });
    expect(open.hidesEntity('camera.desk') || open.hidesArea('office')).toBe(false);
  });

  it('keeps someone with limits out of the settings, unless they are an administrator', () => {
    const settings = { viewer_access: access };
    expect(restrictNonAdminDashboardSettings({ user: { id: 'kid', is_admin: false } }, settings)).toBe(true);
    expect(restrictNonAdminDashboardSettings({ user: { id: 'kid', is_admin: true } }, settings)).toBe(false);
    expect(restrictNonAdminDashboardSettings({ user: { id: 'dwain', is_admin: false } }, settings)).toBe(false);
  });
});
