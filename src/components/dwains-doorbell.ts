import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { mdiBellRing, mdiClose, mdiInformationOutline, mdiPin, mdiPinOff } from '@mdi/js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { DoorbellConfig, DwainsDashboardSettings } from '../types/strategy';
import {
  DOORBELL_PREVIEW_EVENT,
  DoorbellWatcher,
  doorbellSeconds,
  normalizeDoorbells,
  setDoorbellOpen,
  showsDoorbell,
} from '../utils/doorbell';
import { ddLocalize } from '../utils/localize';
import { viewerFilter } from '../utils/viewer-access';
import { dashboardSegmentFromPath, readWallTabletPrefs } from '../utils/wall-tablet';
import './utils/dd-card-host';
import { fireEvent } from './utils/fire-event';

/**
 * dwains-dashboard-next-doorbell: shows the camera of a doorbell when it
 * rings, above everything else on the page, the screensaver included. There is
 * one, next to the dialogs of Home Assistant (see ensureDoorbell).
 */
@customElement('dwains-dashboard-next-doorbell')
export class DwainsDoorbell extends LitElement {
  private _hass?: HomeAssistant;
  private _settings?: DwainsDashboardSettings;
  private _doorbells: DoorbellConfig[] = [];
  private _segment = '';
  private readonly _watcher = new DoorbellWatcher();
  private _timer?: number;

  @state() private _current?: DoorbellConfig;
  @state() private _pinned = false;
  /** Restarts the bar that counts down. */
  @state() private _run = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener(DOORBELL_PREVIEW_EVENT, this._handlePreview);
    window.addEventListener('location-changed', this._handleNavigation);
    window.addEventListener('popstate', this._handleNavigation);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(DOORBELL_PREVIEW_EVENT, this._handlePreview);
    window.removeEventListener('location-changed', this._handleNavigation);
    window.removeEventListener('popstate', this._handleNavigation);
    if (this._current) this._close();
  }

  /** Called on every hass update: cheap checks only. */
  public sync(hass: HomeAssistant, settings: DwainsDashboardSettings | undefined, dashSegment: string): void {
    if (this._hass && this._hass.connection !== hass.connection) this._watcher.reset();
    this._hass = hass;
    this._segment = dashSegment;
    if (settings !== this._settings) {
      this._settings = settings;
      this._doorbells = normalizeDoorbells(settings?.doorbells);
    }
    if (this._current) this.requestUpdate();
    if (!this._doorbells.length) return;
    const states = hass.states as Record<string, HassEntity>;
    const rung = this._watcher.update(this._doorbells, states, (hass as { connected?: boolean }).connected !== false, Date.now());
    if (!rung.length || !this._mayShow()) return;
    const { hidesEntity } = viewerFilter(hass, settings);
    const shown = rung.filter(doorbell => !hidesEntity(doorbell.camera) && !hidesEntity(doorbell.trigger));
    if (shown.length) this._show(shown[shown.length - 1]!);
  }

  private _mayShow(): boolean {
    if (dashboardSegmentFromPath(window.location.pathname) !== this._segment) return false;
    return showsDoorbell(this._settings, readWallTabletPrefs(this._segment).enabled);
  }

  private _handlePreview = (event: Event): void => {
    const doorbell = (event as CustomEvent<{ doorbell?: DoorbellConfig }>).detail?.doorbell;
    if (doorbell && dashboardSegmentFromPath(window.location.pathname) === this._segment) this._show(doorbell);
  };

  private _show(doorbell: DoorbellConfig): void {
    this._current = doorbell;
    this._pinned = false;
    this._startTimer();
    setDoorbellOpen(true);
  }

  private _startTimer(): void {
    this._clearTimer();
    this._run += 1;
    this._timer = window.setTimeout(this._close, doorbellSeconds(this._settings) * 1000);
  }

  private _clearTimer(): void {
    if (this._timer !== undefined) window.clearTimeout(this._timer);
    this._timer = undefined;
  }

  private _close = (): void => {
    this._clearTimer();
    // Closing the dialog gives the focus back to where it was.
    this._overlay()?.close?.();
    this._current = undefined;
    this._pinned = false;
    setDoorbellOpen(false);
  };

  /** The pop-up belongs to this dashboard, so it does not stay behind on another page. */
  private _handleNavigation = (): void => {
    if (this._current && dashboardSegmentFromPath(window.location.pathname) !== this._segment) this._close();
  };

  private _overlay(): HTMLDialogElement | null {
    return this.renderRoot.querySelector<HTMLDialogElement>('.overlay');
  }

  private _togglePin = (): void => {
    this._pinned = !this._pinned;
    if (this._pinned) this._clearTimer();
    else this._startTimer();
  };

  private _openDetails = (): void => {
    const camera = this._current?.camera;
    this._close();
    if (camera) fireEvent(document.querySelector('home-assistant') || this, 'hass-more-info', { entityId: camera });
  };

  /** Escape. */
  private _handleCancel = (event: Event): void => {
    event.preventDefault();
    this._close();
  };

  /** Keys do not reach the dashboard below. */
  private _handleKeydown = (event: KeyboardEvent): void => {
    event.stopPropagation();
    if (event.key !== 'Escape') return;
    event.preventDefault();
    this._close();
  };

  private _handleBackdrop = (event: Event): void => {
    if (event.target === event.currentTarget) this._close();
  };

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const opened = changed.has('_current') && !changed.get('_current') && this._current;
    if (!opened && !changed.has('_run')) return;
    const overlay = this._overlay();
    try {
      // Opened again, so it is the last one in the top layer: above the
      // screensaver and above a dialog of Home Assistant, which makes
      // everything outside it unreachable.
      if (overlay?.open) overlay.close();
      overlay?.showModal();
    } catch {
      // Without modal dialogs the overlay still covers the page.
      overlay?.setAttribute('open', '');
    }
    if (opened) this.renderRoot.querySelector<HTMLElement>('.close')?.focus({ preventScroll: true });
  }

  private _t(key: string): string {
    return ddLocalize(this._hass, key);
  }

  private _icon(path: string) {
    return html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${path}></path></svg>`;
  }

  protected override render() {
    const doorbell = this._current;
    if (!doorbell || !this._hass) return nothing;
    const camera = this._hass.states[doorbell.camera];
    const name = doorbell.name || camera?.attributes?.friendly_name || this._t('doorbell.title');
    return html`
      <dialog
        class="overlay"
        role="alertdialog"
        aria-labelledby="dd-doorbell-title"
        @click=${this._handleBackdrop}
        @cancel=${this._handleCancel}
        @keydown=${this._handleKeydown}
      >
        <div class="panel">
          <div class="head">
            <span class="badge">${this._icon(mdiBellRing)}</span>
            <span class="copy">
              <strong id="dd-doorbell-title">${this._t('doorbell.ringing')}</strong>
              <small>${name}</small>
            </span>
            <button
              class="button"
              type="button"
              aria-pressed=${this._pinned ? 'true' : 'false'}
              title=${this._t(this._pinned ? 'doorbell.close_by_itself' : 'doorbell.keep_open')}
              aria-label=${this._t(this._pinned ? 'doorbell.close_by_itself' : 'doorbell.keep_open')}
              @click=${this._togglePin}
            >${this._icon(this._pinned ? mdiPinOff : mdiPin)}</button>
            <button class="button" type="button" title=${this._t('action.more_info')} aria-label=${this._t('action.more_info')} @click=${this._openDetails}>
              ${this._icon(mdiInformationOutline)}
            </button>
            <button class="button close" type="button" title=${this._t('common.close')} aria-label=${this._t('common.close')} @click=${this._close}>
              ${this._icon(mdiClose)}
            </button>
          </div>
          <div class="camera">
            ${camera ? html`
              <dwains-dashboard-next-card-host
                eager
                .hass=${this._hass}
                .config=${this._cameraCard(doorbell.camera)}
              ></dwains-dashboard-next-card-host>
            ` : html`<div class="missing">${this._t('doorbell.no_camera')}</div>`}
          </div>
          ${this._pinned ? nothing : html`
            <div
              class="countdown run-${this._run % 2}"
              style=${`--dd-doorbell-time: ${doorbellSeconds(this._settings)}s`}
              aria-hidden="true"
            ></div>
          `}
        </div>
      </dialog>
    `;
  }

  private _cardFor = '';
  private _card?: object;

  /** The same object while the camera stays the same, so the stream is not restarted. */
  private _cameraCard(camera: string): object {
    if (this._cardFor !== camera || !this._card) {
      this._cardFor = camera;
      this._card = {
        type: 'picture-entity',
        entity: camera,
        camera_view: 'live',
        show_name: false,
        show_state: false,
        tap_action: { action: 'none' },
        hold_action: { action: 'none' },
      };
    }
    return this._card;
  }

  static override styles = css`
    :host {
      display: block;
      width: 0;
      height: 0;
    }

    .overlay {
      position: fixed;
      inset: 0;
      z-index: 10050;
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      max-width: none;
      max-height: none;
      margin: 0;
      padding: 16px;
      border: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(6, 9, 14, 0.72);
      animation: dd-doorbell-in 0.2s ease-out;
    }

    .overlay::backdrop {
      background: transparent;
    }

    .panel {
      position: relative;
      box-sizing: border-box;
      width: min(1080px, 100%);
      max-height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border-radius: 18px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.5);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      animation: dd-doorbell-rise 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 12px 12px 16px;
    }

    .badge {
      width: 40px;
      height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      margin-inline-end: 4px;
      border-radius: 50%;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      animation: dd-doorbell-ring 1.1s ease-in-out 3;
    }

    .copy {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1 1 auto;
    }

    .copy strong {
      font-size: 17px;
      font-weight: 600;
      line-height: 1.3;
    }

    .copy small {
      overflow: hidden;
      color: var(--secondary-text-color, #727272);
      font-size: 14px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .button {
      width: 44px;
      height: 44px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      cursor: pointer;
      touch-action: manipulation;
    }

    .button:hover,
    .button[aria-pressed='true'] {
      background: color-mix(in srgb, var(--primary-text-color, #212121) 9%, transparent);
    }

    .button:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: -2px;
    }

    .icon {
      width: 23px;
      height: 23px;
      fill: currentColor;
    }

    .camera {
      position: relative;
      min-height: 180px;
      overflow: hidden;
      background: #0b0e13;
      --ha-card-border-radius: 0;
      --ha-card-border-width: 0;
      --ha-card-box-shadow: none;
    }

    .camera dwains-dashboard-next-card-host {
      display: block;
    }

    .missing {
      padding: 56px 20px;
      color: #fff;
      text-align: center;
    }

    .countdown {
      height: 4px;
      background: var(--primary-color, #03a9f4);
      transform-origin: left center;
    }

    .countdown.run-0 {
      animation: dd-doorbell-count-a var(--dd-doorbell-time, 30s) linear forwards;
    }

    .countdown.run-1 {
      animation: dd-doorbell-count-b var(--dd-doorbell-time, 30s) linear forwards;
    }

    @keyframes dd-doorbell-in {
      from { opacity: 0; }
    }

    @keyframes dd-doorbell-rise {
      from { transform: translateY(18px) scale(0.97); }
    }

    @keyframes dd-doorbell-ring {
      0%, 55%, 100% { transform: rotate(0); }
      10%, 30% { transform: rotate(-14deg); }
      20%, 40% { transform: rotate(14deg); }
    }

    @keyframes dd-doorbell-count-a {
      to { transform: scaleX(0); }
    }

    @keyframes dd-doorbell-count-b {
      to { transform: scaleX(0); }
    }

    @media (max-width: 600px) {
      .overlay {
        padding: 10px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .overlay,
      .panel,
      .badge {
        animation: none;
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-doorbell': DwainsDoorbell;
  }
}

let current: DwainsDoorbell | undefined;

/**
 * Keep one doorbell element and give it hass. It is put next to the dialogs of
 * Home Assistant, where the cards it shows can reach what they need.
 */
export function ensureDoorbell(
  hass: HomeAssistant,
  settings: DwainsDashboardSettings | undefined,
  dashSegment: string
): void {
  if (!hass || !dashSegment) return;
  if (!current?.isConnected) {
    // Nothing to do until a doorbell is set up.
    if (!settings?.doorbells?.length) return;
    const root = document.querySelector('home-assistant')?.shadowRoot ?? document.body;
    current = document.createElement('dwains-dashboard-next-doorbell') as DwainsDoorbell;
    root.appendChild(current);
  }
  current.sync(hass, settings, dashSegment);
}
