import { describe, expect, it } from 'vitest';
import { arrowStep, edgeScroll, moveBetween, targetIndex, type SortBox } from '../src/utils/sortable';

/** Tiles of 100 x 80 in a grid, 10 apart. */
const grid = (ids: string[], columns: number, top = 0): SortBox[] => ids.map((id, index) => {
  const left = (index % columns) * 110;
  const y = top + Math.floor(index / columns) * 90;
  return { id, box: { left, top: y, right: left + 100, bottom: y + 80 } };
});
const center = (item: SortBox) => ({ x: (item.box.left + item.box.right) / 2, y: (item.box.top + item.box.bottom) / 2 });

describe('targetIndex', () => {
  const items = grid(['a', 'b', 'c', 'd', 'e'], 3);

  it('takes the place of the item it is over, in both directions', () => {
    expect(targetIndex(items, 'a', center(items[3]!))).toBe(3);
    expect(targetIndex(items, 'e', center(items[1]!))).toBe(1);
  });

  it('does nothing between items, at their edge and over itself', () => {
    expect(targetIndex(items, 'a', { x: 105, y: 40 })).toBeUndefined();
    expect(targetIndex(items, 'a', { x: 112, y: 40 })).toBeUndefined();
    expect(targetIndex(items, 'a', center(items[0]!))).toBeUndefined();
  });

  it('goes to the end behind the last one and to the start above the first one', () => {
    expect(targetIndex(items, 'a', { x: 260, y: 130 })).toBe(4);
    expect(targetIndex(items, 'a', { x: 20, y: 500 })).toBe(4);
    expect(targetIndex(items, 'd', { x: 50, y: -20 })).toBe(0);
  });

  it('from right to left', () => {
    const mirrored = items.map(item => ({ ...item, box: { ...item.box, left: 320 - item.box.right, right: 320 - item.box.left } }));
    expect(targetIndex(mirrored, 'a', { x: 20, y: 130 }, true)).toBe(4);
    expect(targetIndex(mirrored, 'a', { x: 310, y: 190 }, true)).toBe(4);
    expect(targetIndex(mirrored, 'x', { x: 245, y: 40 }, true)).toBe(1);
  });

  it('from another list it goes before or behind the item', () => {
    expect(targetIndex(items, 'x', { x: 30, y: 40 })).toBe(0);
    expect(targetIndex(items, 'x', { x: 75, y: 40 })).toBe(1);
    expect(targetIndex(items, 'x', { x: 20, y: 500 })).toBe(5);
    expect(targetIndex([], 'x', { x: 0, y: 0 })).toBe(0);
    expect(targetIndex(grid(['x'], 1), 'x', { x: 0, y: 0 })).toBe(0);
  });
});

describe('moveBetween', () => {
  const orders = new Map([['one', ['a', 'b', 'c']], ['two', ['x']]]);

  it('moves within a list', () => {
    expect(moveBetween(orders, 'a', 'one', 2).get('one')).toEqual(['b', 'c', 'a']);
    expect(moveBetween(orders, 'c', 'one', 0).get('one')).toEqual(['c', 'a', 'b']);
    expect(orders.get('one')).toEqual(['a', 'b', 'c']);
  });

  it('moves to another list', () => {
    const next = moveBetween(orders, 'b', 'two', 0);
    expect([...next]).toEqual([['one', ['a', 'c']], ['two', ['b', 'x']]]);
    expect(moveBetween(orders, 'b', 'two', 99).get('two')).toEqual(['x', 'b']);
  });

  it('is the same object when nothing changes', () => {
    expect(moveBetween(orders, 'b', 'one', 1)).toBe(orders);
    expect(moveBetween(orders, 'b', 'gone', 1)).toBe(orders);
  });
});

describe('edgeScroll and arrowStep', () => {
  it('scrolls faster closer to the edge', () => {
    expect(edgeScroll(400, 800)).toBe(0);
    expect(edgeScroll(0, 800)).toBe(-16);
    expect(edgeScroll(-50, 800)).toBe(-16);
    expect(edgeScroll(42, 800)).toBe(-8);
    expect(edgeScroll(799, 800)).toBeGreaterThan(14);
  });

  it('knows the arrow keys', () => {
    expect(['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Enter'].map(key => arrowStep(key))).toEqual([-1, -1, 1, 1, undefined]);
    expect(arrowStep('ArrowLeft', true)).toBe(1);
  });
});
