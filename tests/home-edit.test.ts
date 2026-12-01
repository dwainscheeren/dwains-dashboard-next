import { describe, expect, it } from 'vitest';
import type { DwainsDashboardConfig } from '../src/types/strategy';
import * as edit from '../src/utils/home-edit';
import { resolveHiddenHomeSections, normalizeHomeSectionsOrder } from '../src/utils/home-sections';
import { applyDashboardSettingsDraft, createDashboardSettingsDraft, settingsEditorConfig } from '../src/utils/dashboard-config';

const config = (extra: object = {}) => ({ areas: [], devices: [], entities: [], settings: {}, ...extra }) as unknown as DwainsDashboardConfig;

/** Runs a change and checks that the config it started from is left alone. */
function change(from: DwainsDashboardConfig, run: (value: DwainsDashboardConfig) => DwainsDashboardConfig): DwainsDashboardConfig {
  const copy = structuredClone(from);
  const result = run(from);
  expect(from).toEqual(copy);
  return result;
}

describe('sections', () => {
  it('are moved around the hidden ones', () => {
    const from = config({ settings: { home_sections_order: ['favorites', 'areas', 'cameras', 'todos'], home_sections_hidden: ['areas'] } });
    const shown = normalizeHomeSectionsOrder(from.settings!.home_sections_order).filter(key => key !== 'areas');
    const moved = [...shown.filter(key => key !== 'todos'), 'todos' as const];
    const order = change(from, value => edit.reorderSections(value, moved)).settings!.home_sections_order!;
    expect(order.filter(key => key !== 'areas')).toEqual(moved);
    expect(order.indexOf('areas')).toBe(normalizeHomeSectionsOrder(from.settings!.home_sections_order).indexOf('areas'));
  });

  it('keep what the older Now playing setting hid', () => {
    const from = config({ settings: { now_playing_bar: 'off' } });
    const result = change(from, value => edit.reorderSections(value, ['favorites', 'areas']));
    expect(resolveHiddenHomeSections(result.settings)).toEqual(['now_playing']);
    expect(resolveHiddenHomeSections(change(from, value => edit.setSectionHidden(value, 'todos', true)).settings).sort()).toEqual(['now_playing', 'todos']);
    expect(resolveHiddenHomeSections(edit.setSectionHidden(result, 'now_playing', false).settings)).toEqual([]);
  });
});

describe('favorites and scenes', () => {
  it('keep the ones that are not on the page now', () => {
    const from = config({ favorites: ['light.a', 'light.gone', 'light.b', 'light.c'] });
    expect(change(from, value => edit.reorderFavorites(value, ['light.c', 'light.a', 'light.b'])).favorites).toEqual(['light.c', 'light.gone', 'light.a', 'light.b']);
    expect(change(from, value => edit.removeFavorite(value, 'light.b')).favorites).toEqual(['light.a', 'light.gone', 'light.c']);
    expect(change(from, value => edit.setFavorites(value, ['light.a', 'light.a', 'light.x'])).favorites).toEqual(['light.a', 'light.x']);
    expect(edit.reorderFavorites(config(), ['light.a']).favorites).toEqual(['light.a']);
  });

  it('only scenes and scripts are scenes', () => {
    const from = config({ settings: { home_scenes: ['scene.a', 'script.b', 'scene.c'] } });
    expect(change(from, value => edit.reorderScenes(value, ['scene.c', 'scene.a'])).settings!.home_scenes).toEqual(['scene.c', 'script.b', 'scene.a']);
    expect(edit.setScenes(from, ['scene.a', 'light.x']).settings!.home_scenes).toEqual(['scene.a']);
  });
});

describe('rooms', () => {
  const from = config({ areas: [{ area_id: 'b', name: 'B' }, { area_id: 'a', name: 'A' }], areas_display: { hidden: ['x', 'b', 'a'], sort_mode: 'alphabetical' } });

  it('get their own order when one is moved, also the rooms of one floor', () => {
    const result = change(from, value => edit.reorderAreas(value, ['r3', 'r1'], ['r1', 'x', 'r2', 'r3']));
    expect(result.areas_display).toEqual({ hidden: ['x', 'b', 'a'], order: ['r3', 'x', 'r2', 'r1'], sort_mode: 'custom' });
  });

  it('are hidden and shown', () => {
    expect(change(from, value => edit.setAreaHidden(value, 'k', true)).areas_display!.hidden).toEqual(['x', 'b', 'a', 'k']);
    expect(edit.setAreaHidden(from, 'b', false).areas_display!.hidden).toEqual(['x', 'a']);
    expect(edit.hiddenAreas(from).map(area => area.area_id)).toEqual(['a', 'b']);
  });
});

describe('cameras, to-do lists and house information', () => {
  it('cameras', () => {
    const from = config({ settings: { home_camera_order: ['camera.a', 'camera.off', 'camera.b'], home_cameras_hidden: ['camera.x'] } });
    expect(change(from, value => edit.reorderCameras(value, ['camera.b', 'camera.a', 'camera.new'])).settings!.home_camera_order).toEqual(['camera.b', 'camera.off', 'camera.a', 'camera.new']);
    expect(edit.setCameraHidden(from, 'camera.a', true).settings!.home_cameras_hidden).toEqual(['camera.x', 'camera.a']);
    expect(edit.setCameraHidden(from, 'camera.x', false).settings!.home_cameras_hidden).toEqual([]);
  });

  it('to-do lists', () => {
    const settings = { home_todos_order: ['todo.c', 'todo.a'], home_todos_hidden: ['todo.b'] };
    expect(edit.arrangeTodos(['todo.a', 'todo.b', 'todo.c', 'todo.d'], settings)).toEqual(['todo.c', 'todo.a', 'todo.d']);
    expect(edit.arrangeTodos(['todo.a', 'todo.b'], undefined)).toEqual(['todo.a', 'todo.b']);
    expect(edit.arrangeTodos(['todo.a'], { home_todos_order: 'x', home_todos_hidden: 'y' } as never)).toEqual(['todo.a']);
    const from = config({ settings });
    expect(change(from, value => edit.setTodoHidden(value, 'todo.b', false)).settings).toEqual({ home_todos_order: ['todo.c', 'todo.a'] });
    expect(edit.reorderTodos(from, ['todo.a', 'todo.d', 'todo.c']).settings!.home_todos_order).toEqual(['todo.a', 'todo.d', 'todo.c']);
  });

  it('house information', () => {
    expect(edit.normalizeHomeInformationOrder(['power', 'nonsense', 'power'])).toEqual(['power', 'people', 'climate', 'outdoor_climate', 'device_groups']);
    const from = config({ settings: { home_information_cards_hidden: ['climate'] } });
    expect(edit.reorderInformation(from, ['power', 'people', 'outdoor_climate', 'device_groups']).settings!.home_information_cards_order)
      .toEqual(['power', 'climate', 'people', 'outdoor_climate', 'device_groups']);
    expect(edit.setInformationHidden(from, 'power', true).settings!.home_information_cards_hidden).toEqual(['climate', 'power']);
    expect(edit.setInformationHidden(from, 'climate', false).settings!.home_information_cards_hidden).toEqual([]);
  });
});

describe('own cards and size', () => {
  const card = (id: string, type = 'tile') => ({ id, card: { type } });

  it('cards are moved, removed, added and replaced', () => {
    const from = config({ home_custom_cards: [card('a'), card('b'), card('c')] });
    const ids = (value: DwainsDashboardConfig) => value.home_custom_cards!.map(entry => entry.id);
    expect(ids(change(from, value => edit.reorderHomeCards(value, ['c', 'a', 'b'])))).toEqual(['c', 'a', 'b']);
    expect(ids(edit.removeHomeCard(from, 'b'))).toEqual(['a', 'c']);
    expect(ids(edit.putHomeCard(from, card('d')))).toEqual(['a', 'b', 'c', 'd']);
    expect(edit.putHomeCard(from, card('b', 'glance')).home_custom_cards![1]).toEqual(card('b', 'glance'));
    expect(ids(edit.putHomeCard(config(), card('x')))).toEqual(['x']);
  });

  it('cards that are stored without an id are not lost', () => {
    const odd = { card: { type: 'old' } };
    const from = config({ home_custom_cards: [odd, card('a'), null, card('b')] });
    expect(edit.reorderHomeCards(from, ['b', 'a']).home_custom_cards).toEqual([card('b'), card('a'), odd, null]);
    expect(edit.removeHomeCard(from, 'a').home_custom_cards).toEqual([odd, null, card('b')]);
    expect(edit.putHomeCard(from, card('b', 'glance')).home_custom_cards).toEqual([odd, card('a'), null, card('b', 'glance')]);
  });

  it('tiles are made wide and normal again', () => {
    const wide = change(config(), value => edit.toggleWideTile(value, 'favorites', 'light.a'));
    expect(edit.isWideTile(wide.settings, 'favorites', 'light.a')).toBe(true);
    expect(edit.isWideTile(wide.settings, 'cameras', 'light.a')).toBe(false);
    expect(edit.toggleWideTile(wide, 'favorites', 'light.a').settings).toEqual({});
    expect(edit.isWideTile({ home_wide_tiles: 'x' } as never, 'areas', 'a')).toBe(false);
  });
});

describe('saving the edit mode', () => {
  const stored = { type: 'custom:dwains-dashboard-next', favorites: ['light.a', 'light.b'], settings: { show_time: false } };

  it('only stores what was changed, also when something else changed meanwhile', () => {
    const before = settingsEditorConfig(stored);
    const after = settingsEditorConfig(edit.reorderFavorites(stored as never, ['light.b', 'light.a']));
    const latest = { ...stored, settings: { show_time: true }, pages: [{ id: 'new' }] };
    expect(applyDashboardSettingsDraft(latest, createDashboardSettingsDraft(before, after)!)).toEqual({ ...latest, favorites: ['light.b', 'light.a'] });
  });

  it('the last one to finish wins when both changed the same', () => {
    const before = settingsEditorConfig(stored);
    const after = settingsEditorConfig(edit.reorderFavorites(stored as never, ['light.b', 'light.a']));
    const draft = createDashboardSettingsDraft(before, after)!;
    const latest = { ...stored, favorites: ['light.c'] };
    expect(() => applyDashboardSettingsDraft(latest, draft)).toThrow();
    expect(applyDashboardSettingsDraft(latest, draft, true).favorites).toEqual(['light.b', 'light.a']);
  });
});
