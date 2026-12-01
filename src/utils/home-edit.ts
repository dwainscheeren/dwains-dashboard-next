import type { AreaConfig, DwainsDashboardConfig, DwainsDashboardSettings, HomeCustomCard, HomeInformationCardKey, HomeSectionKey } from '../types/strategy';
import { mergeReorderedSubset } from './list-order';
import {
  DEFAULT_HOME_INFORMATION_CARDS,
  normalizeHomeSectionsOrder,
  normalizeHiddenHomeInformationCards,
  resolveHiddenHomeSections,
} from './home-sections';
import { normalizeHomeScenes } from './home-scenes';

// The changes of the edit mode on Home. Every function returns a new config
// and leaves the given one alone, so a step can be undone by going back to it.

type Config = DwainsDashboardConfig;

function withSettings(config: Config, patch: Partial<DwainsDashboardSettings>): Config {
  const settings: DwainsDashboardSettings = { ...config.settings, ...patch };
  for (const key of Object.keys(patch) as Array<keyof DwainsDashboardSettings>) {
    if (settings[key] === undefined) delete settings[key];
  }
  return { ...config, settings };
}

function unique<T>(list: readonly T[]): T[] {
  return list.filter((item, index) => list.indexOf(item) === index);
}

const without = <T>(list: readonly T[] | undefined, item: T): T[] => (list || []).filter(entry => entry !== item);
const withItem = <T>(list: readonly T[] | undefined, item: T): T[] => unique([...(list || []), item]);
const orUndefined = <T>(list: T[]): T[] | undefined => (list.length ? list : undefined);

// ---- Sections -------------------------------------------------------------------

/** `shown` is the new order of the sections on the page; hidden ones keep their place. */
export function reorderSections(config: Config, shown: readonly HomeSectionKey[]): Config {
  return withSettings(config, {
    home_sections_order: mergeReorderedSubset(normalizeHomeSectionsOrder(config.settings?.home_sections_order), shown),
    // A stored order also decides about sections that follow an older setting until then.
    home_sections_hidden: resolveHiddenHomeSections(config.settings),
  });
}

export function setSectionHidden(config: Config, section: HomeSectionKey, hidden: boolean): Config {
  const now = resolveHiddenHomeSections(config.settings);
  return withSettings(config, {
    home_sections_order: normalizeHomeSectionsOrder(config.settings?.home_sections_order),
    home_sections_hidden: hidden ? withItem(now, section) : without(now, section),
  });
}

// ---- Favorites and scenes ----------------------------------------------------------

/** Favorites that are not on the page, for example because they are unavailable now, keep their place. */
export function reorderFavorites(config: Config, shown: readonly string[]): Config {
  return { ...config, favorites: mergeReorderedSubset(config.favorites || [], shown) };
}

export function removeFavorite(config: Config, entityId: string): Config {
  return { ...config, favorites: without(config.favorites, entityId) };
}

/** The favorites after picking in the list of entities. New ones go at the end. */
export function setFavorites(config: Config, picked: readonly string[]): Config {
  return { ...config, favorites: unique(picked) };
}

export function reorderScenes(config: Config, shown: readonly string[]): Config {
  return withSettings(config, { home_scenes: mergeReorderedSubset(normalizeHomeScenes(config.settings?.home_scenes), shown) });
}

export function setScenes(config: Config, picked: readonly string[]): Config {
  return withSettings(config, { home_scenes: normalizeHomeScenes(picked) });
}

// ---- Rooms ------------------------------------------------------------------------

/**
 * `shown` is the new order of some rooms, such as the ones of a floor.
 * `all` are all rooms in the order they have now, also the hidden ones.
 */
export function reorderAreas(config: Config, shown: readonly string[], all: readonly string[]): Config {
  return {
    ...config,
    areas_display: { ...config.areas_display, order: mergeReorderedSubset(all, shown), sort_mode: 'custom' },
  };
}

export function setAreaHidden(config: Config, areaId: string, hidden: boolean): Config {
  const list = config.areas_display?.hidden;
  const areas_display = { ...config.areas_display, hidden: hidden ? withItem(list, areaId) : without(list, areaId) };
  return { ...config, areas_display };
}

/** The rooms that are hidden on the dashboard and still exist, by name. */
export function hiddenAreas(config: Config): AreaConfig[] {
  const hidden = new Set(config.areas_display?.hidden || []);
  return (config.areas || []).filter(area => hidden.has(area.area_id)).sort((a, b) => a.name.localeCompare(b.name));
}

// ---- Cameras, to-do lists and house information --------------------------------------

export function reorderCameras(config: Config, shown: readonly string[]): Config {
  return withSettings(config, { home_camera_order: mergeReorderedSubset(config.settings?.home_camera_order || [], shown) });
}

export function setCameraHidden(config: Config, entityId: string, hidden: boolean): Config {
  const list = config.settings?.home_cameras_hidden;
  return withSettings(config, { home_cameras_hidden: hidden ? withItem(list, entityId) : without(list, entityId) });
}

export function reorderTodos(config: Config, shown: readonly string[]): Config {
  return withSettings(config, { home_todos_order: mergeReorderedSubset(config.settings?.home_todos_order || [], shown) });
}

export function setTodoHidden(config: Config, entityId: string, hidden: boolean): Config {
  const list = config.settings?.home_todos_hidden;
  return withSettings(config, { home_todos_hidden: orUndefined(hidden ? withItem(list, entityId) : without(list, entityId)) });
}

/** To-do lists in the chosen order, new ones at the end, without the hidden ones. */
export function arrangeTodos(lists: readonly string[], settings: DwainsDashboardSettings | undefined): string[] {
  const order: readonly string[] = Array.isArray(settings?.home_todos_order) ? settings.home_todos_order : [];
  const hidden = new Set(Array.isArray(settings?.home_todos_hidden) ? settings.home_todos_hidden : []);
  const place = (id: string) => {
    const index = order.indexOf(id);
    return index === -1 ? order.length : index;
  };
  return lists.filter(id => !hidden.has(id)).sort((a, b) => place(a) - place(b));
}

export function normalizeHomeInformationOrder(order?: readonly unknown[]): HomeInformationCardKey[] {
  const known = new Set<unknown>(DEFAULT_HOME_INFORMATION_CARDS);
  const chosen = unique((Array.isArray(order) ? order : []).filter((key): key is HomeInformationCardKey => known.has(key)));
  return [...chosen, ...DEFAULT_HOME_INFORMATION_CARDS.filter(key => !chosen.includes(key))];
}

export function reorderInformation(config: Config, shown: readonly HomeInformationCardKey[]): Config {
  return withSettings(config, {
    home_information_cards_order: mergeReorderedSubset(normalizeHomeInformationOrder(config.settings?.home_information_cards_order), shown),
  });
}

export function setInformationHidden(config: Config, card: HomeInformationCardKey, hidden: boolean): Config {
  const list = normalizeHiddenHomeInformationCards(config.settings?.home_information_cards_hidden);
  return withSettings(config, { home_information_cards_hidden: hidden ? withItem(list, card) : without(list, card) });
}

// ---- Own cards -----------------------------------------------------------------------

export function reorderHomeCards(config: Config, shown: readonly string[]): Config {
  const cards = config.home_custom_cards || [];
  // Entries without an id are not on the page. They stay behind the others.
  const named = cards.filter(card => card?.id);
  const order = mergeReorderedSubset(named.map(card => card.id), shown);
  return {
    ...config,
    home_custom_cards: [...order.flatMap(id => named.filter(card => card.id === id)), ...cards.filter(card => !card?.id)],
  };
}

export function removeHomeCard(config: Config, id: string): Config {
  return { ...config, home_custom_cards: (config.home_custom_cards || []).filter(card => card?.id !== id) };
}

export function putHomeCard(config: Config, card: HomeCustomCard): Config {
  const cards = config.home_custom_cards || [];
  return {
    ...config,
    home_custom_cards: cards.some(entry => entry?.id === card.id)
      ? cards.map(entry => (entry?.id === card.id ? card : entry))
      : [...cards, card],
  };
}

// ---- Size -------------------------------------------------------------------------------

export type WideList = 'favorites' | 'areas' | 'cameras';

const wideKey = (list: WideList, id: string): string => `${list}:${id}`;

export function isWideTile(settings: DwainsDashboardSettings | undefined, list: WideList, id: string): boolean {
  return Array.isArray(settings?.home_wide_tiles) && settings.home_wide_tiles.includes(wideKey(list, id));
}

export function toggleWideTile(config: Config, list: WideList, id: string): Config {
  const key = wideKey(list, id);
  const now = Array.isArray(config.settings?.home_wide_tiles) ? config.settings.home_wide_tiles : [];
  return withSettings(config, { home_wide_tiles: orUndefined(now.includes(key) ? without(now, key) : withItem(now, key)) });
}
