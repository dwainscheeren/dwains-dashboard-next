import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { DoorbellConfig, DoorbellDevices, DwainsDashboardSettings } from '../types/strategy';
import {
  DOORBELL_PREVIEW_EVENT,
  DOORBELL_SECONDS_OPTIONS,
  doorbellDevices,
  doorbellSeconds,
  isDoorbellTrigger,
  isLikelyDoorbell,
  normalizeDoorbells,
} from '../utils/doorbell';
import { getEntityRegistry } from '../utils/entity-registry';
import { ddLocalize } from '../utils/localize';
import { dashboardSegmentFromPath } from '../utils/wall-tablet';
import './dwains-entity-list';
import { ensureDoorbell } from './dwains-doorbell';
import { settingsFormStyles } from './styles/settings-form-styles';

/** The doorbells of the dashboard. Fires `dd-settings-patch` with the changed settings. */
@customElement('dwains-dashboard-next-doorbell-settings')
export class DwainsDoorbellSettings extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public settings: DwainsDashboardSettings = {};

  /** The doorbell that is being added or changed. */
  @state() private _draft?: { id: string; trigger: string; camera: string; name: string };

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  private _patch(patch: Partial<DwainsDashboardSettings>): void {
    this.dispatchEvent(new CustomEvent('dd-settings-patch', { detail: { patch }, bubbles: true, composed: true }));
  }

  private _name(entityId: string): string {
    return this.hass?.states?.[entityId]?.attributes?.friendly_name ||
      getEntityRegistry(this.hass)[entityId]?.name || entityId;
  }

  private _save(list: DoorbellConfig[]): void {
    this._patch({ doorbells: list.length ? list : undefined });
  }

  private _edit(doorbell?: DoorbellConfig): void {
    this._draft = doorbell
      ? { id: doorbell.id, trigger: doorbell.trigger, camera: doorbell.camera, name: doorbell.name || '' }
      : { id: `doorbell-${Date.now().toString(36)}`, trigger: '', camera: '', name: '' };
  }

  private _commit = (): void => {
    const draft = this._draft;
    if (!draft?.trigger || !draft.camera) return;
    const list = normalizeDoorbells(this.settings.doorbells);
    const next: DoorbellConfig = {
      id: draft.id,
      trigger: draft.trigger,
      camera: draft.camera,
      ...(draft.name.trim() ? { name: draft.name.trim() } : {}),
    };
    this._save(list.some(entry => entry.id === next.id)
      ? list.map(entry => (entry.id === next.id ? next : entry))
      : [...list, next]);
    this._draft = undefined;
  };

  private _preview(doorbell: DoorbellConfig): void {
    if (!this.hass) return;
    // The element is there as soon as a doorbell is set up, saved or not.
    ensureDoorbell(this.hass, this.settings, dashboardSegmentFromPath(window.location.pathname));
    window.dispatchEvent(new CustomEvent(DOORBELL_PREVIEW_EVENT, { detail: { doorbell } }));
  }

  private _isTrigger = (state: HassEntity): boolean => isDoorbellTrigger(state.entity_id);
  private _isCamera = (state: HassEntity): boolean => state.entity_id.startsWith('camera.');

  protected override render() {
    const doorbells = normalizeDoorbells(this.settings.doorbells);
    const seconds = doorbellSeconds(this.settings);
    const devices = doorbellDevices(this.settings);
    return html`
      <div class="stack">
        ${doorbells.length ? html`
          <div class="list" role="list">
            ${doorbells.map(doorbell => html`
              <div class="item" role="listitem">
                <span class="item-icon"><ha-icon icon="mdi:bell-ring-outline"></ha-icon></span>
                <span class="item-copy">
                  <span class="item-name">${doorbell.name || this._name(doorbell.trigger)}</span>
                  <span class="item-meta">${this._name(doorbell.trigger)} · ${this._name(doorbell.camera)}</span>
                </span>
                <button class="icon-action" type="button" title=${this._t('doorbell.test')} aria-label=${this._t('doorbell.test')}
                  @click=${() => this._preview(doorbell)}><ha-icon icon="mdi:play-circle-outline"></ha-icon></button>
                <button class="icon-action" type="button" title=${this._t('common.edit')} aria-label=${this._t('common.edit')}
                  @click=${() => this._edit(doorbell)}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
                <button class="icon-action" type="button" title=${this._t('common.remove')} aria-label=${this._t('common.remove')}
                  @click=${() => this._save(doorbells.filter(entry => entry.id !== doorbell.id))}
                ><ha-icon icon="mdi:delete-outline"></ha-icon></button>
              </div>
            `)}
          </div>
        ` : this._draft ? nothing : html`<div class="empty">${this._t('doorbell.empty')}</div>`}
        ${this._draft ? this._renderDraft(this._draft) : html`
          <div class="actions">
            <button class="action" type="button" @click=${() => this._edit()}>
              <ha-icon icon="mdi:plus"></ha-icon><span>${this._t('doorbell.add')}</span>
            </button>
          </div>
        `}
      </div>
      <div class="row wrap-row">
        <span class="row-copy">
          <strong id="dd-doorbell-devices">${this._t('doorbell.devices')}</strong>
          <small>${this._t('doorbell.devices_description')}</small>
        </span>
        <div class="choices" role="radiogroup" aria-labelledby="dd-doorbell-devices">
          ${(['all', 'wall_tablets'] as DoorbellDevices[]).map(option => html`
            <button type="button" class="choice ${devices === option ? 'selected' : ''}" role="radio"
              aria-checked=${devices === option ? 'true' : 'false'}
              @click=${() => this._patch({ doorbell_devices: option === 'all' ? undefined : option })}
            >${this._t(`doorbell.devices_${option}`)}</button>
          `)}
        </div>
      </div>
      <div class="row wrap-row last">
        <span class="row-copy">
          <strong id="dd-doorbell-seconds">${this._t('doorbell.seconds')}</strong>
          <small>${this._t('doorbell.seconds_description')}</small>
        </span>
        <div class="choices" role="radiogroup" aria-labelledby="dd-doorbell-seconds">
          ${DOORBELL_SECONDS_OPTIONS.map(option => html`
            <button type="button" class="choice ${seconds === option ? 'selected' : ''}" role="radio"
              aria-checked=${seconds === option ? 'true' : 'false'}
              @click=${() => this._patch({ doorbell_seconds: option === 30 ? undefined : option })}
            >${option < 60 ? this._t('kiosk.seconds', { count: option }) : this._t('kiosk.minutes', { count: option / 60 })}</button>
          `)}
        </div>
      </div>
    `;
  }

  private _renderDraft(draft: NonNullable<DwainsDoorbellSettings['_draft']>) {
    return html`
      <div class="draft">
        <div>
          <span class="field-label">${this._t('doorbell.trigger')}</span>
          <p class="hint">${this._t('doorbell.trigger_description')}</p>
          <dwains-dashboard-next-entity-list
            single
            diagnostics
            .hass=${this.hass}
            .value=${draft.trigger ? [draft.trigger] : []}
            .entityFilter=${this._isTrigger}
            .priority=${isLikelyDoorbell}
            .addLabel=${this._t('doorbell.choose_trigger')}
            @dd-entities-changed=${(event: CustomEvent<{ value: string[] }>) => {
              event.stopPropagation();
              this._draft = { ...draft, trigger: event.detail.value[0] || '' };
            }}
          ></dwains-dashboard-next-entity-list>
        </div>
        <div>
          <span class="field-label">${this._t('doorbell.camera')}</span>
          <dwains-dashboard-next-entity-list
            single
            .hass=${this.hass}
            .value=${draft.camera ? [draft.camera] : []}
            .entityFilter=${this._isCamera}
            .addLabel=${this._t('doorbell.choose_camera')}
            @dd-entities-changed=${(event: CustomEvent<{ value: string[] }>) => {
              event.stopPropagation();
              this._draft = { ...draft, camera: event.detail.value[0] || '' };
            }}
          ></dwains-dashboard-next-entity-list>
        </div>
        <label class="field">
          <span class="field-label">${this._t('doorbell.name')}</span>
          <input class="text-input" type="text" maxlength="60" .value=${draft.name}
            placeholder=${draft.trigger ? this._name(draft.trigger) : ''}
            @change=${(event: Event) => event.stopPropagation()}
            @input=${(event: Event) => {
              event.stopPropagation();
              this._draft = { ...draft, name: (event.target as HTMLInputElement).value };
            }} />
        </label>
        <div class="actions">
          <button class="action" type="button" ?disabled=${!draft.trigger || !draft.camera} @click=${this._commit}>
            <ha-icon icon="mdi:check"></ha-icon><span>${this._t('common.apply')}</span>
          </button>
          <button class="action" type="button" @click=${() => { this._draft = undefined; }}>${this._t('common.cancel')}</button>
        </div>
      </div>
    `;
  }

  static override styles = [settingsFormStyles, css`
    .draft {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px;
      border: 1px solid var(--primary-color);
      border-radius: 14px;
    }

    .field,
    .draft > div:not(.actions) {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .hint {
      margin: 0;
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-doorbell-settings': DwainsDoorbellSettings;
  }
}
