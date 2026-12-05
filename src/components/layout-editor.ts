import { html, nothing, type TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { HomeAssistant } from '../types/home-assistant';
import type { AreaConfig, DwainsDashboardConfig, EntityCardSurface, EntityConfig, HomeInformationCardKey, HomeSectionKey, LovelaceCardConfig } from '../types/strategy';
import {
  UNGROUPED,
  buildRail,
  cardItemId,
  cardSlot,
  itemCardId,
  placeCards,
  splitRail,
  type RailItem,
} from '../utils/area-edit';
import * as edit from '../utils/home-edit';
import { homeSceneDomain, normalizeHomeScenes, type HomeSceneItem } from '../utils/home-scenes';
import {
  HOME_INFORMATION_CARD_META,
  HOME_SECTION_META,
  normalizeHiddenHomeInformationCards,
  normalizeHomeSectionsOrder,
  resolveHiddenHomeSections,
} from '../utils/home-sections';
import type { SortOrders } from '../utils/sortable';
import { editModeStyles } from './styles/edit-mode-styles';
import { showLoadedDialog } from './utils/load-later';
import { entityCardReplacement, setEntityCardReplacement } from '../utils/entity-card-replacements';
import { SortDrag, type ActiveDrag, type SortDrop } from './utils/sort-drag';

// The edit mode of Home and of a room: tiles move, so you see that you can
// drag them, with a minus to hide or remove one. It is only loaded when
// someone starts to edit. Nothing is stored until Done.

interface NamedItem {
  id: string;
  name: string;
}

interface EditorCard {
  id: string;
  placement: string;
  card: any;
}

/** What the editor needs from the dashboard card around it. */
export interface EditorHost {
  readonly element: HTMLElement & { hass?: HomeAssistant };
  readonly root: ShadowRoot;
  readonly hass: HomeAssistant;
  readonly config: DwainsDashboardConfig;
  readonly isMobile: boolean;
  readonly updateComplete: Promise<unknown>;
  t(key: string, vars?: Record<string, string | number>): string;
  requestUpdate(): void;
  setConfig(config: DwainsDashboardConfig): void;
  scroller(): HTMLElement | null;
  finish(save: boolean): void;
  /** Stores a change that comes when the edit mode is over already. */
  store(from: DwainsDashboardConfig, to: DwainsDashboardConfig): void;
  confirm(title: string, message: string, confirmLabel: string): Promise<boolean>;
  openSettings(page: string): void;
  addCard(name: string, onAdd: (card: LovelaceCardConfig) => void, entityId?: string): void;
  editCard(card: any, name: string, onSave: (card: any) => void): void;
  entityName(entityId: string): string;

  // Home
  sectionShown(section: HomeSectionKey): boolean;
  areas(): AreaConfig[];
  allAreaIds(): string[];
  favorites(): string[];
  suggestedFavorites(): string[];
  scenes(): HomeSceneItem[];
  cameras(): NamedItem[];
  hiddenCameras(): NamedItem[];
  todos(): string[];
  favoriteCard(entityId: string): unknown;
  areaCard(area: AreaConfig): unknown;
  sceneChip(item: HomeSceneItem): unknown;
  cameraCard(entityId: string): unknown;
  informationCard(key: HomeInformationCardKey): unknown;
  customCard(card: any): unknown;
  todoCard(entityId: string): unknown;

  // A room
  groups(area: AreaConfig): Array<{ key: string; name: string; icon: string; entities: EntityConfig[] }>;
  ungrouped(area: AreaConfig): EntityConfig[] | undefined;
  groupOf(entityId: string): string;
  entityCard(area: AreaConfig, entity: EntityConfig): unknown;
  entityHidden(areaId: string, entityId: string): boolean;
  toggleEntityPatch(areaId: string, entityId: string): Record<string, unknown>;
  entityOrderPatch(areaId: string, group: string, order: string[]): Record<string, unknown>;
  customCards(areaId: string): EditorCard[];
  cardGridStyle(card: any): Record<string, string>;
  newCardId(): string;
}

interface ItemOptions {
  kind: string;
  id: string;
  label: string;
  content: unknown;
  index: number;
  classes?: Record<string, boolean>;
  style?: Record<string, string>;
  onRemove?: () => void;
  /** Hide an item that can be shown again, instead of removing it. */
  hides?: boolean;
  /** The item is hidden now; the button shows it again. */
  hidden?: boolean;
  wide?: boolean | undefined;
  onWide?: () => void;
  onEdit?: () => void;
  cardActions?: unknown;
  /** A suggestion that is not chosen yet: the button keeps it, and it can not be moved. */
  onKeep?: () => void;
}

const WIDE_LISTS = { favorites: 'favorites', areas: 'areas', cameras: 'cameras' } as const;

export class LayoutEditor {
  private readonly _drag: SortDrag;
  private _orders: SortOrders | null = null;
  private _active: ActiveDrag | null = null;
  private _history: DwainsDashboardConfig[] = [];
  private _announcement = '';
  private _open = true;

  constructor(private readonly _host: EditorHost) {
    this._drag = new SortDrag({
      root: _host.root,
      scroller: () => _host.scroller(),
      preview: async (orders, active) => {
        this._orders = orders;
        this._active = active;
        _host.requestUpdate();
        await _host.updateComplete;
      },
      drop: result => this._drop(result),
      moved: (id, place, total) => this._announce(this._t('edit.moved', { name: this._nameOf(id), place, total })),
    });
  }

  attach(): void {
    this._drag.attach();
    window.addEventListener('keydown', this._onKey);
  }

  detach(): void {
    this._open = false;
    this._drag.detach();
    window.removeEventListener('keydown', this._onKey);
  }

  get changes(): number {
    return this._history.length;
  }

  private _t(key: string, vars?: Record<string, string | number>): string {
    return this._host.t(key, vars);
  }

  // ---- Changes -----------------------------------------------------------------

  private _change(next: DwainsDashboardConfig): void {
    const now = this._host.config;
    if (this._open) this._history.push(now);
    // A dialog to add a card can still be open when the edit mode ends, for
    // example because someone else saved the dashboard.
    else this._host.store(now, next);
    this._host.setConfig(next);
  }

  private _patchArea(areaId: string, patch: Record<string, unknown>): void {
    const cards = patch.custom_cards as EditorCard[] | undefined;
    // Cards that were stored without an id get one, so they can be told apart from now on.
    const ready = cards ? { ...patch, custom_cards: cards.map(card => (card.id.startsWith('generated-') ? { ...card, id: this._host.newCardId() } : card)) } : patch;
    this._change(withAreaOptions(this._host.config, areaId, ready));
  }

  undo = (): void => {
    const previous = this._history.pop();
    if (!previous) return;
    this._host.setConfig(previous);
    this._announce(this._t('edit.undone'));
  };

  private _cancel = async (): Promise<void> => {
    if (this._history.length && !await this._host.confirm(
      this._t('edit.cancel_title'), this._t('edit.cancel_message'), this._t('edit.discard')
    )) return;
    this._host.finish(false);
  };

  private _onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || this._drag.active) return;
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
      const target = event.composedPath()[0];
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      event.preventDefault();
      this.undo();
    }
  };

  private _announce(text: string): void {
    this._announcement = text;
    this._host.requestUpdate();
  }

  private _nameOf(id: string): string {
    const item = Array.from(this._host.root.querySelectorAll<HTMLElement>('[data-sort-item]')).find(entry => entry.dataset.sortItem === id);
    return item?.dataset.sortLabel || id;
  }

  private _drop(result: SortDrop): void {
    const config = this._host.config;
    for (const [list, ids] of result.changed) {
      if (list === 'sections') this._change(edit.reorderSections(config, ids as HomeSectionKey[]));
      else if (list === 'favorites') this._change(edit.reorderFavorites(config, ids.filter(id => !this._isSuggested(id))));
      else if (list === 'scenes') this._change(edit.reorderScenes(config, ids));
      else if (list === 'areas' || list.startsWith('floor:')) this._change(edit.reorderAreas(config, ids, this._host.allAreaIds()));
      else if (list === 'cameras') this._change(edit.reorderCameras(config, ids));
      else if (list === 'todos') this._change(edit.reorderTodos(config, ids));
      else if (list === 'information') this._change(edit.reorderInformation(config, ids as HomeInformationCardKey[]));
      else if (list === 'cards') this._change(edit.reorderHomeCards(config, ids));
    }
    const [areaId] = (result.from.startsWith('room:') ? result.from : result.to).startsWith('room:')
      ? [result.from.split(':')[1]!] : [undefined];
    if (areaId) this._dropInRoom(areaId, result);
  }

  // ---- Items and lists -------------------------------------------------------------

  /** The order shown now: the one of the drag, or the given one. */
  private _shown<T>(list: string, items: readonly T[], idOf: (item: T) => string): T[] {
    const order = this._orders?.get(list);
    if (!order) return [...items];
    const byId = new Map(items.map(item => [idOf(item), item]));
    const shown = order.flatMap(id => {
      const item = byId.get(id);
      return item === undefined ? [] : [item];
    });
    return [...shown, ...items.filter(item => !order.includes(idOf(item)))];
  }

  private _item(options: ItemOptions): TemplateResult {
    const { kind, id, label, content, index } = options;
    const active = this._active?.id === id && this._active.kind === kind;
    const removeLabel = options.hidden
      ? this._t('edit.show_named', { name: label })
      : this._t(options.hides ? 'edit.hide_named' : 'edit.remove_named', { name: label });
    const movable = !options.onKeep;
    return html`
      <div
        class=${classMap({ 'sort-item': true, 'is-drag-source': active, 'is-hidden': Boolean(options.hidden), 'is-suggested': !movable, wide: Boolean(options.wide), ...options.classes })}
        style=${styleMap({ '--jiggle-delay': `${-((index * 137) % 290)}ms`, ...options.style })}
        data-sort-item=${ifDefined(movable ? id : undefined)}
        data-sort-kind=${kind}
        data-sort-label=${label}
        role="group"
        tabindex=${movable ? 0 : -1}
        aria-label=${label}
        aria-roledescription=${this._t('edit.movable')}
      >
        <div class="sort-body">
          <div class="sort-content" inert>${content}</div>
          <div class="sort-cover" aria-hidden="true"></div>
          ${options.onKeep ? html`
            <button class="sort-badge keep" type="button" data-sort-ignore
              title=${this._t('edit.keep_named', { name: label })} aria-label=${this._t('edit.keep_named', { name: label })}
              @click=${options.onKeep}><ha-icon icon="mdi:plus"></ha-icon></button>
          ` : nothing}
          ${options.onRemove ? html`
            <button class="sort-badge ${options.hidden ? 'keep' : 'remove'}" type="button" data-sort-ignore
              title=${removeLabel} aria-label=${removeLabel}
              @click=${(event: Event) => this._takeAway(event, options)}
            ><ha-icon icon=${options.hidden ? 'mdi:plus' : 'mdi:minus'}></ha-icon></button>
          ` : nothing}
          ${options.onEdit ? html`
            <button class="sort-badge pencil" type="button" data-sort-ignore
              title=${this._t('common.edit')} aria-label=${this._t('action.entity_action', { action: this._t('common.edit'), name: label })}
              @click=${options.onEdit}><ha-icon icon="mdi:pencil"></ha-icon></button>
          ` : nothing}
          ${options.cardActions || nothing}
          ${options.onWide ? html`
            <button class="sort-badge size" type="button" data-sort-ignore aria-pressed=${options.wide ? 'true' : 'false'}
              title=${this._t('edit.wide_named', { name: label })} aria-label=${this._t('edit.wide_named', { name: label })}
              @click=${options.onWide}><ha-icon icon=${options.wide ? 'mdi:arrow-collapse-horizontal' : 'mdi:arrow-expand-horizontal'}></ha-icon></button>
          ` : nothing}
        </div>
      </div>
    `;
  }

  /** Hides or removes an item, and puts the focus on the one that comes in its place. */
  private _takeAway(event: Event, options: ItemOptions): void {
    const item = (event.currentTarget as HTMLElement).closest<HTMLElement>('.sort-item');
    const neighbor = item?.nextElementSibling ?? item?.previousElementSibling;
    options.onRemove?.();
    if (!options.hidden) this._announce(this._t('edit.taken_away', { name: options.label }));
    void this._host.updateComplete.then(() => {
      if (item?.isConnected) return;
      if (neighbor instanceof HTMLElement && neighbor.isConnected) neighbor.focus({ preventScroll: true });
    });
  }

  private _addTile(label: string, onClick: () => void, icon = 'mdi:plus') {
    return html`
      <button class="edit-add" type="button" data-sort-ignore @click=${onClick}>
        <ha-icon icon=${icon}></ha-icon><span>${label}</span>
      </button>
    `;
  }

  private _hiddenRow(items: readonly NamedItem[], onShow: (id: string) => void) {
    if (!items.length) return nothing;
    return html`
      <div class="edit-hidden" data-sort-ignore>
        ${items.map(item => html`
          <button class="edit-chip" type="button" aria-label=${this._t('edit.show_named', { name: item.name })} @click=${() => onShow(item.id)}>
            <ha-icon icon="mdi:plus"></ha-icon><span>${item.name}</span>
          </button>
        `)}
      </div>
    `;
  }

  private _wide(list: keyof typeof WIDE_LISTS, id: string): Pick<ItemOptions, 'wide' | 'onWide'> {
    return {
      wide: edit.isWideTile(this._host.config.settings, list, id),
      onWide: () => this._change(edit.toggleWideTile(this._host.config, list, id)),
    };
  }

  // ---- Home ----------------------------------------------------------------------------

  renderHome(): TemplateResult {
    const { config } = this._host;
    const hidden = new Set(resolveHiddenHomeSections(config.settings));
    const sections = normalizeHomeSectionsOrder(config.settings?.home_sections_order).filter(key => !hidden.has(key));
    const shown = this._shown('sections', sections, key => key);
    return html`
      ${this._renderFrame()}
      <div class="home-view edit-view">
        <div
          class="edit-sections ${this._active?.kind === 'section' ? 'is-sorting' : ''}"
          data-sort-list="sections" data-sort-accept="section"
        >
          ${repeat(shown, key => key, key => this._renderSection(key))}
        </div>
        ${hidden.size ? html`
          <section class="edit-more">
            <h2>${this._t('edit.hidden_sections')}</h2>
            ${this._hiddenRow(
              [...hidden].map(key => ({ id: key, name: this._t(HOME_SECTION_META[key].labelKey) })),
              key => this._change(edit.setSectionHidden(config, key as HomeSectionKey, false))
            )}
          </section>
        ` : nothing}
      </div>
    `;
  }

  private _renderSection(key: HomeSectionKey) {
    const meta = HOME_SECTION_META[key];
    const label = this._t(meta.labelKey);
    const active = this._active?.kind === 'section' && this._active.id === key;
    return html`
      <section
        class="edit-section section-${key} ${active ? 'is-drag-source' : ''}"
        data-sort-item=${key} data-sort-kind="section" data-sort-label=${label} data-sort-by-handle
      >
        <header class="edit-section-head">
          <button class="edit-handle" type="button" data-sort-handle
            title=${this._t('edit.drag_section')} aria-label=${this._t('edit.drag_section_named', { name: label })}
          >
            <ha-icon class="edit-grip" icon="mdi:drag"></ha-icon>
            <ha-icon class="edit-section-icon" icon=${meta.icon}></ha-icon>
            <span>${label}</span>
          </button>
          <button class="edit-hide" type="button" data-sort-ignore
            title=${this._t('edit.hide_named', { name: label })} aria-label=${this._t('edit.hide_named', { name: label })}
            @click=${() => this._change(edit.setSectionHidden(this._host.config, key, true))}
          ><ha-icon icon="mdi:minus"></ha-icon></button>
        </header>
        <div class="edit-section-body">${this._renderSectionBody(key)}</div>
      </section>
    `;
  }

  private _note(text: string, settingsPage?: string) {
    return html`
      <div class="edit-note">
        <span>${text}</span>
        ${settingsPage ? html`
          <button class="edit-chip" type="button" data-sort-ignore @click=${() => this._host.openSettings(settingsPage)}>
            <ha-icon icon="mdi:cog-outline"></ha-icon><span>${this._t('edit.settings')}</span>
          </button>
        ` : nothing}
      </div>
    `;
  }

  private _renderSectionBody(key: HomeSectionKey): unknown {
    switch (key) {
      case 'favorites': return this._renderFavorites();
      case 'scenes': return this._renderScenes();
      case 'areas': return this._renderAreas();
      case 'cameras': return this._renderCameras();
      case 'devices': return this._renderInformation();
      case 'todos': return this._renderTodos();
      case 'custom_cards': return this._renderCards();
      default:
        return this._note(this._t(HOME_SECTION_META[key].descriptionKey), key === 'today' ? 'home' : undefined);
    }
  }

  private _isSuggested(entityId: string): boolean {
    return !(this._host.config.favorites || []).includes(entityId);
  }

  private _renderFavorites() {
    const host = this._host;
    const favorites = this._shown('favorites', host.favorites(), id => id);
    const suggested = host.suggestedFavorites();
    return html`
      <div class="edit-list favorites home-favorites-section layout-grid" data-sort-list="favorites" data-sort-accept="favorite">
        ${repeat(favorites, id => id, (id, index) => this._item({
          kind: 'favorite', id, index, label: host.entityName(id), content: host.favoriteCard(id),
          onRemove: () => this._change(edit.removeFavorite(host.config, id)),
          cardActions: this._entityCardActions('favorites', id),
          ...this._wide('favorites', id),
        }))}
        ${repeat(suggested, id => id, (id, index) => this._item({
          kind: 'favorite', id, index, label: host.entityName(id), content: host.favoriteCard(id),
          onKeep: () => this._change(edit.setFavorites(host.config, [...(host.config.favorites || []), id])),
        }))}
        ${this._addTile(this._t('setup.add_favorite'), () => this._pickFavorites())}
      </div>
    `;
  }

  private _entityCardActions(surface: EntityCardSurface, entityId: string) {
    const host = this._host;
    const name = host.entityName(entityId);
    const replacement = entityCardReplacement(host.config, surface, entityId);
    const save = (card?: LovelaceCardConfig) =>
      this._change(setEntityCardReplacement(host.config, surface, entityId, card));
    const choose = () => host.addCard(name, save, entityId);
    const label = this._t('edit.replace_card_named', { name });
    if (!replacement) return html`
      <button class="sort-badge replace" type="button" data-sort-ignore
        title=${label} aria-label=${label} @click=${choose}>
        <ha-icon icon="mdi:card-bulleted-outline" aria-hidden="true"></ha-icon>
      </button>
    `;
    return html`
      <ha-dropdown class="sort-card-menu" data-sort-ignore placement="bottom-end"
        @wa-select=${(event: CustomEvent<{ item?: { value?: string } }>) => {
          switch (event.detail.item?.value) {
            case 'edit': host.editCard(replacement, name, save); break;
            case 'replace': choose(); break;
            case 'restore': save(); break;
          }
        }}>
        <button class="sort-badge replace" type="button" slot="trigger"
          title=${label} aria-label=${label}>
          <ha-icon icon="mdi:card-bulleted-outline" aria-hidden="true"></ha-icon>
        </button>
        <ha-dropdown-item value="edit">${this._t('common.edit')}</ha-dropdown-item>
        <ha-dropdown-item value="replace">${this._t('edit.replace_card')}</ha-dropdown-item>
        <ha-dropdown-item value="restore">${this._t('edit.restore_card')}</ha-dropdown-item>
      </ha-dropdown>
    `;
  }

  private _pickFavorites(): void {
    const host = this._host;
    void this._pick({
      title: this._t('setup.add_favorite'),
      value: [...(host.config.favorites || [])],
      domains: undefined,
      onSave: value => this._change(edit.setFavorites(host.config, value)),
    });
  }

  private _pickScenes(): void {
    const host = this._host;
    void this._pick({
      title: this._t('edit.add_scene'),
      value: normalizeHomeScenes(host.config.settings?.home_scenes),
      domains: ['scene', 'script'],
      onSave: value => this._change(edit.setScenes(host.config, value.filter(id => homeSceneDomain(id)))),
    });
  }

  private _pick(params: { title: string; value: string[]; domains: string[] | undefined; onSave: (value: string[]) => void }): Promise<boolean> {
    return showLoadedDialog(
      this._host.element, 'dwains-dashboard-next-picker-dialog', () => import('./dwains-picker-dialog'), params
    );
  }

  private _renderScenes() {
    const host = this._host;
    const scenes = this._shown('scenes', host.scenes(), item => item.entityId);
    return html`
      <div class="edit-list scenes home-scenes-section" data-sort-list="scenes" data-sort-accept="scene">
        ${repeat(scenes, item => item.entityId, (item, index) => this._item({
          kind: 'scene', id: item.entityId, index, label: host.entityName(item.entityId), content: host.sceneChip(item),
          onRemove: () => this._change(edit.setScenes(host.config, normalizeHomeScenes(host.config.settings?.home_scenes).filter(id => id !== item.entityId))),
        }))}
        ${this._addTile(this._t('edit.add_scene'), () => this._pickScenes())}
      </div>
    `;
  }

  private _renderAreas() {
    const host = this._host;
    const areas = this._shown('areas', host.areas(), area => area.area_id);
    return html`
      ${host.sectionShown('areas') ? html`
        <div class="edit-list areas mobile-home-section layout-grid" data-sort-list="areas" data-sort-accept="area">
          ${repeat(areas, area => area.area_id, (area, index) => this._item({
            kind: 'area', id: area.area_id, index, label: area.name, content: host.areaCard(area), hides: true,
            onRemove: () => this._change(edit.setAreaHidden(host.config, area.area_id, true)),
            ...this._wide('areas', area.area_id),
          }))}
        </div>
      ` : this._note(this._t('edit.rooms_in_sidebar'))}
      ${this._renderHiddenAreas()}
    `;
  }

  private _renderHiddenAreas() {
    const { config } = this._host;
    return this._hiddenRow(
      edit.hiddenAreas(config).map(area => ({ id: area.area_id, name: area.name })),
      id => this._change(edit.setAreaHidden(config, id, false))
    );
  }

  /** Rooms in the sidebar of the desktop, per floor. */
  sidebarList(floor: string, areas: readonly AreaConfig[], button: (area: AreaConfig) => unknown) {
    // The name of a floor can hold spaces, which separate the kinds of items a list takes.
    const kind = `area@${encodeURIComponent(floor)}`;
    const list = `floor:${encodeURIComponent(floor)}`;
    return html`
      <div class="edit-list side-rooms" data-sort-list=${list} data-sort-accept=${kind}>
        ${repeat(this._shown(list, areas, area => area.area_id), area => area.area_id, (area, index) => this._item({
          kind, id: area.area_id, index, label: area.name, content: button(area), hides: true,
          onRemove: () => this._change(edit.setAreaHidden(this._host.config, area.area_id, true)),
        }))}
      </div>
    `;
  }

  private _renderCameras() {
    const host = this._host;
    const cameras = this._shown('cameras', host.cameras(), camera => camera.id);
    const hidden = host.hiddenCameras();
    if (!cameras.length && !hidden.length) return this._note(this._t('edit.section_empty'));
    return html`
      <div class="edit-list cameras home-camera-section layout-grid" data-sort-list="cameras" data-sort-accept="camera">
        ${repeat(cameras, camera => camera.id, (camera, index) => this._item({
          kind: 'camera', id: camera.id, index, label: camera.name, content: host.cameraCard(camera.id), hides: true,
          onRemove: () => this._change(edit.setCameraHidden(host.config, camera.id, true)),
          ...this._wide('cameras', camera.id),
        }))}
      </div>
      ${this._hiddenRow(hidden, id => this._change(edit.setCameraHidden(host.config, id, false)))}
    `;
  }

  private _renderInformation() {
    const host = this._host;
    const hidden = normalizeHiddenHomeInformationCards(host.config.settings?.home_information_cards_hidden);
    const keys = edit.normalizeHomeInformationOrder(host.config.settings?.home_information_cards_order).filter(key => !hidden.includes(key));
    const name = (key: HomeInformationCardKey) => this._t(HOME_INFORMATION_CARD_META[key].labelKey);
    return html`
      <div class="edit-list information home-status-section" data-sort-list="information" data-sort-accept="information">
        ${repeat(this._shown('information', keys, key => key), key => key, (key, index) => this._item({
          kind: 'information', id: key, index, label: name(key), hides: true,
          content: host.informationCard(key),
          classes: { [`info-${key}`]: true },
          onRemove: () => this._change(edit.setInformationHidden(host.config, key, true)),
        }))}
      </div>
      ${this._hiddenRow(
        hidden.map(key => ({ id: key, name: name(key) })),
        key => this._change(edit.setInformationHidden(host.config, key as HomeInformationCardKey, false))
      )}
    `;
  }

  private _renderTodos() {
    const host = this._host;
    const all = host.todos();
    const shown = edit.arrangeTodos(all, host.config.settings);
    if (!all.length) return this._note(this._t('edit.section_empty'));
    return html`
      <div class="edit-list todos" data-sort-list="todos" data-sort-accept="todo">
        ${repeat(this._shown('todos', shown, id => id), id => id, (id, index) => this._item({
          kind: 'todo', id, index, label: host.entityName(id), content: host.todoCard(id), hides: true,
          onRemove: () => this._change(edit.setTodoHidden(host.config, id, true)),
        }))}
      </div>
      ${this._hiddenRow(
        all.filter(id => !shown.includes(id)).map(id => ({ id, name: host.entityName(id) })),
        id => this._change(edit.setTodoHidden(host.config, id, false))
      )}
    `;
  }

  private _cardLabel(card: any): string {
    const title = card?.title || card?.name || (typeof card?.entity === 'string' ? this._host.entityName(card.entity) : '');
    return String(title || card?.type || this._t('layout.custom_cards')).replace(/^custom:/, '');
  }

  private _renderCards() {
    const host = this._host;
    const cards = (host.config.home_custom_cards || []).filter(entry => entry?.id && entry.card);
    return html`
      <div class="edit-list cards" data-sort-list="cards" data-sort-accept="home-card">
        ${repeat(this._shown('cards', cards, entry => entry.id), entry => entry.id, (entry, index) => this._item({
          kind: 'home-card', id: entry.id, index, label: this._cardLabel(entry.card), content: host.customCard(entry.card),
          onRemove: () => this._change(edit.removeHomeCard(host.config, entry.id)),
          onEdit: () => host.editCard(entry.card, this._t('sidebar.home'), card =>
            this._change(edit.putHomeCard(host.config, { id: entry.id, card }))),
        }))}
        ${this._addTile(this._t('layout.add_card'), () => host.addCard(this._t('sidebar.home'), card =>
          this._change(edit.putHomeCard(host.config, { id: host.newCardId().replace(/^area-/, 'home-'), card }))))}
      </div>
    `;
  }

  // ---- A room ------------------------------------------------------------------------------

  renderRoom(area: AreaConfig): TemplateResult {
    const host = this._host;
    const ungrouped = host.ungrouped(area);
    const groups = ungrouped ? [] : host.groups(area);
    const groupsList = `room:${area.area_id}:groups`;
    return html`
      ${this._renderFrame()}
      <div class="edit-room">
        ${this._renderCardSlot(area, 'top')}
        ${ungrouped ? html`
          <section class="mobile-entities-section layout-grid">
            <div class="mobile-domain-group">${this._renderRail(area, UNGROUPED, ungrouped)}</div>
          </section>
        ` : html`
          <section
            class="mobile-entities-section layout-grid edit-groups ${this._active?.kind === 'group' ? 'is-sorting' : ''}"
            data-sort-list=${groupsList} data-sort-accept="group"
          >
            ${repeat(this._shown(groupsList, groups, group => group.key), group => group.key, group => html`
              <div
                class="mobile-domain-group edit-section ${this._active?.kind === 'group' && this._active.id === group.key ? 'is-drag-source' : ''}"
                data-sort-item=${group.key} data-sort-kind="group" data-sort-label=${group.name} data-sort-by-handle
              >
                <header class="edit-section-head">
                  <button class="edit-handle" type="button" data-sort-handle
                    title=${this._t('edit.drag_section')} aria-label=${this._t('edit.drag_section_named', { name: group.name })}
                  >
                    <ha-icon class="edit-grip" icon="mdi:drag"></ha-icon>
                    <ha-icon class="edit-section-icon" icon=${group.icon}></ha-icon>
                    <span>${group.name}</span>
                  </button>
                </header>
                <div class="edit-section-body">${this._renderRail(area, group.key, group.entities)}</div>
              </div>
            `)}
          </section>
        `}
        ${this._renderCardSlot(area, 'bottom')}
      </div>
    `;
  }

  private _railName(areaId: string, group: string): string {
    return `room:${areaId}:rail:${group}`;
  }

  private _roomCardItem(area: AreaConfig, entry: EditorCard, index: number) {
    const host = this._host;
    return this._item({
      kind: 'card', id: cardItemId(entry.id), index, label: this._cardLabel(entry.card), content: host.customCard(entry.card),
      classes: { 'dd-custom-card-wrap': true, 'dd-grid-full': entry.card?.grid_options?.columns === 'full' },
      style: host.cardGridStyle(entry.card),
      onRemove: () => this._patchArea(area.area_id, {
        custom_cards: stored(host.customCards(area.area_id)).filter(card => card.id !== entry.id),
      }),
      onEdit: () => host.editCard(entry.card, area.name, card => this._patchArea(area.area_id, {
        custom_cards: stored(host.customCards(area.area_id)).map(item => (item.id === entry.id ? { ...item, card } : item)),
      })),
    });
  }

  private _addRoomCard(area: AreaConfig, placement: string): void {
    const host = this._host;
    host.addCard(area.name, card => this._patchArea(area.area_id, {
      custom_cards: [...stored(host.customCards(area.area_id)), { id: host.newCardId(), placement, card }],
    }));
  }

  /** Cards above and below the groups of a room. */
  private _renderCardSlot(area: AreaConfig, placement: 'top' | 'bottom') {
    const list = `room:${area.area_id}:${placement}`;
    const all = this._host.customCards(area.area_id);
    const own = all.filter(entry => entry.placement === placement).map(entry => cardItemId(entry.id));
    const ids = this._orders?.get(list) ?? own;
    return html`
      <div class="edit-list room-cards dd-custom-grid" data-sort-list=${list} data-sort-accept="card">
        ${repeat(ids, id => id, (id, index) => {
          const entry = all.find(card => cardItemId(card.id) === id);
          return entry ? this._roomCardItem(area, entry, index) : nothing;
        })}
        ${this._addTile(
          this._t(placement === 'top' ? 'edit.add_card_top' : 'edit.add_card_bottom'),
          () => this._addRoomCard(area, placement)
        )}
      </div>
    `;
  }

  private _rail(area: AreaConfig, group: string, entities: readonly EntityConfig[]): RailItem[] {
    const host = this._host;
    const listed = entities.map(entity => ({ entityId: entity.entity_id, hidden: host.entityHidden(area.area_id, entity.entity_id) }));
    const visible = listed.filter(entity => !entity.hidden);
    const cards = host.customCards(area.area_id).flatMap(entry => {
      const slot = cardSlot(entry.placement, group, visible.map(entity => entity.entityId), id => host.groupOf(id));
      return slot === undefined ? [] : [{ id: entry.id, slot }];
    });
    return buildRail(listed, cards);
  }

  private _renderRail(area: AreaConfig, group: string, entities: readonly EntityConfig[]) {
    const host = this._host;
    const list = this._railName(area.area_id, group);
    const own = this._rail(area, group, entities);
    const ids = this._orders?.get(list) ?? own.map(item => item.id);
    const items = new Map(own.map(item => [item.id, item]));
    const cards = host.customCards(area.area_id);
    const byId = new Map(entities.map(entity => [entity.entity_id, entity]));
    const shown = own.filter(item => item.kind === 'entity' && !item.hidden).length;
    const placement = group === UNGROUPED ? `ungrouped:${shown}` : `domain:${group}:${shown}`;
    return html`
      <div class="mobile-entity-rail edit-list rail" data-sort-list=${list} data-sort-accept=${`tile:${group} card`}>
        ${repeat(ids, id => id, (id, index) => {
          const cardId = itemCardId(id);
          if (cardId !== undefined) {
            const entry = cards.find(card => card.id === cardId);
            return entry ? this._roomCardItem(area, entry, index) : nothing;
          }
          const item = items.get(id);
          const entity = item?.kind === 'entity' ? byId.get(item.entityId) : undefined;
          if (item?.kind !== 'entity' || !entity) return nothing;
          return this._item({
            kind: `tile:${group}`, id, index, label: host.entityName(item.entityId), content: host.entityCard(area, entity),
            hides: true, hidden: item.hidden,
            cardActions: this._entityCardActions('rooms', item.entityId),
            onRemove: () => this._patchArea(area.area_id, host.toggleEntityPatch(area.area_id, item.entityId)),
          });
        })}
        ${this._addTile(this._t('layout.add_card'), () => this._addRoomCard(area, placement))}
      </div>
    `;
  }

  private _dropInRoom(areaId: string, result: SortDrop): void {
    const host = this._host;
    const area = (host.config.areas || []).find(entry => entry.area_id === areaId);
    if (!area) return;
    const groupsList = `room:${areaId}:groups`;
    const groups = result.changed.get(groupsList);
    if (groups) {
      this._patchArea(areaId, { group_order: groups });
      return;
    }
    const hidden = (entityId: string) => host.entityHidden(areaId, entityId);
    const placed: Array<{ id: string; placement: string }> = [];
    let patch: Record<string, unknown> = {};
    for (const [list, ids] of result.changed) {
      const place = list.slice(`room:${areaId}:`.length);
      if (place === 'top' || place === 'bottom') {
        ids.forEach(id => placed.push({ id: itemCardId(id)!, placement: place }));
        continue;
      }
      const group = place.slice('rail:'.length);
      const { entities, cards } = splitRail(ids, hidden);
      const shown = entities.filter(entityId => !hidden(entityId));
      for (const card of cards) {
        const now = host.customCards(areaId).find(entry => entry.id === card.id)?.placement ?? '';
        const dragged = result.id === cardItemId(card.id);
        // In one list without groups, cards that were placed in a group stay with it unless they are moved.
        if (group === UNGROUPED && !dragged && !now.startsWith('ungrouped:')) continue;
        const stays = !dragged && cardSlot(now, group, shown, id => host.groupOf(id)) === card.slot;
        placed.push({
          id: card.id,
          placement: stays ? now : group === UNGROUPED ? `ungrouped:${card.slot}` : `domain:${group}:${card.slot}`,
        });
      }
      // Only when a tile was moved: a card that is dropped here does not change the order of the tiles.
      if (result.kind.startsWith('tile:')) patch = { ...patch, ...host.entityOrderPatch(areaId, group, entities) };
    }
    const before = stored(host.customCards(areaId));
    const after = placeCards(before, placed);
    if (JSON.stringify(before) !== JSON.stringify(after)) patch = { ...patch, custom_cards: after };
    if (Object.keys(patch).length) this._patchArea(areaId, patch);
  }

  // ---- The bar with Done ---------------------------------------------------------------------

  private _renderFrame(): TemplateResult {
    return html`
      <style>${editModeStyles.cssText}</style>
      <div class="sort-ghost-layer" aria-hidden="true"></div>
      <div class="edit-bar" role="toolbar" aria-label=${this._t('edit.toolbar')} data-sort-ignore>
        <button class="edit-bar-button" type="button" @click=${this._cancel}>${this._t('common.cancel')}</button>
        <span class="edit-bar-hint">${this._t(this._host.isMobile ? 'edit.hint_touch' : 'edit.hint')}</span>
        <button class="edit-bar-button icon" type="button" ?disabled=${!this._history.length}
          title=${this._t('edit.undo')} aria-label=${this._t('edit.undo')} @click=${this.undo}
        ><ha-icon icon="mdi:undo-variant"></ha-icon></button>
        <button class="edit-bar-button done" type="button" @click=${() => this._host.finish(true)}>
          <ha-icon icon="mdi:check"></ha-icon><span>${this._t('common.done')}</span>
        </button>
      </div>
      <div class="dd-visually-hidden" role="status">${this._announcement}</div>
    `;
  }
}

function stored(cards: readonly EditorCard[]): EditorCard[] {
  return cards.map(({ id, placement, card }) => ({ id, placement, card }));
}

function withAreaOptions(config: DwainsDashboardConfig, areaId: string, patch: Record<string, unknown>): DwainsDashboardConfig {
  const options = config.areas_options || {};
  return { ...config, areas_options: { ...options, [areaId]: { ...options[areaId], ...patch } } };
}
