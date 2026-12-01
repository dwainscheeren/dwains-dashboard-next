import { arrowStep, boxContains, edgeScroll, moveBetween, targetIndex, type Box, type Point, type SortBox, type SortOrders } from '../../utils/sortable';

// Moving items by dragging them, with a mouse, a finger or a pen, and with the
// arrow keys. The host renders the lists; this only reads the attributes:
//
//   data-sort-list="favorites"   a list, and its name
//   data-sort-accept="favorite"  what may be dropped in it (several, with spaces)
//   data-sort-item="light.a"     an item of the nearest list around it
//   data-sort-kind="favorite"    what it is
//   data-sort-handle             inside an item: only this starts a drag
//   data-sort-ignore             inside an item: this never starts a drag

export interface ActiveDrag {
  id: string;
  kind: string;
  from: string;
}

export interface SortDrop extends ActiveDrag {
  to: string;
  /** Every list that changed, in its new order. */
  changed: Map<string, string[]>;
}

export interface SortDragHost {
  root: ShadowRoot;
  /** The element that scrolls, or null when the page itself does. */
  scroller(): HTMLElement | null;
  /** Show the lists in this order (null for their own), with this item as the one being moved. */
  preview(orders: SortOrders | null, active: ActiveDrag | null): Promise<unknown>;
  drop(result: SortDrop): void;
  /** Called after a move with the arrow keys, to keep the focus and tell where it went. */
  moved?(id: string, place: number, total: number): void;
}

const MOUSE_SLOP = 5;
const TOUCH_HOLD_MS = 170;
const TOUCH_SLOP = 10;
const FLIP_MS = 220;
const DROP_MS = 190;
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

const reducedMotion = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Where an element is in the layout, without the animation that is moving it. */
function layoutBox(element: Element): Box {
  const rect = element.getBoundingClientRect();
  const transform = getComputedStyle(element).transform;
  const matrix = transform && transform !== 'none' ? new DOMMatrixReadOnly(transform) : undefined;
  const x = matrix?.m41 ?? 0;
  const y = matrix?.m42 ?? 0;
  return { left: rect.left - x, top: rect.top - y, right: rect.right - x, bottom: rect.bottom - y };
}

export class SortDrag {
  private _pending?: { id: number; item: HTMLElement; target: EventTarget; start: Point; touch: boolean; timer?: number };
  private _active?: ActiveDrag & {
    pointerId: number;
    orders: SortOrders;
    initial: SortOrders;
    to: string;
    ghost: HTMLElement;
    offset: Point;
    point: Point;
    frame?: number;
    busy: boolean;
    box: Box;
    target: EventTarget;
  };
  private _attached = false;

  constructor(private readonly _host: SortDragHost) {}

  get active(): ActiveDrag | undefined {
    return this._active;
  }

  attach(): void {
    if (this._attached) return;
    this._attached = true;
    this._host.root.addEventListener('pointerdown', this._onDown as EventListener);
    this._host.root.addEventListener('keydown', this._onItemKey as EventListener);
    // Not passive: once an item is picked up the page may not scroll along.
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
  }

  detach(): void {
    if (!this._attached) return;
    this._attached = false;
    this._host.root.removeEventListener('pointerdown', this._onDown as EventListener);
    this._host.root.removeEventListener('keydown', this._onItemKey as EventListener);
    window.removeEventListener('touchmove', this._onTouchMove);
    this._forget();
    if (this._active) this._finish(false, true);
  }

  // ---- Lists and items --------------------------------------------------------

  private _lists(kind?: string): HTMLElement[] {
    const lists = Array.from(this._host.root.querySelectorAll<HTMLElement>('[data-sort-list]'));
    return kind === undefined ? lists : lists.filter(list => (list.dataset.sortAccept || '').split(' ').includes(kind));
  }

  private _items(list: HTMLElement): HTMLElement[] {
    return Array.from(list.querySelectorAll<HTMLElement>('[data-sort-item]'))
      .filter(item => item.parentElement?.closest('[data-sort-list]') === list);
  }

  private _listOf(item: HTMLElement): HTMLElement | null {
    return item.parentElement?.closest<HTMLElement>('[data-sort-list]') ?? null;
  }

  private _itemElement(id: string, kind: string): HTMLElement | undefined {
    return Array.from(this._host.root.querySelectorAll<HTMLElement>('[data-sort-item]'))
      .find(item => item.dataset.sortItem === id && item.dataset.sortKind === kind);
  }

  // ---- Picking up ---------------------------------------------------------------

  private _onDown = (event: PointerEvent): void => {
    if (this._active || this._pending || !event.isPrimary || event.button !== 0) return;
    let handle = false;
    let item: HTMLElement | undefined;
    for (const target of event.composedPath()) {
      if (!(target instanceof HTMLElement)) continue;
      if (target.dataset.sortIgnore !== undefined) return;
      if (target.dataset.sortHandle !== undefined) handle = true;
      if (target.dataset.sortItem !== undefined) {
        item = target;
        break;
      }
    }
    if (!item || (item.dataset.sortByHandle !== undefined && !handle) || !this._listOf(item)) return;

    const touch = event.pointerType !== 'mouse';
    this._pending = { id: event.pointerId, item, target: event.composedPath()[0]!, start: { x: event.clientX, y: event.clientY }, touch };
    if (touch) this._pending.timer = window.setTimeout(() => this._pickUp(), TOUCH_HOLD_MS);
    window.addEventListener('pointermove', this._onMove);
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onCancel);
    window.addEventListener('keydown', this._onKey, true);
  };

  private _forget(): void {
    if (this._pending?.timer !== undefined) window.clearTimeout(this._pending.timer);
    this._pending = undefined;
    if (this._active) return;
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onCancel);
    window.removeEventListener('keydown', this._onKey, true);
  }

  private _pickUp(): void {
    const pending = this._pending;
    const list = pending && this._listOf(pending.item);
    if (!pending || !list || !pending.item.isConnected) return this._forget();
    if (pending.timer !== undefined) window.clearTimeout(pending.timer);
    this._pending = undefined;

    const id = pending.item.dataset.sortItem!;
    const kind = pending.item.dataset.sortKind || '';
    const from = list.dataset.sortList!;
    const orders: SortOrders = new Map(this._lists(kind).map(entry =>
      [entry.dataset.sortList!, this._items(entry).map(item => item.dataset.sortItem!)] as const));
    const box = layoutBox(pending.item);
    const active: NonNullable<SortDrag['_active']> = {
      id, kind, from, to: from, pointerId: pending.id, orders, initial: orders, box,
      ghost: this._makeGhost(pending.item),
      offset: { x: pending.start.x - box.left, y: pending.start.y - box.top },
      point: pending.start, busy: true, target: pending.target,
    };
    this._active = active;
    // The item can be drawn again in another list. Then the events of this
    // touch no longer reach the page, so they are followed where they started
    // and the pointer is held by an element that stays.
    pending.target.addEventListener('touchmove', this._onTouchMove as EventListener, { passive: false });
    try {
      (this._host.root.host as HTMLElement).setPointerCapture(pending.id);
    } catch {
      // The pointer is already gone: the cancel that follows ends the drag.
    }
    navigator.vibrate?.(12);
    this._placeGhost();
    void this._host.preview(orders, { id, kind, from }).then(() => {
      if (this._active !== active) return;
      // The page can look different now, for example with folded sections.
      const item = this._itemElement(id, kind);
      if (item) {
        // Keep it under the pointer when the page became shorter.
        const was = layoutBox(item);
        const scroller = this._scrollerOf(item);
        const shift = (was.top + was.bottom) / 2 - active.point.y;
        if (Math.abs(shift) > was.bottom - was.top) scroller.scrollBy({ top: shift, behavior: 'instant' });
        const now = layoutBox(item);
        if (Math.abs((now.bottom - now.top) - (box.bottom - box.top)) > 1) {
          this._removeGhost(active.ghost);
          active.ghost = this._makeGhost(item);
          active.offset.y = Math.min(active.offset.y, (now.bottom - now.top) / 2);
          this._placeGhost();
        }
      }
      active.busy = false;
      active.frame = window.requestAnimationFrame(this._tick);
    });
  }

  /** A copy of the item that follows the pointer. The item itself stays in the list as an empty place. */
  private _makeGhost(item: HTMLElement): HTMLElement {
    const box = layoutBox(item);
    const ghost = item.cloneNode(true) as HTMLElement;
    for (const element of [ghost, ...Array.from(ghost.querySelectorAll<HTMLElement>('*'))]) {
      element.removeAttribute('id');
      for (const name of ['data-sort-item', 'data-sort-list', 'data-sort-kind']) element.removeAttribute(name);
    }
    // A card of Home Assistant can not be copied: its name stands in for it.
    ghost.querySelectorAll('dwains-dashboard-next-card-host, dwains-dashboard-next-today-card').forEach(host => {
      const stand = document.createElement('div');
      stand.className = 'sort-ghost-card';
      stand.textContent = item.dataset.sortLabel || '';
      host.replaceWith(stand);
    });
    // A folded section: only its name follows the pointer.
    ghost.querySelectorAll('.edit-section-body').forEach(body => body.remove());
    ghost.classList.remove('is-drag-source');
    ghost.classList.add('sort-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('inert', '');
    Object.assign(ghost.style, {
      position: 'fixed', left: '0', top: '0', margin: '0', zIndex: '1200', pointerEvents: 'none',
      width: `${box.right - box.left}px`, height: `${box.bottom - box.top}px`,
    });
    // Styles that depend on where the item is, such as the sidebar, still apply.
    let outer: HTMLElement = ghost;
    for (let parent = item.parentElement; parent; parent = parent.parentElement) {
      const around = document.createElement('div');
      around.className = parent.className;
      around.style.setProperty('display', 'contents', 'important');
      around.appendChild(outer);
      outer = around;
    }
    (this._host.root.querySelector('.sort-ghost-layer') || this._host.root).appendChild(outer);
    return ghost;
  }

  private _removeGhost(ghost: HTMLElement): void {
    let outer: Element = ghost;
    while (outer.parentElement && !outer.parentElement.classList.contains('sort-ghost-layer')) outer = outer.parentElement;
    outer.remove();
  }

  private _placeGhost(): void {
    const { ghost, point, offset, box } = this._active!;
    // A little larger than in the page, but a wide section does not stick out of the screen.
    const scale = box.right - box.left > 420 ? 1 : 1.04;
    ghost.style.transform = `translate3d(${point.x - offset.x}px, ${point.y - offset.y}px, 0) scale(${scale})`;
  }

  // ---- Moving ---------------------------------------------------------------------

  private _onMove = (event: PointerEvent): void => {
    const pending = this._pending;
    if (pending && event.pointerId === pending.id) {
      const distance = Math.hypot(event.clientX - pending.start.x, event.clientY - pending.start.y);
      if (pending.touch) {
        // Moving before the hold is over is scrolling.
        if (distance > TOUCH_SLOP) this._forget();
      } else if (distance > MOUSE_SLOP) this._pickUp();
      return;
    }
    const active = this._active;
    if (!active || event.pointerId !== active.pointerId) return;
    active.point = { x: event.clientX, y: event.clientY };
    this._placeGhost();
  };

  private _onTouchMove = (event: TouchEvent): void => {
    if (this._active && event.cancelable) event.preventDefault();
  };

  /** What scrolls around an element: the sidebar or the content, or the page itself. */
  private _scrollerOf(element: Element): Element {
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent.scrollHeight <= parent.clientHeight + 1) continue;
      const overflow = getComputedStyle(parent).overflowY;
      if (overflow === 'auto' || overflow === 'scroll') return parent;
    }
    return this._host.scroller() ?? document.scrollingElement ?? document.documentElement;
  }

  /** Once per frame while dragging: scroll near an edge and find the new place. */
  private _tick = (): void => {
    const active = this._active;
    if (!active) return;
    const step = edgeScroll(active.point.y, window.innerHeight);
    const over = step ? this._lists(active.kind).find(list => list.dataset.sortList === active.to) : undefined;
    if (over) this._scrollerOf(over).scrollBy({ top: step, behavior: 'instant' });
    if (!active.busy) this._evaluate();
    active.frame = window.requestAnimationFrame(this._tick);
  };

  private _evaluate(): void {
    const active = this._active!;
    let best: { list: HTMLElement; area: number } | undefined;
    for (const list of this._lists(active.kind)) {
      const box = layoutBox(list);
      if (!boxContains(box, active.point, 14)) continue;
      const area = (box.right - box.left) * (box.bottom - box.top);
      if (!best || area < best.area) best = { list, area };
    }
    if (!best) return;
    const name = best.list.dataset.sortList!;
    const boxes: SortBox[] = this._items(best.list).map(item => ({ id: item.dataset.sortItem!, box: layoutBox(item) }));
    const index = targetIndex(boxes, active.id, active.point, getComputedStyle(best.list).direction === 'rtl');
    if (index === undefined) return;
    const next = moveBetween(active.orders, active.id, name, index);
    if (next === active.orders) return;
    active.orders = next;
    active.to = name;
    active.busy = true;
    void this._animate(() => this._host.preview(next, active)).then(() => {
      if (this._active === active) active.busy = false;
    });
  }

  /** Let the other items glide to their new place. */
  private async _animate(update: () => Promise<unknown>): Promise<void> {
    const moving = () => Array.from(this._host.root.querySelectorAll<HTMLElement>('[data-sort-item]'));
    const before = new Map(moving().map(item => [`${item.dataset.sortKind}|${item.dataset.sortItem}`, item.getBoundingClientRect()]));
    await update();
    if (reducedMotion()) return;
    for (const item of moving()) {
      const from = before.get(`${item.dataset.sortKind}|${item.dataset.sortItem}`);
      if (!from) continue;
      item.getAnimations().filter(animation => animation.id === 'dd-sort').forEach(animation => animation.cancel());
      const to = item.getBoundingClientRect();
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      // An item inside another one that moves goes along with it.
      const parent = item.parentElement?.closest<HTMLElement>('[data-sort-item]');
      if (parent?.getAnimations().some(animation => animation.id === 'dd-sort')) continue;
      item.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: FLIP_MS, easing: EASE, id: 'dd-sort' });
    }
  }

  // ---- Letting go --------------------------------------------------------------------

  private _onUp = (event: PointerEvent): void => {
    if (this._pending && event.pointerId === this._pending.id) return this._forget();
    if (this._active && event.pointerId === this._active.pointerId) this._finish(true);
  };

  private _onCancel = (event: PointerEvent): void => {
    if (this._pending && event.pointerId === this._pending.id) return this._forget();
    if (this._active && event.pointerId === this._active.pointerId) this._finish(false);
  };

  private _onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this._active) return;
    event.preventDefault();
    event.stopPropagation();
    this._finish(false);
  };

  private _finish(keep: boolean, now = false): void {
    const active = this._active!;
    this._active = undefined;
    if (active.frame !== undefined) window.cancelAnimationFrame(active.frame);
    active.target.removeEventListener('touchmove', this._onTouchMove as EventListener);
    try {
      (this._host.root.host as HTMLElement).releasePointerCapture(active.pointerId);
    } catch {
      // Already released.
    }
    this._forget();
    const changed = new Map<string, string[]>();
    if (keep) {
      for (const [list, ids] of active.orders) {
        const before = active.initial.get(list);
        if (!before || before.length !== ids.length || ids.some((id, index) => id !== before[index])) changed.set(list, [...ids]);
      }
    }
    if (changed.size) this._host.drop({ id: active.id, kind: active.kind, from: active.from, to: active.to, changed });

    const settle = () => {
      this._removeGhost(active.ghost);
      void this._animate(() => this._host.preview(null, null));
    };
    if (now || reducedMotion()) return settle();
    // Dropped somewhere else than it belongs: back to where it came from first.
    const ready = changed.size ? Promise.resolve() : this._animate(() => this._host.preview(active.initial, active));
    void ready.then(() => this._glideHome(active, settle));
  }

  private _glideHome(active: NonNullable<SortDrag['_active']>, settle: () => void): void {
    const item = this._itemElement(active.id, active.kind);
    if (!item) return settle();
    const box = layoutBox(item);
    const animation = active.ghost.animate(
      [{ transform: active.ghost.style.transform }, { transform: `translate3d(${box.left}px, ${box.top}px, 0) scale(1)` }],
      { duration: DROP_MS, easing: EASE, fill: 'forwards' }
    );
    animation.onfinish = settle;
    animation.oncancel = settle;
  }

  // ---- Keyboard ------------------------------------------------------------------------

  private _onItemKey = (event: KeyboardEvent): void => {
    if (this._active || event.altKey || event.ctrlKey || event.metaKey) return;
    const item = event.composedPath()[0];
    if (!(item instanceof HTMLElement)) return;
    const step = arrowStep(event.key, getComputedStyle(item).direction === 'rtl');
    // A handle moves the item it belongs to.
    const target = item.dataset.sortItem !== undefined
      ? item
      : item.dataset.sortHandle !== undefined ? item.closest<HTMLElement>('[data-sort-item]') : null;
    const list = target && this._listOf(target);
    if (!step || !target || !list) return;
    event.preventDefault();
    const id = target.dataset.sortItem!;
    const kind = target.dataset.sortKind || '';
    const name = list.dataset.sortList!;
    const ids = this._items(list).map(entry => entry.dataset.sortItem!);
    const orders = new Map([[name, ids]]);
    const next = moveBetween(orders, id, name, ids.indexOf(id) + step);
    if (next === orders) return;
    void this._animate(async () => {
      this._host.drop({ id, kind, from: name, to: name, changed: new Map([[name, [...next.get(name)!]]]) });
      await this._host.preview(null, null);
    }).then(() => {
      const moved = this._itemElement(id, kind);
      const focus = item === target ? moved : moved?.querySelector<HTMLElement>('[data-sort-handle]');
      focus?.focus({ preventScroll: true });
      focus?.scrollIntoView({ block: 'nearest' });
      this._host.moved?.(id, next.get(name)!.indexOf(id) + 1, ids.length);
    });
  };
}
