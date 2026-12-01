import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import { getDomainName } from '../utils/domain-names';
import { getEntityRegistry } from '../utils/entity-registry';
import { ddLocale, ddLocalize, ddLocalizePlural } from '../utils/localize';
import { settingsFormStyles } from './styles/settings-form-styles';

/** Options shown without a search, so a large home does not draw thousands of rows. */
const INITIAL_OPTIONS = 60;

/**
 * dwains-dashboard-next-entity-list: a list of chosen entities with a picker
 * below it. Fires `dd-entities-changed` with `detail.value`.
 */
@customElement('dwains-dashboard-next-entity-list')
export class DwainsEntityList extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public value: string[] = [];
  /** Entities that can be picked. */
  @property({ attribute: false }) public entityFilter: (state: HassEntity) => boolean = () => true;
  /** Likely picks are listed first. */
  @property({ attribute: false }) public priority?: (state: HassEntity) => boolean;
  /** Choose one entity: picking replaces the choice and closes the picker. */
  @property({ type: Boolean }) public single = false;
  /** Also list the diagnostic and configuration entities of devices. */
  @property({ type: Boolean }) public diagnostics = false;
  /** Only the picker, for a dialog that is there to pick. The chosen entities are ticked in it. */
  @property({ type: Boolean, attribute: 'picker-only' }) public pickerOnly = false;
  @property({ attribute: false }) public addLabel = '';
  @property({ attribute: false }) public emptyText = '';

  @state() private _open = false;
  @state() private _query = '';
  @state() private _domain = '';

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  private _name(entityId: string): string {
    return this.hass?.states?.[entityId]?.attributes?.friendly_name ||
      getEntityRegistry(this.hass)[entityId]?.name ||
      entityId;
  }

  private _areaName(entityId: string): string {
    const entry = getEntityRegistry(this.hass)[entityId];
    const device = entry?.device_id ? this.hass?.devices?.[entry.device_id] : undefined;
    const areaId = entry?.area_id || device?.area_id;
    return (areaId && this.hass?.areas?.[areaId]?.name) || '';
  }

  private _change(value: string[]): void {
    this.value = value;
    this.dispatchEvent(new CustomEvent('dd-entities-changed', { detail: { value }, bubbles: true, composed: true }));
  }

  private _toggle(entityId: string): void {
    if (this.single) {
      this._open = false;
      this._change([entityId]);
      return;
    }
    this._change(this.value.includes(entityId)
      ? this.value.filter(id => id !== entityId)
      : [...this.value, entityId]);
  }

  private _remove(entityId: string): void {
    this._change(this.value.filter(id => id !== entityId));
  }

  private _togglePicker = (): void => {
    this._open = !this._open;
    this._query = '';
    this._domain = '';
  };

  private _handleSearch = (event: Event): void => {
    // Typing here is not a change of the settings page.
    event.stopPropagation();
    this._query = (event.target as HTMLInputElement).value;
  };

  // Sorting every entity is slow on an old tablet, and Home Assistant sends
  // new states all the time. The order only changes with the entities.
  private _sorted?: { key: unknown[]; ids: string[] };

  private _candidates(): HassEntity[] {
    const states = this.hass?.states || {};
    const key = [getEntityRegistry(this.hass), Object.keys(states).length, this.entityFilter, this.priority, this.diagnostics, ddLocale(this.hass)];
    if (!this._sorted || this._sorted.key.some((part, index) => part !== key[index])) {
      this._sorted = { key, ids: this._sortedCandidates().map(state => state.entity_id) };
    }
    return this._sorted.ids.map(id => states[id]).filter((state): state is HassEntity => Boolean(state));
  }

  private _sortedCandidates(): HassEntity[] {
    const registry = getEntityRegistry(this.hass);
    const locale = ddLocale(this.hass);
    const states = Object.values(this.hass?.states || {}) as HassEntity[];
    return states
      .filter(state => {
        const entry = registry[state.entity_id];
        if (entry?.hidden_by || (entry as { hidden?: boolean } | undefined)?.hidden) return false;
        if (!this.diagnostics && (entry as { entity_category?: string | null } | undefined)?.entity_category) return false;
        return this.entityFilter(state);
      })
      .sort((a, b) => {
        const rank = Number(Boolean(this.priority?.(b))) - Number(Boolean(this.priority?.(a)));
        return rank || this._name(a.entity_id).localeCompare(this._name(b.entity_id), locale);
      });
  }

  protected override render() {
    if (this.pickerOnly) return this._renderPicker();
    return html`
      ${this.value.length
        ? html`<div class="list" role="list">${this.value.map(id => this._renderItem(id))}</div>`
        : this.emptyText ? html`<div class="empty">${this.emptyText}</div>` : nothing}
      <div class="actions">
        <button class="action" type="button" aria-expanded=${this._open ? 'true' : 'false'} @click=${this._togglePicker}>
          <ha-icon icon=${this._open ? 'mdi:check' : 'mdi:plus'}></ha-icon>
          <span>${this._open ? this._t('common.done') : this.addLabel || this._t('settings.add_entity')}</span>
        </button>
      </div>
      ${this._open ? this._renderPicker() : nothing}
    `;
  }

  private _renderItem(entityId: string) {
    const state = this.hass?.states?.[entityId];
    const name = this._name(entityId);
    return html`
      <div class="item ${state ? '' : 'is-missing'}" role="listitem">
        <span class="item-icon">
          ${state
            ? html`<ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon>`
            : html`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`}
        </span>
        <span class="item-copy">
          <span class="item-name">${name}</span>
          <span class="item-meta">${[this._areaName(entityId), entityId].filter(Boolean).join(' · ')}</span>
        </span>
        <button
          class="icon-action"
          type="button"
          title=${this._t('common.remove')}
          aria-label=${this._t('action.entity_action', { action: this._t('common.remove'), name })}
          @click=${() => this._remove(entityId)}
        >
          <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>
      </div>
    `;
  }

  private _renderPicker() {
    const candidates = this._candidates();
    const domains = new Map<string, number>();
    candidates.forEach(state => {
      const domain = state.entity_id.split('.')[0]!;
      domains.set(domain, (domains.get(domain) || 0) + 1);
    });
    const locale = ddLocale(this.hass);
    const query = this._query.trim().toLocaleLowerCase(locale);
    const matches = candidates.filter(state => {
      if (this._domain && !state.entity_id.startsWith(`${this._domain}.`)) return false;
      if (!query) return true;
      return [this._name(state.entity_id), this._areaName(state.entity_id), state.entity_id]
        .some(text => text.toLocaleLowerCase(locale).includes(query));
    });
    const shown = query ? matches.slice(0, INITIAL_OPTIONS * 4) : matches.slice(0, INITIAL_OPTIONS);
    const chosen = new Set(this.value);

    return html`
      <div class="picker">
        <input
          class="text-input"
          type="search"
          placeholder=${this._t('settings.search')}
          aria-label=${this._t('settings.search')}
          .value=${this._query}
          @input=${this._handleSearch}
          @change=${this._handleSearch}
        />
        ${domains.size > 1 ? html`
          <div class="choices filters" role="group" aria-label=${this._t('picker.filter')}>
            <button type="button" class="choice ${this._domain ? '' : 'selected'}" aria-pressed=${this._domain ? 'false' : 'true'}
              @click=${() => { this._domain = ''; }}>${this._t('picker.all')}</button>
            ${[...domains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([domain, count]) => html`
              <button type="button" class="choice ${this._domain === domain ? 'selected' : ''}"
                aria-pressed=${this._domain === domain ? 'true' : 'false'}
                @click=${() => { this._domain = this._domain === domain ? '' : domain; }}
              >${getDomainName(this.hass, domain)} <span class="count">${count}</span></button>
            `)}
          </div>
        ` : nothing}
        <div class="options" role="listbox" aria-multiselectable=${this.single ? 'false' : 'true'}>
          ${shown.map(state => {
            const id = state.entity_id;
            const selected = chosen.has(id);
            return html`
              <button type="button" class="option ${selected ? 'selected' : ''}" role="option"
                aria-selected=${selected ? 'true' : 'false'} @click=${() => this._toggle(id)}>
                <span class="item-icon"><ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon></span>
                <span class="item-copy">
                  <span class="item-name">${this._name(id)}</span>
                  <span class="item-meta">${[this._areaName(id), id].filter(Boolean).join(' · ')}</span>
                </span>
                <ha-icon class="tick" icon=${selected ? 'mdi:checkbox-marked-circle' : 'mdi:checkbox-blank-circle-outline'}></ha-icon>
              </button>
            `;
          })}
          ${matches.length ? nothing : html`<div class="picker-hint">${this._t('settings.no_entities_found')}</div>`}
          ${matches.length > shown.length
            ? html`<div class="picker-hint">${ddLocalizePlural(this.hass, 'picker.more', matches.length - shown.length)}</div>`
            : nothing}
        </div>
      </div>
    `;
  }

  static override styles = [settingsFormStyles, css`
    .picker {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
      padding: 12px;
      border: 1px solid var(--divider-color);
      border-radius: 14px;
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.03));
    }

    .filters .choice {
      min-height: 32px;
      background: var(--card-background-color);
    }

    .filters .choice.selected {
      background: color-mix(in srgb, var(--primary-color) 14%, var(--card-background-color));
    }

    .count {
      opacity: 0.6;
    }

    .options {
      display: flex;
      flex-direction: column;
      gap: 2px;
      max-height: 360px;
      overflow-y: auto;
      overscroll-behavior: contain;
      border-radius: 10px;
      background: var(--card-background-color);
    }

    .option {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 52px;
      padding: 4px 14px;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }

    .option:hover {
      background: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
    }

    .option:focus-visible {
      outline-offset: -2px;
    }

    .tick {
      --mdc-icon-size: 22px;
      color: var(--secondary-text-color);
      opacity: 0.6;
    }

    .option.selected .tick {
      color: var(--primary-color);
      opacity: 1;
    }

    .picker-hint {
      padding: 14px;
      color: var(--secondary-text-color);
      font-size: 13px;
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-entity-list': DwainsEntityList;
  }
}
