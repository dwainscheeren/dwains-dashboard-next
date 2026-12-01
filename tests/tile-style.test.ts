import { describe, expect, it } from 'vitest';
import { tileActiveClass, tileActiveStyle, tileLightsUp } from '../src/utils/tile-style';

describe('tile style', () => {
  it('is tinted until something else is chosen', () => {
    expect(tileActiveStyle(undefined)).toBe('tinted');
    expect(tileActiveStyle({ tile_active_style: 'bold' })).toBe('bold');
    expect(tileActiveStyle({ tile_active_style: 'neon' as never })).toBe('tinted');
    expect(tileActiveClass({ tile_active_style: 'subtle' })).toBe('tiles-subtle');
  });

  it('only lights up what can be on', () => {
    expect(['light', 'switch', 'cover', 'lock', 'climate', 'media_player', 'binary_sensor', 'fan'].every(tileLightsUp)).toBe(true);
    expect(['sensor', 'camera', 'event', 'scene', 'button', 'select'].some(tileLightsUp)).toBe(false);
  });
});
