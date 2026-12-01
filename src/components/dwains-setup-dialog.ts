import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { AreaConfig, TileActiveStyle } from '../types/strategy';
import { getAreaIcon } from '../utils/icons';
import { getDomainStates } from '../utils/state-index';
import { getEntityRegistry } from '../utils/entity-registry';
import { ddLocale, ddLocalize } from '../utils/localize';
import { isControllableEntity } from '../utils/entity-guard';
import type { SetupChoices } from '../utils/setup';
import { TILE_ACTIVE_STYLES } from '../utils/tile-style';
import { updateWallTabletPrefs } from '../utils/wall-tablet';
import { wakeLockSupported } from '../utils/wake-lock';
import './dwains-entity-list';
import { dialogSheetStyles } from './styles/dialog-sheet-styles';
import { settingsFormStyles } from './styles/settings-form-styles';
import { fireEvent } from './utils/fire-event';

export interface SetupDialogParams {
  areas: AreaConfig[];
  /** Choices that were made before, when the setup is opened again. */
  initial: SetupChoices;
  dashSegment: string;
  onFinish: (choices: SetupChoices) => Promise<void>;
  /** The setup was closed without finishing. */
  onSkip: () => void;
}

const STEPS = ['welcome', 'rooms', 'home', 'favorites', 'look', 'device'] as const;
type Step = (typeof STEPS)[number];

const FAVORITE_DOMAINS: ReadonlySet<string> = new Set([
  'light', 'switch', 'cover', 'climate', 'media_player', 'lock', 'fan', 'scene', 'script', 'vacuum', 'input_boolean',
  'person', 'sensor', 'binary_sensor', 'alarm_control_panel', 'camera', 'weather', 'sun',
]);

/** The first-run setup: a few questions that make a new dashboard feel like home. */
@customElement('dwains-dashboard-next-setup-dialog')
export class DwainsSetupDialog extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @state() private _params?: SetupDialogParams;
  @state() private _step = 0;
  @state() private _choices!: SetupChoices;
  @state() private _wallTablet = false;
  @state() private _keepAwake = false;
  @state() private _screensaver = false;
  @state() private _saving = false;
  @state() private _failed = false;
  private _finished = false;

  private _t(key: string, vars?: Record<string, string | number>): string {
    return ddLocalize(this.hass, key, vars);
  }

  public showDialog(params: SetupDialogParams): void {
    this._params = params;
    this._choices = structuredClone(params.initial);
    this._step = 0;
    this._saving = false;
    this._failed = false;
    this._finished = false;
    this._wallTablet = false;
    this._keepAwake = wakeLockSupported();
    this._screensaver = true;
  }

  public closeDialog(): void {
    const params = this._params;
    this._params = undefined;
    if (params && !this._finished) params.onSkip();
    fireEvent(this, 'dialog-closed', { dialog: this.localName });
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('_step') && changed.get('_step') !== undefined && this._params) {
      this.renderRoot.querySelector('.content')?.scrollTo?.({ top: 0 });
      this.renderRoot.querySelector<HTMLElement>('.step-title')?.focus({ preventScroll: true });
    }
  }

  private _set(patch: Partial<SetupChoices>): void {
    this._choices = { ...this._choices, ...patch };
  }

  private _go(delta: number): void {
    this._step = Math.max(0, Math.min(STEPS.length - 1, this._step + delta));
  }

  private _finish = async (): Promise<void> => {
    const params = this._params;
    if (!params || this._saving) return;
    this._saving = true;
    this._failed = false;
    try {
      await params.onFinish(this._choices);
      if (this._wallTablet) {
        // Kept on this device only.
        updateWallTabletPrefs(params.dashSegment, {
          enabled: true,
          keepAwake: this._keepAwake,
          screensaverMinutes: this._screensaver ? 5 : 0,
        });
      }
      this._finished = true;
      this.closeDialog();
    } catch {
      this._failed = true;
    } finally {
      this._saving = false;
    }
  };

  private _name(state: HassEntity): string {
    return state.attributes?.friendly_name || state.entity_id;
  }

  private _visibleStates(domain: string): HassEntity[] {
    const registry = getEntityRegistry(this.hass);
    const locale = ddLocale(this.hass);
    return getDomainStates(this.hass.states, domain)
      .filter(state => !registry[state.entity_id]?.hidden_by)
      .sort((a, b) => this._name(a).localeCompare(this._name(b), locale));
  }

  protected override render() {
    if (!this._params) return nothing;
    const step: Step = STEPS[this._step]!;
    const last = this._step === STEPS.length - 1;
    return html`
      <ha-dialog
        open
        width="medium"
        scrimClickAction=""
        @closed=${this.closeDialog}
        .heading=${this._t('setup.title')}
        .type=${''}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon" aria-hidden="true"><ha-icon icon="mdi:home-heart"></ha-icon></span>
            <span class="dialog-title-text">${this._t('setup.title')}</span>
          </span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${() => this.closeDialog()}>
            <span>${this._t('setup.skip')}</span>
          </button>
        </ha-dialog-header>
        <div class="content">
          <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax=${STEPS.length} aria-valuenow=${this._step + 1}
            aria-label=${this._t('setup.step', { step: this._step + 1, total: STEPS.length })}>
            ${STEPS.map((_, index) => html`<i class=${index <= this._step ? 'done' : ''}></i>`)}
          </div>
          <h2 class="step-title" tabindex="-1">${this._t(`setup.${step}_title`)}</h2>
          <p class="step-text">${this._t(`setup.${step}_text`)}</p>
          <div class="step">${this._renderStep(step)}</div>
          ${this._failed ? html`<p class="failed" role="alert">${this._t('setup.save_failed')}</p>` : nothing}
          <div class="footer">
            ${this._step > 0
              ? html`<button class="action" type="button" ?disabled=${this._saving} @click=${() => this._go(-1)}>${this._t('common.back')}</button>`
              : nothing}
            <button
              class="action primary"
              type="button"
              ?disabled=${this._saving}
              @click=${last ? this._finish : () => this._go(1)}
            >${this._t(this._saving ? 'common.loading' : last ? 'setup.finish' : this._step === 0 ? 'setup.start' : 'common.next')}</button>
          </div>
        </div>
      </ha-dialog>
    `;
  }

  private _renderStep(step: Step) {
    switch (step) {
      case 'rooms': return this._renderRooms();
      case 'home': return this._renderHome();
      case 'favorites': return html`
        <dwains-dashboard-next-entity-list
          .hass=${this.hass}
          .value=${this._choices.favorites}
          .entityFilter=${this._favoriteFilter}
          .priority=${this._isControllable}
          .addLabel=${this._t('setup.add_favorite')}
          .emptyText=${this._t('setup.favorites_empty')}
          @dd-entities-changed=${(event: CustomEvent<{ value: string[] }>) => this._set({ favorites: event.detail.value })}
        ></dwains-dashboard-next-entity-list>
      `;
      case 'look': return this._renderLook();
      case 'device': return this._renderDevice();
      default: return this._renderWelcome();
    }
  }

  private _favoriteFilter = (state: HassEntity): boolean => FAVORITE_DOMAINS.has(state.entity_id.split('.')[0]!);

  private _isControllable = (state: HassEntity): boolean => isControllableEntity(state.entity_id);

  private _renderWelcome() {
    const areas = this._params!.areas.length;
    return html`
      <ul class="points">
        ${[
          ['mdi:floor-plan', this._t('setup.point_rooms', { count: areas })],
          ['mdi:star-outline', this._t('setup.point_favorites')],
          ['mdi:palette-outline', this._t('setup.point_look')],
          ['mdi:cog-outline', this._t('setup.point_later')],
        ].map(([icon, text]) => html`<li><ha-icon icon=${icon}></ha-icon><span>${text}</span></li>`)}
      </ul>
    `;
  }

  private _renderRooms() {
    const hidden = new Set(this._choices.hiddenAreas);
    const areas = this._params!.areas;
    if (!areas.length) return html`<div class="empty">${this._t('setup.no_rooms')}</div>`;
    return html`
      <div class="list">
        ${areas.map(area => {
          const shown = !hidden.has(area.area_id);
          return html`
            <label class="item room">
              <span class="item-icon"><ha-icon icon=${getAreaIcon(area)}></ha-icon></span>
              <span class="item-copy"><span class="item-name">${area.name}</span></span>
              <ha-switch
                .checked=${shown}
                aria-label=${area.name}
                @change=${(event: Event) => {
                  event.stopPropagation();
                  const next = new Set(hidden);
                  if ((event.target as HTMLInputElement).checked) next.delete(area.area_id);
                  else next.add(area.area_id);
                  this._set({ hiddenAreas: [...next] });
                }}
              ></ha-switch>
            </label>
          `;
        })}
      </div>
    `;
  }

  private _renderSelect(label: string, states: HassEntity[], value: string | undefined, noneLabel: string, onChange: (id: string) => void) {
    return html`
      <label class="field">
        <span class="field-label">${label}</span>
        <select class="select-input" @change=${(event: Event) => {
          event.stopPropagation();
          onChange((event.target as HTMLSelectElement).value);
        }}>
          <option value="" ?selected=${!value}>${noneLabel}</option>
          ${states.map(state => html`<option value=${state.entity_id} ?selected=${state.entity_id === value}>${this._name(state)}</option>`)}
        </select>
      </label>
    `;
  }

  private _renderHome() {
    const weather = this._visibleStates('weather');
    const alarms = this._visibleStates('alarm_control_panel');
    const calendars = this._visibleStates('calendar');
    const chosen = new Set(this._choices.calendars);
    return html`
      <div class="stack">
        ${this._renderSelect(this._t('setup.weather'), weather, this._choices.weather, this._t('setup.automatic'), id => this._set({ weather: id || undefined }))}
        ${this._renderSelect(this._t('setup.alarm'), alarms, this._choices.alarm, this._t('setup.none'), id => this._set({ alarm: id || undefined }))}
        <div class="field">
          <span class="field-label">${this._t('setup.calendars')}</span>
          ${calendars.length ? html`
            <div class="choices">
              ${calendars.map(state => html`
                <button type="button" class="choice ${chosen.has(state.entity_id) ? 'selected' : ''}"
                  aria-pressed=${chosen.has(state.entity_id) ? 'true' : 'false'}
                  @click=${() => this._set({
                    calendars: chosen.has(state.entity_id)
                      ? this._choices.calendars.filter(id => id !== state.entity_id)
                      : [...this._choices.calendars, state.entity_id],
                  })}
                >${this._name(state)}</button>
              `)}
            </div>
          ` : html`<span class="hint">${this._t('setup.no_calendars')}</span>`}
        </div>
      </div>
    `;
  }

  private _renderLook() {
    const current: TileActiveStyle = this._choices.tileStyle || 'tinted';
    return html`
      <div class="stack">
        <div class="styles" role="radiogroup" aria-label=${this._t('settings.tile_style')}>
          ${TILE_ACTIVE_STYLES.map(style => html`
            <button type="button" class="style ${current === style ? 'selected' : ''}" role="radio"
              aria-checked=${current === style ? 'true' : 'false'} @click=${() => this._set({ tileStyle: style })}>
              <span class="sample sample-${style}" aria-hidden="true">
                <span class="tile on"><i></i><b></b></span><span class="tile"><i></i><b></b></span>
              </span>
              <strong>${this._t(`settings.tile_style_${style}`)}</strong>
            </button>
          `)}
        </div>
        ${this._renderToggle(this._t('setup.tap_toggles'), this._t('setup.tap_toggles_text'), this._choices.tapToggles, value => this._set({ tapToggles: value }))}
        ${this._renderToggle(this._t('settings.sensor_graphs'), this._t('settings.sensor_graphs_description'), this._choices.sensorGraphs, value => this._set({ sensorGraphs: value }))}
      </div>
    `;
  }

  private _renderDevice() {
    return html`
      ${this._renderToggle(this._t('kiosk.enable'), this._t('kiosk.enable_description'), this._wallTablet, value => { this._wallTablet = value; })}
      ${this._wallTablet ? html`
        ${this._renderToggle(this._t('kiosk.screensaver'), this._t('setup.screensaver_text'), this._screensaver, value => { this._screensaver = value; })}
        ${wakeLockSupported()
          ? this._renderToggle(this._t('kiosk.keep_awake'), this._t('kiosk.keep_awake_description'), this._keepAwake, value => { this._keepAwake = value; })
          : nothing}
      ` : nothing}
    `;
  }

  private _renderToggle(title: string, text: string, checked: boolean, onChange: (value: boolean) => void) {
    return html`
      <div class="row">
        <span class="row-copy"><strong>${title}</strong><small>${text}</small></span>
        <ha-switch .checked=${checked} aria-label=${title} @change=${(event: Event) => {
          event.stopPropagation();
          onChange(Boolean((event.target as HTMLInputElement).checked));
        }}></ha-switch>
      </div>
    `;
  }

  static override styles = [dialogSheetStyles, settingsFormStyles, css`
    :host {
      --dialog-accent: var(--primary-color);
      --ha-dialog-width-md: 620px;
    }

    .progress {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: 6px;
      margin-bottom: 20px;
    }

    .progress i {
      height: 4px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
      transition: background-color 0.25s ease;
    }

    .progress i.done {
      background: var(--primary-color);
    }

    .step-title {
      margin: 0 0 6px;
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
      outline: none;
      text-wrap: balance;
    }

    .step-text {
      max-width: 60ch;
      margin: 0 0 18px;
      color: var(--secondary-text-color);
      font-size: 15px;
      line-height: 1.5;
    }

    .points {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .points li {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 15px;
      line-height: 1.4;
    }

    .points ha-icon {
      --mdc-icon-size: 24px;
      color: var(--primary-color);
      flex: 0 0 auto;
    }

    .room {
      cursor: pointer;
      padding-inline-end: 14px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .stack {
      padding: 0;
    }

    .styles {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }

    .style {
      min-width: 0;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      border: 1px solid var(--divider-color);
      border-radius: 14px;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      text-align: start;
      cursor: pointer;
    }

    .style strong {
      font-weight: 500;
    }

    .style.selected {
      border-color: var(--primary-color);
      box-shadow: inset 0 0 0 1px var(--primary-color);
    }

    .style:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .sample {
      --sample: #e1a129;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .tile {
      height: 62px;
      padding: 8px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border-radius: 9px;
      background: var(--primary-background-color);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    }

    .tile i {
      width: 16px;
      height: 16px;
      border-radius: 5px;
      background: color-mix(in srgb, var(--primary-text-color) 22%, transparent);
    }

    .tile b {
      width: 70%;
      height: 6px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--primary-text-color) 18%, transparent);
    }

    .tile.on i {
      background: var(--sample);
    }

    .sample-tinted .tile.on {
      background: color-mix(in srgb, var(--sample) 20%, var(--card-background-color));
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--sample) 34%, transparent);
    }

    .sample-bold .tile.on {
      background: var(--sample);
      box-shadow: none;
    }

    .sample-bold .tile.on i {
      background: rgba(255, 255, 255, 0.85);
    }

    .sample-bold .tile.on b {
      background: rgba(0, 0, 0, 0.5);
    }

    .failed {
      color: var(--error-color, #db4437);
      font-size: 14px;
    }

    .footer {
      position: sticky;
      bottom: -22px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin: 22px -18px -22px;
      padding: 14px 18px 18px;
      background: var(--primary-background-color);
      border-top: 1px solid var(--divider-color);
    }

    .action.primary {
      min-width: 120px;
      border-color: var(--primary-color);
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      font-weight: 600;
    }

    .action.primary:hover:not(:disabled) {
      border-color: var(--primary-color);
      filter: brightness(1.06);
    }

    .footer .action {
      min-height: 44px;
    }

    @media (max-width: 600px) {
      .styles {
        grid-template-columns: 1fr;
      }

      .style {
        flex-direction: row;
        align-items: center;
      }

      .sample {
        flex: 0 0 150px;
      }

      .footer {
        bottom: calc(-84px - env(safe-area-inset-bottom, 0px));
        margin: 22px -12px calc(-84px - env(safe-area-inset-bottom, 0px));
        padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
      }
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-setup-dialog': DwainsSetupDialog;
  }
}
