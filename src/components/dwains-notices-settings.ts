import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HomeAssistant } from '../types/home-assistant';
import type { DwainsDashboardSettings, NoticeCondition, NoticeConfig, NoticeTapAction } from '../types/strategy';
import { getEntityRegistry } from '../utils/entity-registry';
import { ddLocalize } from '../utils/localize';
import { NOTICE_CONDITIONS, NOTICE_TAP_ACTIONS, needsNoticeValue, normalizeNotices, noticeMatches } from '../utils/notices';
import './dwains-entity-list';
import { settingsFormStyles } from './styles/settings-form-styles';

/** The notices of the Home header. Fires `dd-settings-patch` with the changed settings. */
@customElement('dwains-dashboard-next-notices-settings')
export class DwainsNoticesSettings extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public settings: DwainsDashboardSettings = {};

  @state() private _draft?: NoticeConfig;

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  private _name(entityId: string): string {
    return this.hass?.states?.[entityId]?.attributes?.friendly_name ||
      getEntityRegistry(this.hass)[entityId]?.name || entityId;
  }

  private _save(list: NoticeConfig[]): void {
    this.dispatchEvent(new CustomEvent('dd-settings-patch', {
      detail: { patch: { notices: list.length ? list : undefined } },
      bubbles: true,
      composed: true,
    }));
  }

  private _commit = (): void => {
    const draft = this._draft;
    const [next] = normalizeNotices(draft ? [draft] : []);
    if (!next || (needsNoticeValue(next.condition) && !next.value)) return;
    const list = normalizeNotices(this.settings.notices);
    this._save(list.some(entry => entry.id === next.id)
      ? list.map(entry => (entry.id === next.id ? next : entry))
      : [...list, next]);
    this._draft = undefined;
  };

  private _move(index: number, step: -1 | 1): void {
    const list = normalizeNotices(this.settings.notices);
    const target = index + step;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target]!, list[index]!];
    this._save(list);
  }

  private _conditionText(notice: NoticeConfig): string {
    return this._t(`notices.when_${notice.condition}`, { value: notice.value || '' });
  }

  protected override render() {
    const notices = normalizeNotices(this.settings.notices);
    return html`
      <div class="stack">
        ${notices.length ? html`
          <div class="list" role="list">
            ${notices.map((notice, index) => {
              const state = this.hass?.states?.[notice.entity];
              const shown = noticeMatches(notice, state);
              return html`
                <div class="item ${state ? '' : 'is-missing'}" role="listitem">
                  <span class="item-icon">${notice.icon
                    ? html`<ha-icon icon=${notice.icon}></ha-icon>`
                    : state
                      ? html`<ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon>`
                      : html`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`}</span>
                  <span class="item-copy">
                    <span class="item-name">${notice.text || this._name(notice.entity)}</span>
                    <span class="item-meta">${[
                      this._conditionText(notice),
                      this._t(shown ? 'notices.shown_now' : 'notices.hidden_now'),
                    ].join(' · ')}</span>
                  </span>
                  <button class="icon-action" type="button" title=${this._t('settings.move_up')} aria-label=${this._t('settings.move_up')}
                    ?disabled=${index === 0} @click=${() => this._move(index, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
                  <button class="icon-action" type="button" title=${this._t('settings.move_down')} aria-label=${this._t('settings.move_down')}
                    ?disabled=${index === notices.length - 1} @click=${() => this._move(index, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
                  <button class="icon-action" type="button" title=${this._t('common.edit')} aria-label=${this._t('common.edit')}
                    @click=${() => { this._draft = { ...notice }; }}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
                  <button class="icon-action" type="button" title=${this._t('common.remove')} aria-label=${this._t('common.remove')}
                    @click=${() => this._save(notices.filter(entry => entry.id !== notice.id))}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
                </div>
              `;
            })}
          </div>
        ` : this._draft ? nothing : html`<div class="empty">${this._t('notices.empty')}</div>`}
        ${this._draft ? this._renderDraft(this._draft) : html`
          <div class="actions">
            <button class="action" type="button" @click=${() => {
              this._draft = { id: `notice-${Date.now().toString(36)}`, entity: '', condition: 'active' };
            }}><ha-icon icon="mdi:plus"></ha-icon><span>${this._t('notices.add')}</span></button>
          </div>
        `}
      </div>
    `;
  }

  private _set(patch: Partial<NoticeConfig>): void {
    if (this._draft) this._draft = { ...this._draft, ...patch };
  }

  private _input(label: string, value: string, placeholder: string, onInput: (value: string) => void, maxLength = 60) {
    return html`
      <label class="field">
        <span class="field-label">${label}</span>
        <input class="text-input" type="text" maxlength=${maxLength} .value=${value} placeholder=${placeholder}
          @change=${(event: Event) => event.stopPropagation()}
          @input=${(event: Event) => {
            event.stopPropagation();
            onInput((event.target as HTMLInputElement).value);
          }} />
      </label>
    `;
  }

  private _renderDraft(draft: NoticeConfig) {
    const state = draft.entity ? this.hass?.states?.[draft.entity] : undefined;
    const needsValue = needsNoticeValue(draft.condition);
    const ready = Boolean(draft.entity) && (!needsValue || Boolean(draft.value?.trim()));
    return html`
      <div class="draft">
        <div class="field">
          <span class="field-label">${this._t('notices.entity')}</span>
          <dwains-dashboard-next-entity-list
            single
            diagnostics
            .hass=${this.hass}
            .value=${draft.entity ? [draft.entity] : []}
            .addLabel=${this._t('notices.choose_entity')}
            @dd-entities-changed=${(event: CustomEvent<{ value: string[] }>) => {
              event.stopPropagation();
              this._set({ entity: event.detail.value[0] || '' });
            }}
          ></dwains-dashboard-next-entity-list>
        </div>
        ${draft.entity ? html`
          <div class="field">
            <span class="field-label" id="dd-notice-condition">${this._t('notices.condition')}</span>
            <div class="choices" role="radiogroup" aria-labelledby="dd-notice-condition">
              ${NOTICE_CONDITIONS.map((condition: NoticeCondition) => html`
                <button type="button" class="choice ${draft.condition === condition ? 'selected' : ''}" role="radio"
                  aria-checked=${draft.condition === condition ? 'true' : 'false'}
                  @click=${() => this._set({ condition })}>${this._t(`notices.condition_${condition}`)}</button>
              `)}
            </div>
            ${state ? html`<span class="hint">${this._t('notices.state_now', { state: state.state })}</span>` : nothing}
          </div>
          ${needsValue
            ? this._input(this._t('notices.value'), draft.value || '', state?.state || '', value => this._set({ value }))
            : nothing}
          ${this._input(this._t('notices.text'), draft.text || '', this._name(draft.entity), text => this._set({ text }))}
          ${this._input(this._t('notices.icon'), draft.icon || '', 'mdi:mailbox-up', icon => this._set({ icon }))}
          <div class="field">
            <span class="field-label" id="dd-notice-tap">${this._t('notices.tap')}</span>
            <div class="choices" role="radiogroup" aria-labelledby="dd-notice-tap">
              ${NOTICE_TAP_ACTIONS.map((tap: NoticeTapAction) => html`
                <button type="button" class="choice ${(draft.tap || 'details') === tap ? 'selected' : ''}" role="radio"
                  aria-checked=${(draft.tap || 'details') === tap ? 'true' : 'false'}
                  @click=${() => this._set({ tap })}>${this._t(`notices.tap_${tap}`)}</button>
              `)}
            </div>
            <span class="hint">${this._t(`notices.tap_${draft.tap || 'details'}_description`)}</span>
          </div>
        ` : nothing}
        <div class="actions">
          <button class="action" type="button" ?disabled=${!ready} @click=${this._commit}>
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

    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .icon-action:disabled {
      opacity: 0.3;
      cursor: default;
    }

    @media (max-width: 520px) {
      .item {
        flex-wrap: wrap;
        padding-bottom: 8px;
      }

      .item-copy {
        flex: 1 1 calc(100% - 50px);
      }
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-notices-settings': DwainsNoticesSettings;
  }
}
