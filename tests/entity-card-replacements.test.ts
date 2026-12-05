import { describe, expect, it } from 'vitest';
import { applyDashboardSettingsDraft, createDashboardSettingsDraft, persistableConfig, settingsEditorConfig } from '../src/utils/dashboard-config';
import { entityCardReplacement, setEntityCardReplacement } from '../src/utils/entity-card-replacements';

const entity = 'light.bedroom';
const mushroom = { type: 'custom:mushroom-light-card', entity, use_light_color: true };

describe('individual card replacements', () => {
  it('uses the original card until a replacement is saved and preserves its full config', () => {
    const original = { favorites: [entity], settings: { show_weather: false } };
    expect(entityCardReplacement(original, 'favorites', entity)).toBeUndefined();
    const updated = setEntityCardReplacement(original, 'favorites', entity, mushroom);
    expect(entityCardReplacement(updated, 'favorites', entity)).toEqual(mushroom);
    expect(entityCardReplacement(updated, 'rooms', entity)).toBeUndefined();
    expect(updated.favorites).toEqual([entity]);
    expect(updated.settings?.show_weather).toBe(false);
    expect(entityCardReplacement(original, 'favorites', entity)).toBeUndefined();
  });

  it('restores a single room tile without clearing the favorite or another room tile', () => {
    const other = 'light.kitchen';
    let config = setEntityCardReplacement({}, 'favorites', entity, mushroom);
    config = setEntityCardReplacement(config, 'rooms', entity, mushroom);
    config = setEntityCardReplacement(config, 'rooms', other, { type: 'tile', entity: other });
    const restored = setEntityCardReplacement(config, 'rooms', entity);
    expect(entityCardReplacement(restored, 'rooms', entity)).toBeUndefined();
    expect(entityCardReplacement(restored, 'rooms', other)?.type).toBe('tile');
    expect(entityCardReplacement(restored, 'favorites', entity)).toEqual(mushroom);
  });

  it('merges concurrent edits from the room and favorite surfaces', () => {
    const before = settingsEditorConfig({});
    const roomEdit = settingsEditorConfig(setEntityCardReplacement(before, 'rooms', entity, mushroom));
    const draft = createDashboardSettingsDraft(before, roomEdit);
    const latest = setEntityCardReplacement(before, 'favorites', entity, { type: 'tile', entity });
    const saved = applyDashboardSettingsDraft(persistableConfig(latest), draft!);
    expect(entityCardReplacement(saved, 'rooms', entity)?.type).toBe('custom:mushroom-light-card');
    expect(entityCardReplacement(saved, 'favorites', entity)?.type).toBe('tile');
  });
});
