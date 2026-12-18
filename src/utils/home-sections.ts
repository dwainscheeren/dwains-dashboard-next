import type { DwainsDashboardSettings, HomeInformationCardKey, HomeSectionKey } from '../types/strategy';
import type { TranslationKey } from '../i18n';

export const DEFAULT_HOME_SECTIONS_ORDER: HomeSectionKey[] = [
  'favorites', 'areas', 'scenes', 'cameras', 'devices', 'today', 'now_playing', 'todos', 'custom_cards', 'summaries',
];

// Continue to insert missing sections into older saved orders as before.
const LEGACY_HOME_SECTIONS_ORDER: HomeSectionKey[] = [
  'now_playing',
  'today',
  'cameras',
  'areas',
  'devices',
  'todos',
  'custom_cards',
  'favorites',
  'scenes',
  'summaries',
];

interface LocalizedMeta {
  labelKey: TranslationKey;
  icon: string;
  descriptionKey: TranslationKey;
}

export const HOME_SECTION_META: Record<HomeSectionKey, LocalizedMeta> = {
  now_playing: {
    labelKey: 'home_section.now_playing.label',
    icon: 'mdi:music-circle-outline',
    descriptionKey: 'home_section.now_playing.description',
  },
  today: {
    labelKey: 'home_section.today.label',
    icon: 'mdi:calendar-today',
    descriptionKey: 'home_section.today.description',
  },
  summaries: {
    labelKey: 'home_section.summaries.label',
    icon: 'mdi:clipboard-list-outline',
    descriptionKey: 'home_section.summaries.description',
  },
  cameras: {
    labelKey: 'home_section.cameras.label',
    icon: 'mdi:cctv',
    descriptionKey: 'home_section.cameras.description',
  },
  areas: {
    labelKey: 'home_section.areas.label',
    icon: 'mdi:floor-plan',
    descriptionKey: 'home_section.areas.description',
  },
  devices: {
    labelKey: 'home_section.devices.label',
    icon: 'mdi:view-dashboard-outline',
    descriptionKey: 'home_section.devices.description',
  },
  todos: {
    labelKey: 'home_section.todos.label',
    icon: 'mdi:format-list-checks',
    descriptionKey: 'home_section.todos.description',
  },
  custom_cards: {
    labelKey: 'home_section.custom_cards.label',
    icon: 'mdi:cards-outline',
    descriptionKey: 'home_section.custom_cards.description',
  },
  favorites: {
    labelKey: 'home_section.favorites.label',
    icon: 'mdi:star',
    descriptionKey: 'home_section.favorites.description',
  },
  scenes: {
    labelKey: 'home_section.scenes.label',
    icon: 'mdi:palette-outline',
    descriptionKey: 'home_section.scenes.description',
  },
};

export const DEFAULT_HOME_INFORMATION_CARDS: HomeInformationCardKey[] = [
  'people',
  'climate',
  'outdoor_climate',
  'power',
  'device_groups',
];

export const HOME_INFORMATION_CARD_META: Record<HomeInformationCardKey, LocalizedMeta> = {
  people: {
    labelKey: 'home_card.people.label',
    icon: 'mdi:account-group',
    descriptionKey: 'home_card.people.description',
  },
  climate: {
    labelKey: 'home_card.climate.label',
    icon: 'mdi:home-thermometer-outline',
    descriptionKey: 'home_card.climate.description',
  },
  outdoor_climate: {
    labelKey: 'home_card.outdoor_climate.label',
    icon: 'mdi:sun-thermometer-outline',
    descriptionKey: 'home_card.outdoor_climate.description',
  },
  power: {
    labelKey: 'home_card.power.label',
    icon: 'mdi:flash',
    descriptionKey: 'home_card.power.description',
  },
  device_groups: {
    labelKey: 'home_card.device_groups.label',
    icon: 'mdi:view-grid-outline',
    descriptionKey: 'home_card.device_groups.description',
  },
};

export function normalizeHomeSectionsOrder(order?: readonly unknown[]): HomeSectionKey[] {
  const validSections = new Set<HomeSectionKey>(DEFAULT_HOME_SECTIONS_ORDER);
  const normalized = (order || []).filter((section): section is HomeSectionKey =>
    typeof section === 'string' && validSections.has(section as HomeSectionKey)
  );
  const unique = normalized.filter((section, index, all) => all.indexOf(section) === index);
  if (!unique.length) return [...DEFAULT_HOME_SECTIONS_ORDER];
  const missing = LEGACY_HOME_SECTIONS_ORDER.filter(section => !unique.includes(section));

  const merged = [...unique];
  missing.forEach(section => {
    const defaultIndex = LEGACY_HOME_SECTIONS_ORDER.indexOf(section);
    const insertIndex = merged.findIndex(
      current => LEGACY_HOME_SECTIONS_ORDER.indexOf(current) > defaultIndex
    );

    if (insertIndex === -1) {
      merged.push(section);
    } else {
      merged.splice(insertIndex, 0, section);
    }
  });

  return merged;
}

export function normalizeHiddenHomeSections(hidden?: readonly unknown[]): HomeSectionKey[] {
  const validSections = new Set<HomeSectionKey>(DEFAULT_HOME_SECTIONS_ORDER);
  const normalized = (hidden || []).filter((section): section is HomeSectionKey =>
    typeof section === 'string' && validSections.has(section as HomeSectionKey)
  );

  return normalized.filter((section, index, all) => all.indexOf(section) === index);
}

type HomeSectionSettings = Pick<DwainsDashboardSettings, 'home_sections_order' | 'home_sections_hidden' | 'now_playing_bar'>;

/** Whether the section was ever saved in the stored order or hidden list. */
export function isHomeSectionManaged(settings: HomeSectionSettings | null | undefined, section: HomeSectionKey): boolean {
  const stored = [...(settings?.home_sections_order || []), ...(settings?.home_sections_hidden || [])];
  return stored.includes(section);
}

/**
 * Hidden Home sections, including the ones older settings hide: Now playing
 * used to have its own setting, so while it is not managed as a section it
 * stays hidden when `now_playing_bar` is 'off'.
 */
export function resolveHiddenHomeSections(settings?: HomeSectionSettings | null): HomeSectionKey[] {
  const hidden = normalizeHiddenHomeSections(settings?.home_sections_hidden);
  if (
    !hidden.includes('now_playing') &&
    !isHomeSectionManaged(settings, 'now_playing') &&
    settings?.now_playing_bar === 'off'
  ) {
    hidden.push('now_playing');
  }
  return hidden;
}

export function normalizeHiddenHomeInformationCards(hidden?: readonly unknown[]): HomeInformationCardKey[] {
  const validCards = new Set<HomeInformationCardKey>(DEFAULT_HOME_INFORMATION_CARDS);
  const normalized = (hidden || []).filter((card): card is HomeInformationCardKey =>
    typeof card === 'string' && validCards.has(card as HomeInformationCardKey)
  );

  return normalized.filter((card, index, all) => all.indexOf(card) === index);
}
