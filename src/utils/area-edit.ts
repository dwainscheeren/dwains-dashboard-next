import type { AreaCustomCard } from '../types/strategy';

// The edit mode of a room shows the tiles of a group and the cards someone
// added between them as one list. A card is stored with the number of tiles
// in front of it that are shown on the page, so hidden tiles do not count.

/** The name of the list of a room without groups. */
export const UNGROUPED = '__ungrouped__';

export type RailItem =
  | { kind: 'entity'; id: string; entityId: string; hidden: boolean }
  | { kind: 'card'; id: string; cardId: string };

const ENTITY = 'e:';
const CARD = 'c:';

export const entityItemId = (entityId: string): string => `${ENTITY}${entityId}`;
export const cardItemId = (cardId: string): string => `${CARD}${cardId}`;
export const itemEntityId = (id: string): string | undefined => (id.startsWith(ENTITY) ? id.slice(ENTITY.length) : undefined);
export const itemCardId = (id: string): string | undefined => (id.startsWith(CARD) ? id.slice(CARD.length) : undefined);

/** Tiles and cards in one list. `slotOf` tells after how many shown tiles a card comes. */
export function buildRail(
  entities: ReadonlyArray<{ entityId: string; hidden: boolean }>,
  cards: ReadonlyArray<{ id: string; slot: number }>
): RailItem[] {
  const shown = entities.filter(entity => !entity.hidden).length;
  const items: RailItem[] = [];
  const left = cards.map(card => ({ ...card, slot: Math.max(0, Math.min(shown, card.slot)) }));
  const put = (slot: number) => {
    for (const card of left) if (card.slot === slot) items.push({ kind: 'card', id: cardItemId(card.id), cardId: card.id });
  };
  let seen = 0;
  put(0);
  for (const entity of entities) {
    items.push({ kind: 'entity', id: entityItemId(entity.entityId), entityId: entity.entityId, hidden: entity.hidden });
    if (entity.hidden) continue;
    seen += 1;
    put(seen);
  }
  return items;
}

/** The tiles in their new order, and after how many shown tiles every card comes. */
export function splitRail(ids: readonly string[], isHidden: (entityId: string) => boolean): {
  entities: string[];
  cards: Array<{ id: string; slot: number }>;
} {
  const entities: string[] = [];
  const cards: Array<{ id: string; slot: number }> = [];
  let shown = 0;
  for (const id of ids) {
    const entityId = itemEntityId(id);
    const cardId = itemCardId(id);
    if (entityId !== undefined) {
      entities.push(entityId);
      if (!isHidden(entityId)) shown += 1;
    } else if (cardId !== undefined) cards.push({ id: cardId, slot: shown });
  }
  return { entities, cards };
}

/**
 * The stored cards with new places for some of them. Cards with the same place
 * are shown in the order they are stored in, so the placed ones are stored in
 * the order given and the others stay in front of them.
 */
export function placeCards(
  cards: readonly AreaCustomCard[],
  placed: ReadonlyArray<{ id: string; placement: string }>
): AreaCustomCard[] {
  const moved = new Set(placed.map(entry => entry.id));
  const byId = new Map(cards.map(card => [card.id, card]));
  return [
    ...cards.filter(card => !moved.has(card.id)),
    ...placed.flatMap(({ id, placement }) => {
      const card = byId.get(id);
      return card ? [{ ...card, placement }] : [];
    }),
  ];
}

/**
 * After how many shown tiles of this list a card comes, or undefined when it
 * is in another list. One list without groups also holds the cards that were
 * placed in a group: they come after the tile of that group they were put at.
 */
export function cardSlot(
  placement: string,
  group: string,
  shown: readonly string[],
  groupOf: (entityId: string) => string
): number | undefined {
  const match = /^(domain|after):(.+?)(?::(\d+))?$/.exec(placement);
  const free = /^ungrouped:(\d+)$/.exec(placement);
  if (group !== UNGROUPED) {
    if (!match || match[2] !== group) return undefined;
    return match[1] === 'after' ? shown.length : Number(match[3] ?? shown.length);
  }
  if (free) return Number(free[1]);
  if (!match) return undefined;
  const places = shown.flatMap((id, index) => (groupOf(id) === match[2] ? [index] : []));
  const at = match[1] === 'after' ? places.length : Number(match[3] ?? places.length);
  if (!places.length) return shown.length;
  return at === 0 ? places[0]! : places[Math.min(at, places.length) - 1]! + 1;
}
