import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadLater } from '../src/components/utils/load-later';
import { showWeatherDialog } from '../src/components/utils/show-dialogs';

vi.mock('../src/components/dwains-weather-dialog', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

function host() {
  const events: CustomEvent[] = [];
  const element = new EventTarget() as unknown as HTMLElement & { hass?: never };
  for (const type of ['hass-notification', 'show-dialog']) element.addEventListener(type, event => void events.push(event as CustomEvent));
  return { element, events };
}

describe('loadLater', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('loads without a message', async () => {
    const { element, events } = host();
    expect(await loadLater(element, async () => ({}), 0)).toBe(true);
    expect(events).toEqual([]);
  });

  it('survives one failure', async () => {
    const { element, events } = host();
    const load = vi.fn().mockRejectedValueOnce(new TypeError('network')).mockResolvedValue({});
    expect(await loadLater(element, load, 0)).toBe(true);
    expect(events).toEqual([]);
  });

  it('offers to reload when the file is gone, for example after an update', async () => {
    const reload = vi.fn();
    vi.stubGlobal('window', { location: { reload } });
    const { element, events } = host();
    expect(await loadLater(element, () => Promise.reject(new TypeError('404')), 0)).toBe(false);
    expect(events).toHaveLength(1);
    expect(events[0]!.detail.message).toContain('Reload the page');
    events[0]!.detail.action.action();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not hand a dialog that can not be loaded to Home Assistant', async () => {
    const { element, events } = host();
    expect(await showWeatherDialog(element, { entityId: 'weather.home' })).toBe(false);
    expect(events.map(event => event.type)).toEqual(['hass-notification']);
  });
});
