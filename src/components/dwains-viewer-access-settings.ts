import { LitElement, css, html, nothing } from 'lit';
import memoizeOne from 'memoize-one';
import { customElement, property, state } from 'lit/decorators.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { AreaConfig, DwainsDashboardSettings } from '../types/strategy';
import { getAreaIcon } from '../utils/icons';
import { ddLocale, ddLocalize, ddLocalizePlural } from '../utils/localize';
import { viewersOf, withViewers } from '../utils/viewer-access';
import './dwains-entity-list';
import { settingsFormStyles } from './styles/settings-form-styles';

interface DashboardUser {
  id: string;
  name: string;
}

/** Who can see which rooms and entities. Fires `dd-settings-patch` with the changed settings. */
@customElement('dwains-dashboard-next-viewer-access-settings')
export class DwainsViewerAccessSettings extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public settings: DwainsDashboardSettings = {};
  @property({ attribute: false }) public areas: AreaConfig[] = [];

  @state() private _users?: DashboardUser[];
  @state() private _failed = false;
  @state() private _open = '';
  /** Entities added here that everyone may still see. */
  @state() private _added: string[] = [];
  private _requested = false;

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  protected override willUpdate(): void {
    if (this._requested || !this.hass) return;
    this._requested = true;
    void this._loadUsers();
  }

  private async _loadUsers(): Promise<void> {
    try {
      const users = await this.hass!.callWS<Array<{
        id: string; name: string | null; is_active?: boolean; system_generated?: boolean;
      }>>({ type: 'config/auth/list' });
      this._users = users
        .filter(user => user.is_active !== false && !user.system_generated)
        .map(user => ({ id: user.id, name: user.name || user.id }))
        .sort((a, b) => a.name.localeCompare(b.name, ddLocale(this.hass)));
    } catch {
      this._failed = true;
    }
  }

  private _setViewers(kind: 'areas' | 'entities', id: string, users: string[]): void {
    const all = (this._users || []).map(user => user.id);
    if (kind === 'entities' && !this._added.includes(id)) this._added = [...this._added, id];
    this.dispatchEvent(new CustomEvent('dd-settings-patch', {
      detail: { patch: { viewer_access: withViewers(this.settings.viewer_access, kind, id, users, all) } },
      bubbles: true,
      composed: true,
    }));
  }

  private _toggleUser(kind: 'areas' | 'entities', id: string, userId: string): void {
    const all = (this._users || []).map(user => user.id);
    const current = viewersOf(this.settings, kind, id);
    const now = current.length ? current : all;
    const next = now.includes(userId) ? now.filter(user => user !== userId) : [...now, userId];
    // Someone has to be able to see it; to hide it from everyone there is the eye.
    if (!next.some(user => all.includes(user))) return;
    this._setViewers(kind, id, next);
  }

  protected override render() {
    if (this._failed) return html`<div class="empty">${this._t('access.no_users')}</div>`;
    if (!this._users) return html`<div class="empty">${this._t('common.loading')}</div>`;
    const entities = [...new Set([...Object.keys(this.settings.viewer_access?.entities || {}), ...this._added])];
    return html`
      <div class="note"><ha-icon icon="mdi:information-outline"></ha-icon><span>${this._t('access.note')}</span></div>
      <h4>${this._t('access.rooms')}</h4>
      <div class="list">
        ${this.areas.map(area => this._renderTarget('areas', area.area_id, area.name, html`<ha-icon icon=${getAreaIcon(area)}></ha-icon>`))}
      </div>
      <h4>${this._t('access.entities')}</h4>
      <p class="hint">${this._t('access.entities_description')}</p>
      ${entities.length ? html`
        <div class="list">
          ${entities.map(id => {
            const state = this.hass?.states?.[id];
            return this._renderTarget('entities', id, state?.attributes?.friendly_name || id, state
              ? html`<ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon>`
              : html`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`);
          })}
        </div>
      ` : nothing}
      <dwains-dashboard-next-entity-list
        single
        .hass=${this.hass}
        .value=${[]}
        .entityFilter=${this._notLimited(entities.join(','))}
        .addLabel=${this._t('access.add_entity')}
        @dd-entities-changed=${(event: CustomEvent<{ value: string[] }>) => {
          event.stopPropagation();
          const id = event.detail.value[0];
          if (!id) return;
          this._added = [...this._added.filter(entry => entry !== id), id];
          this._open = `entities:${id}`;
        }}
      ></dwains-dashboard-next-entity-list>
    `;
  }

  /** The same function while the list stays the same, so the picker does not sort again. */
  private _notLimited = memoizeOne((ids: string) => {
    const limited = new Set(ids.split(','));
    return (state: HassEntity) => !limited.has(state.entity_id);
  });

  private _renderTarget(kind: 'areas' | 'entities', id: string, name: string, icon: unknown) {
    const users = this._users || [];
    const chosen = viewersOf(this.settings, kind, id);
    const limited = chosen.length > 0;
    const key = `${kind}:${id}`;
    const open = this._open === key;
    const seen = users.filter(user => chosen.includes(user.id)).map(user => user.name);
    return html`
      <div class="target ${limited ? 'limited' : ''}">
        <button class="target-head" type="button" aria-expanded=${open ? 'true' : 'false'} @click=${() => { this._open = open ? '' : key; }}>
          <span class="item-icon">${icon}</span>
          <span class="item-copy">
            <span class="item-name">${name}</span>
            <span class="item-meta">${!limited
              ? this._t('access.everyone')
              : seen.length ? seen.join(', ') : ddLocalizePlural(this.hass, 'access.users', chosen.length)}</span>
          </span>
          <ha-icon icon=${open ? 'mdi:chevron-up' : 'mdi:chevron-down'}></ha-icon>
        </button>
        ${open ? html`
          <div class="choices users" role="group" aria-label=${name}>
            ${users.map(user => {
              const visible = !limited || chosen.includes(user.id);
              return html`
                <button type="button" class="choice ${visible ? 'selected' : ''}" aria-pressed=${visible ? 'true' : 'false'}
                  @click=${() => this._toggleUser(kind, id, user.id)}>
                  <ha-icon icon=${visible ? 'mdi:eye-outline' : 'mdi:eye-off-outline'}></ha-icon>${user.name}
                </button>
              `;
            })}
            ${limited ? html`
              <button type="button" class="choice" @click=${() => this._setViewers(kind, id, [])}>${this._t('access.everyone')}</button>
            ` : nothing}
          </div>
        ` : nothing}
      </div>
    `;
  }

  static override styles = [settingsFormStyles, css`
    h4 {
      margin: 22px 0 8px;
      font-size: 15px;
      font-weight: 600;
    }

    .note {
      display: flex;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 12px;
      background: color-mix(in srgb, var(--primary-color) 7%, transparent);
      color: var(--secondary-text-color);
      font-size: 13px;
      line-height: 1.45;
    }

    .note ha-icon {
      --mdc-icon-size: 20px;
      color: var(--primary-color);
      flex: 0 0 auto;
    }

    .target {
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      background: var(--card-background-color);
    }

    .target.limited {
      border-color: color-mix(in srgb, var(--primary-color) 45%, var(--divider-color));
    }

    .target-head {
      width: 100%;
      min-height: 56px;
      padding: 6px 14px;
      display: flex;
      align-items: center;
      gap: 12px;
      border: 0;
      border-radius: 12px;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }

    .target-head:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }

    .users {
      padding: 2px 14px 14px 50px;
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-viewer-access-settings': DwainsViewerAccessSettings;
  }
}
