import type { DwainsDashboardConfig, DwainsDashboardSettings } from '../types/strategy';

// The first-run setup opens by itself on a dashboard that was just created.
// A dashboard that has been used before never opens it: those may have been
// set up for years without this marker.

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.values(value as object).every(isEmpty);
  return false;
}

/** Nothing was chosen or recorded yet on this dashboard. */
export function isFreshDashboard(config: DwainsDashboardConfig | null | undefined): boolean {
  if (!config || config.settings?.setup_done) return false;
  return [
    config.settings,
    config.areas_display,
    config.areas_options,
    config.favorites,
    config.pages,
    config.home_custom_cards,
    config.blueprint_replacements,
    config.device_admission,
  ].every(isEmpty);
}

/** The stored config of this dashboard is one the setup can be saved in. */
export function canStoreSetup(stored: { strategy?: { type?: unknown } } | null | undefined): boolean {
  return typeof stored?.strategy?.type === 'string' && /(^|:)dwains/.test(stored.strategy.type);
}

/** The choices of the setup. Only what differs from the defaults is stored. */
export interface SetupChoices {
  hiddenAreas: string[];
  weather?: string;
  alarm?: string;
  calendars: string[];
  favorites: string[];
  tileStyle?: DwainsDashboardSettings['tile_active_style'];
  tapToggles: boolean;
  sensorGraphs: boolean;
}

const NO_CHOICES: SetupChoices = { hiddenAreas: [], calendars: [], favorites: [], tapToggles: false, sensorGraphs: false };

/**
 * The stored dashboard config with the choices of the setup applied. Only what
 * was changed since `initial` is written, so a setup that was open for a while
 * does not undo what was changed elsewhere. Other keys are kept.
 */
export function applySetup(
  strategy: Record<string, any>,
  choices: SetupChoices,
  initial: SetupChoices = NO_CHOICES
): Record<string, any> {
  const settings: DwainsDashboardSettings = { ...(strategy.settings || {}), setup_done: true };
  const result: Record<string, any> = { ...strategy, settings };
  const changed = (key: keyof SetupChoices) => JSON.stringify(choices[key]) !== JSON.stringify(initial[key]);
  const store = <K extends keyof DwainsDashboardSettings>(key: K, value: DwainsDashboardSettings[K] | undefined) => {
    if (value === undefined) delete settings[key];
    else settings[key] = value;
  };

  if (changed('weather')) store('weather_entity_id', choices.weather || undefined);
  if (changed('alarm')) {
    store('alarm_entity_id', choices.alarm || undefined);
    store('show_alarm', choices.alarm ? true : undefined);
  }
  if (changed('calendars')) store('calendars', choices.calendars.length ? [...choices.calendars] : undefined);
  if (changed('tileStyle')) store('tile_active_style', choices.tileStyle === 'tinted' ? undefined : choices.tileStyle);
  if (changed('tapToggles')) store('tile_tap_action', choices.tapToggles ? 'toggle' : undefined);
  if (changed('sensorGraphs')) store('sensor_graphs', choices.sensorGraphs ? true : undefined);

  if (changed('hiddenAreas')) {
    const areasDisplay = { ...(strategy.areas_display || {}) };
    if (choices.hiddenAreas.length) areasDisplay.hidden = [...choices.hiddenAreas];
    else delete areasDisplay.hidden;
    result.areas_display = areasDisplay;
  }
  if (changed('favorites')) {
    if (choices.favorites.length) result.favorites = [...choices.favorites];
    else delete result.favorites;
  }
  return result;
}
