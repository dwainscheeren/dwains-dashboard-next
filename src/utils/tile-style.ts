import type { DwainsDashboardSettings, TileActiveStyle } from '../types/strategy';

// How clearly a tile shows that its entity is on. `subtle` only colours the
// icon and the switch, `tinted` fills the tile with a light tint of its colour
// and `bold` fills it with the colour itself.

export const TILE_ACTIVE_STYLES: readonly TileActiveStyle[] = Object.freeze(['subtle', 'tinted', 'bold']);
export const DEFAULT_TILE_ACTIVE_STYLE: TileActiveStyle = 'tinted';

export function tileActiveStyle(settings?: DwainsDashboardSettings | null): TileActiveStyle {
  const style = settings?.tile_active_style;
  return style && TILE_ACTIVE_STYLES.includes(style) ? style : DEFAULT_TILE_ACTIVE_STYLE;
}

/** The class of a container that shows tiles. */
export function tileActiveClass(settings?: DwainsDashboardSettings | null): string {
  return `tiles-${tileActiveStyle(settings)}`;
}

// Measurements and other read-outs are never "on": a temperature must not
// light up like a lamp.
const READ_ONLY_DOMAINS: ReadonlySet<string> = new Set([
  'sensor', 'camera', 'event', 'button', 'input_button', 'scene', 'select', 'input_select', 'number', 'input_number',
  'text', 'input_text', 'date', 'time', 'datetime', 'input_datetime', 'image', 'update', 'weather', 'sun', 'todo',
  'calendar', 'zone', 'notify', 'stt', 'tts', 'conversation', 'device_tracker',
]);

/** Whether a tile of this domain lights up while its entity is on. */
export function tileLightsUp(domain: string): boolean {
  return !READ_ONLY_DOMAINS.has(domain);
}
