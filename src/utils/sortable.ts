// Where an item goes while it is dragged over a list. No DOM here: the boxes
// are measured by the drag itself (components/utils/sort-drag.ts).

export interface Point {
  x: number;
  y: number;
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SortBox {
  id: string;
  box: Box;
}

/** The edge of an item where nothing happens yet, so items of a different size do not flip back and forth. */
const EDGE = 0.18;

function inside(box: Box, point: Point, edge = 0): boolean {
  const x = (box.right - box.left) * edge;
  const y = (box.bottom - box.top) * edge;
  return point.x >= box.left + x && point.x <= box.right - x && point.y >= box.top + y && point.y <= box.bottom - y;
}

export function boxContains(box: Box, point: Point, margin = 0): boolean {
  return point.x >= box.left - margin && point.x <= box.right + margin &&
    point.y >= box.top - margin && point.y <= box.bottom + margin;
}

/** Past the middle of the item, in the direction it is approached from. */
function pastMiddle(box: Box, point: Point, rtl: boolean): boolean {
  const x = (point.x - (box.left + box.right) / 2) / Math.max(1, box.right - box.left);
  const y = (point.y - (box.top + box.bottom) / 2) / Math.max(1, box.bottom - box.top);
  return Math.abs(x) >= Math.abs(y) ? (rtl ? x < 0 : x > 0) : y > 0;
}

/**
 * The place in the list for the dragged item, or undefined to leave it where
 * it is. Over another item it takes the place of that item, in both
 * directions, like the icons on a phone. `items` are in the order shown, with
 * the dragged item in it when it is in this list now.
 */
export function targetIndex(items: readonly SortBox[], dragged: string, point: Point, rtl = false): number | undefined {
  const ids = items.map(item => item.id);
  const present = ids.includes(dragged);
  const others = items.filter(item => item.id !== dragged);
  if (!others.length) return 0;

  for (const item of others) {
    if (!inside(item.box, point, EDGE)) continue;
    const index = ids.indexOf(item.id);
    return present || !pastMiddle(item.box, point, rtl) ? index : index + 1;
  }

  const first = others[0]!.box;
  if (point.y < first.top) return 0;
  const last = others[others.length - 1]!.box;
  const behind = point.y > last.bottom || (point.y >= last.top && (rtl ? point.x < last.left : point.x > last.right));
  if (behind) return present ? ids.length - 1 : ids.length;
  return undefined;
}

export type SortOrders = ReadonlyMap<string, readonly string[]>;

/** The lists after moving an item to a place in a list. The same object when nothing changes. */
export function moveBetween(orders: SortOrders, id: string, to: string, index: number): SortOrders {
  const target = orders.get(to);
  if (!target) return orders;
  const from = [...orders].find(([, ids]) => ids.includes(id))?.[0];
  const without = target.filter(item => item !== id);
  const place = Math.max(0, Math.min(without.length, index));
  if (from === to && target.indexOf(id) === place) return orders;
  const next = new Map(orders);
  if (from !== undefined && from !== to) next.set(from, orders.get(from)!.filter(item => item !== id));
  next.set(to, [...without.slice(0, place), id, ...without.slice(place)]);
  return next;
}

/** How far to scroll per frame when the pointer is near an edge of the screen. */
export function edgeScroll(position: number, size: number, zone = 84, fastest = 16): number {
  if (position < zone) return -Math.round(fastest * Math.min(1, (zone - position) / zone));
  if (position > size - zone) return Math.round(fastest * Math.min(1, (position - (size - zone)) / zone));
  return 0;
}

/** Arrow keys move an item one place back or forward; undefined for other keys. */
export function arrowStep(key: string, rtl = false): -1 | 1 | undefined {
  if (key === 'ArrowUp') return -1;
  if (key === 'ArrowDown') return 1;
  if (key === 'ArrowLeft') return rtl ? 1 : -1;
  if (key === 'ArrowRight') return rtl ? -1 : 1;
  return undefined;
}
