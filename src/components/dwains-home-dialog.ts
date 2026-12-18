import { mdiClose, mdiRefresh } from '@mdi/js';
import { LitElement, html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { live } from 'lit/directives/live.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { AreaConfig, HomeSectionKey } from '../types/strategy';
import type { HomeSceneItem } from '../utils/home-scenes';
import { ddLocalize, ddLocalizePlural } from '../utils/localize';
import { getDeviceClassIcon, getDomainIcon } from '../utils/icons';
import { editPeriod, needsAttention, resetHomeLayout, type Period, type PersonalHome, type Routine } from '../utils/personal-home';
import { SheetDragController, animateSheetIn, findDialogPanel, shouldAnimateSheet } from '../utils/sheet-drag-controller';
import { dialogSheetStyles } from './styles/dialog-sheet-styles';
import { homeDialogStyles } from './styles/home-dialog-styles';
import { fireEvent } from './utils/fire-event';
import type { DwainsRoomActivity } from './dwains-room-activity';
import './dwains-room-activity';

export type HomeShortcut = Routine | 'personal' | 'history';
type Scene = HomeSceneItem & { name: string; feedback?: 'pending' | 'success' };
type Option = { id: string; name: string };

interface DialogContext {
  active(): boolean;
  bind(refresh: () => void, close: () => void): () => void;
  details(id: string): void;
}

interface ActivityParams extends DialogContext {
  key: 'history';
  room(): { name: string; names: Map<string, string> };
}

interface ShortcutParams extends DialogContext {
  key: Routine | 'personal';
  profile(): PersonalHome;
  period(): Period | undefined;
  choices(): { sections: HomeSectionKey[]; favorites: string[]; signals: Option[] };
  entities(): { state: HassEntity; area: AreaConfig }[];
  scenes(): Scene[];
  save(patch: Partial<PersonalHome>): boolean;
  run(id: string): Promise<void>;
}

export type HomeDialogParams = ShortcutParams | ActivityParams;

const icons = { history: 'mdi:history', away: 'mdi:exit-run', sleep: 'mdi:weather-night', personal: 'mdi:tune-variant' } as const;

@customElement('dwains-dashboard-next-home-dialog')
export class DwainsHomeDialog extends LitElement {
  static override styles = [dialogSheetStyles, homeDialogStyles];

  // HA supplies hass. The layout only requests a refresh for relevant changes.
  public hass!: HomeAssistant;
  @state() private _params?: HomeDialogParams;
  @state() private _draft!: PersonalHome;
  @state() private _period: Period = 'day';
  @state() private _confirmId?: string;
  @state() private _saveFailed = false;
  private _release?: () => void;
  private _animated = false;
  private _sheet = new SheetDragController(this, {
    getPanel: () => findDialogPanel(this.renderRoot?.querySelector('ha-dialog')),
    onClose: () => this.closeDialog(),
  });

  private _t(key: string, vars?: Record<string, string | number>) {
    return ddLocalize(this.hass, key, vars);
  }

  public showDialog(params: HomeDialogParams) {
    this._release?.();
    this._params = params;
    this._animated = false;
    this._saveFailed = false;
    this._confirmId = undefined;
    if (params.key !== 'history') {
      this._draft = params.profile();
      this._period = params.period() || 'day';
    }
    this._release = params.bind(() => {
      if (!params.active()) this.closeDialog();
      else this.requestUpdate();
    }, () => this.closeDialog());
    if (!params.active()) this.closeDialog();
  }

  public closeDialog() {
    if (!this._params) return;
    this._params = undefined;
    this._release?.();
    this._release = undefined;
    fireEvent(this, 'dialog-closed', { dialog: this.localName });
  }

  override connectedCallback() {
    super.connectedCallback();
    this._sheet.attach();
  }

  override disconnectedCallback() {
    this._sheet.detach();
    this._release?.();
    this._release = undefined;
    super.disconnectedCallback();
  }

  protected override updated() {
    if (this._animated || !this._params || !shouldAnimateSheet()) return;
    requestAnimationFrame(() => {
      if (this._params && !this._animated) {
        this._animated = animateSheetIn(findDialogPanel(this.renderRoot.querySelector('ha-dialog')));
      }
    });
  }

  protected override render() {
    const p = this._params;
    if (!p || !this.hass || !p.active()) return nothing;
    const title = this._t('smart.' + p.key);
    const room = p.key === 'history' ? p.room() : undefined;
    return html`
      <ha-dialog open width="medium" .heading=${title} .type=${''} flexContent hideActions
        @closed=${this.closeDialog} @cancel=${this.closeDialog}>
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button slot="navigationIcon" .label=${this._t('common.close')} .path=${mdiClose}
            @click=${this.closeDialog}></ha-icon-button>
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon"><ha-icon icon=${icons[p.key]}></ha-icon></span>
            <span class="dialog-title-text">${title}${room ? html`<small>${room.name}</small>` : nothing}</span>
          </span>
          ${room ? html`<ha-icon-button slot="actionItems" .label=${this._t('common.refresh')} .path=${mdiRefresh}
            @click=${() => this.renderRoot.querySelector<DwainsRoomActivity>('dwains-room-activity')?.refresh()}>
          </ha-icon-button>` : nothing}
        </ha-dialog-header>
        ${p.key === 'history' ? html`<dwains-room-activity .hass=${this.hass} .names=${room!.names}
          .details=${p.details}></dwains-room-activity>`
          : p.key === 'personal' ? this._settings(p) : this._check(p, p.key)}
      </ha-dialog>`;
  }

  private _select(label: string, value: string | undefined, options: Option[], change: (id: string) => void) {
    return html`<label class="choice">
      <span>${label}</span>
      <select @change=${(e: Event) => change((e.target as HTMLSelectElement).value)}>
        ${options.map(({ id, name }) => html`<option value=${id} .selected=${live(id === (value || ''))}>${name}</option>`)}
      </select>
    </label>`;
  }

  private _warning() {
    return this._saveFailed ? html`<p class="error" role="alert">${this._t('smart.save_failed')}</p>` : nothing;
  }

  private _settings(p: ShortcutParams) {
    const draft = this._draft;
    const { signals, favorites, sections } = p.choices();
    const period = this._period;
    const profile = draft[period];
    const defaults = this._t('smart.default');
    const anyProfile = draft.mode !== 'default';
    return html`
      <div class="surface">
        <div class="scroll">
          <p class="hint">${this._t('smart.personal_hint')}</p>
          <div class="settings">
            ${this._select(this._t('smart.navigation'), draft.navigation, [
              { id: 'auto', name: this._t('smart.auto') }, { id: 'ios', name: 'iOS' }, { id: 'android', name: 'Android' },
            ], id => this._draft = { ...draft, navigation: id as PersonalHome['navigation'] })}
            ${this._select(this._t('smart.profile'), draft.mode, ['default', 'day', 'night', 'auto'].map(id =>
              ({ id, name: this._t('smart.' + id) })), id => {
                if (id === 'day' || id === 'night') this._period = id;
                this._draft = { ...draft, mode: id as PersonalHome['mode'] };
              })}
            ${draft.mode === 'auto' ? this._select(this._t('smart.night_signal'), draft.nightEntity,
              [{ id: '', name: '22:00 - 07:00' }, ...signals],
              nightEntity => this._draft = { ...draft, nightEntity }) : nothing}
          </div>
          ${anyProfile ? html`
            ${draft.mode === 'auto' ? html`<div class="periods" role="group" aria-label=${this._t('smart.profile')}>
              ${(['day', 'night'] as const).map(item => html`<button aria-pressed=${String(item === period)}
                @click=${() => this._period = item}>
                <ha-icon icon=${item === 'day' ? 'mdi:weather-sunny' : 'mdi:weather-night'}></ha-icon>
                ${this._t('smart.' + item)}
              </button>`)}
            </div>` : nothing}
            <div class="settings">
              ${this._select(this._t('smart.first'), profile.first,
                [{ id: '', name: defaults }, ...sections.map(id => ({ id, name: this._t('home_section.' + id + '.label') }))],
                id => this._draft = editPeriod(draft, period, { first: sections.find(section => section === id) }))}
            </div>
            ${favorites.length ? html`<fieldset>
              <legend>${this._t('smart.pin')}</legend>
              ${repeat(favorites, id => id, id => html`<label class="favorite">
                <input type="checkbox" .checked=${live(profile.favorites.includes(id))} @change=${(e: Event) => {
                  const ids = profile.favorites.filter(item => item !== id);
                  if ((e.target as HTMLInputElement).checked) ids.push(id);
                  this._draft = editPeriod(draft, period, { favorites: ids });
                }}>
                <span>${this.hass.states[id]?.attributes.friendly_name || id}</span>
              </label>`)}
            </fieldset>` : nothing}
          ` : nothing}
          <button class="reset" @click=${() => { this._draft = resetHomeLayout(draft); this._period = 'day'; }}>
            <ha-icon icon="mdi:restore"></ha-icon>${this._t('settings.reset_layout')}
          </button>
        </div>
        <footer>
          ${this._warning()}
          <div class="actions">
            <button @click=${this.closeDialog}>${this._t('common.cancel')}</button>
            <button class="primary" @click=${() => {
              this._saveFailed = !p.save(draft);
              if (!this._saveFailed) this.closeDialog();
            }}>${this._t('common.save')}</button>
          </div>
        </footer>
      </div>`;
  }

  private _check(p: ShortcutParams, key: Routine) {
    const rows = p.entities();
    const issues = rows.filter(({ state }) => needsAttention(state));
    const scenes = p.scenes();
    const scene = scenes.find(item => item.entityId === p.profile()[key]);
    const summary = issues.length ? ddLocalizePlural(this.hass, 'home.attention', issues.length)
      : this._t(rows.length ? 'smart.clear' : 'devices.empty');
    return html`
      <div class="surface">
        <div class="scroll">
          <div class="summary" role="status">
            <ha-icon class=${issues.length ? 'attention' : rows.length ? 'clear' : ''}
              icon=${issues.length ? 'mdi:clipboard-list-outline' : rows.length ? 'mdi:check-circle' : 'mdi:information-outline'}></ha-icon>
            <strong>${summary}</strong><small>${ddLocalizePlural(this.hass, 'common.entity', rows.length)}</small>
          </div>
          <p class="hint">${this._t('smart.check_hint')}</p>
          <div class="entities">
            ${repeat(issues, row => row.state.entity_id, ({ state, area }) => {
              const id = state.entity_id;
              const domain = id.split('.')[0]!;
              const icon = state.attributes.icon || getDeviceClassIcon(domain, state.attributes.device_class) || getDomainIcon(domain);
              return html`<button class="row" @click=${() => p.details(id)}>
                <span class="symbol ${domain === 'light' && state.state === 'on' ? 'light' : ''}"><ha-icon icon=${icon}></ha-icon></span>
                <span class="name">${state.attributes.friendly_name || id}<small>${area.name}</small></span>
                <span class="value">${this.hass.formatEntityState(state)}</span>
                <ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>
              </button>`;
            })}
          </div>
        </div>
        <footer>
          ${this._warning()}
          ${this._routineActions(p, key, scenes, scene)}
        </footer>
      </div>`;
  }

  private _routineActions(p: ShortcutParams, key: Routine, scenes: Scene[], scene?: Scene) {
    if (!scenes.length) return html`<p>${this._t('smart.pick_hint')}</p>`;
    const confirming = scene && this._confirmId === scene.entityId && !scene.unavailable;
    const running = scene?.domain === 'script' && this.hass.states[scene.entityId]?.state === 'on';
    const label = scene && this._t(scene.domain === 'scene' ? 'scenes.activate_named' : 'scenes.run_named', { name: scene.name });
    if (confirming) return html`
      <div class="prompt" role="alert">${this._t('settings.confirmation_required')}</div>
      <div class="actions">
        <button class="cancel" @click=${() => {
          this._confirmId = undefined;
          void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.run')?.focus());
        }}>${this._t('common.cancel')}</button>
        <button class="primary" ?disabled=${running || scene.feedback === 'pending'} @click=${(e: MouseEvent) => {
          if (e.detail > 1 || this._confirmId !== scene.entityId) return;
          this._confirmId = undefined;
          void p.run(scene.entityId);
        }}>${label}</button>
      </div>`;
    const feedback = scene?.unavailable ? 'common.unavailable' : scene?.feedback === 'pending' ? 'common.loading'
      : scene?.feedback === 'success' ? (scene.domain === 'scene' ? 'scenes.activated' : 'scenes.started')
      : running ? 'scenes.running' : undefined;
    return html`
      ${this._select(this._t('home_section.scenes.label'), scene?.entityId, [
        { id: '', name: this._t('setup.none') }, ...scenes.map(item => ({ id: item.entityId, name: item.name })),
      ], id => {
        this._confirmId = undefined;
        this._saveFailed = !p.save({ [key]: id });
      })}
      ${scene ? html`<button class="primary run" aria-label=${feedback ? this._t(feedback) : label} ?disabled=${!!feedback} @click=${() => {
        this._confirmId = scene.entityId;
        void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.cancel')?.focus());
      }}>
        <ha-icon icon=${scene.feedback === 'success' ? 'mdi:check' : 'mdi:play'}></ha-icon>
        <span role="status">${feedback ? this._t(feedback) : label}</span>
      </button>` : nothing}`;
  }
}
