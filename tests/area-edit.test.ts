import { describe, expect, it } from 'vitest';
import { UNGROUPED, buildRail, cardItemId, cardSlot, entityItemId, itemCardId, itemEntityId, placeCards, splitRail } from '../src/utils/area-edit';

const entities = [{ entityId: 'light.a', hidden: false }, { entityId: 'light.b', hidden: true }, { entityId: 'light.c', hidden: false }];
const hidden = (id: string) => id === 'light.b';

describe('the tiles and cards of a group', () => {
  it('are one list, where hidden tiles do not count for the place of a card', () => {
    const rail = buildRail(entities, [{ id: 'one', slot: 1 }, { id: 'zero', slot: 0 }, { id: 'last', slot: 9 }]).map(item => item.id);
    expect(rail).toEqual(['c:zero', 'e:light.a', 'c:one', 'e:light.b', 'e:light.c', 'c:last']);
  });

  it('are split again the same way', () => {
    const cards = [{ id: 'zero', slot: 0 }, { id: 'one', slot: 1 }, { id: 'one_b', slot: 1 }, { id: 'two', slot: 2 }];
    const ids = buildRail(entities, cards).map(item => item.id);
    expect(splitRail(ids, hidden)).toEqual({ entities: ['light.a', 'light.b', 'light.c'], cards });
  });

  it('a card stays where it is when a tile moves past it', () => {
    const ids = ['e:light.c', 'e:light.a', 'c:one', 'e:light.b'];
    expect(splitRail(ids, hidden)).toEqual({ entities: ['light.c', 'light.a', 'light.b'], cards: [{ id: 'one', slot: 2 }] });
  });

  it('has ids that can be told apart', () => {
    expect(itemEntityId(entityItemId('light.a'))).toBe('light.a');
    expect(itemEntityId(cardItemId('x'))).toBeUndefined();
    expect(itemCardId(cardItemId('e:x'))).toBe('e:x');
  });
});

describe('placeCards', () => {
  const card = (id: string, placement: string) => ({ id, placement, card: { type: 'tile' } });

  it('gives the moved cards their place and order, and leaves the others alone', () => {
    const cards = [card('a', 'top'), card('b', 'domain:light:1'), card('c', 'bottom'), card('d', 'top')];
    const result = placeCards(cards, [{ id: 'd', placement: 'domain:light:1' }, { id: 'b', placement: 'domain:light:1' }]);
    expect(result.map(entry => [entry.id, entry.placement])).toEqual([['a', 'top'], ['c', 'bottom'], ['d', 'domain:light:1'], ['b', 'domain:light:1']]);
    expect(cards[3]!.placement).toBe('top');
    expect(placeCards(cards, [{ id: 'gone', placement: 'top' }])).toEqual(cards);
  });
});

describe('cardSlot', () => {
  const groupOf = (id: string) => id.split('.')[0]!;
  const shown = ['light.a', 'light.b', 'light.c'];

  it('reads the place of a card in a group', () => {
    expect(cardSlot('domain:light:2', 'light', shown, groupOf)).toBe(2);
    expect(cardSlot('after:light', 'light', shown, groupOf)).toBe(3);
    for (const placement of ['domain:cover:1', 'top', 'bottom', 'ungrouped:1', 'after:cover']) {
      expect(cardSlot(placement, 'light', shown, groupOf), placement).toBeUndefined();
    }
  });

  it('in one list without groups, also of cards that were placed in a group', () => {
    const list = ['light.a', 'cover.x', 'light.b', 'cover.y'];
    const slot = (placement: string) => cardSlot(placement, UNGROUPED, list, groupOf);
    expect(slot('ungrouped:3')).toBe(3);
    expect(slot('domain:light:0')).toBe(0);
    expect(slot('domain:light:1')).toBe(1);
    expect(slot('domain:light:2')).toBe(3);
    expect(slot('domain:cover:0')).toBe(1);
    expect(slot('after:cover')).toBe(4);
    expect(slot('domain:fan:0')).toBe(4);
    // Behind the last tile of its group, like the page shows it.
    expect(slot('domain:light:9')).toBe(3);
    expect(slot('top')).toBeUndefined();
  });
});
