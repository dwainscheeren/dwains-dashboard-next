import { LitElement, css, html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import type { HomeAssistant } from '../types/home-assistant';
import type { DwainsDashboardSettings, HolidayKey } from '../types/strategy';
import { HOLIDAY_PREVIEW_EVENT, HOLIDAY_PREVIEW_MS, activeHoliday, msUntilTomorrow } from '../utils/holidays';
import { dashboardSegmentFromPath } from '../utils/wall-tablet';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const SNOWFLAKES = 38;
const SPARKLES = 26;

/** A steady pseudo random number between 0 and 1, so the flakes keep their place on every render. */
function steady(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * dwains-dashboard-next-holiday: light decorations on special dates. Drawn with
 * CSS only, never in the way of a tap, and paused while the page is hidden.
 */
@customElement('dwains-dashboard-next-holiday')
export class DwainsHoliday extends LitElement {
  private _settings?: DwainsDashboardSettings;
  private _segment = '';
  private _dayTimer?: number;
  private _previewTimer?: number;

  @state() private _holiday?: HolidayKey;
  @state() private _preview?: HolidayKey;
  @state() private _onDashboard = false;

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener(HOLIDAY_PREVIEW_EVENT, this._handlePreview);
    window.addEventListener('location-changed', this._refresh);
    window.addEventListener('popstate', this._refresh);
    this._scheduleDay();
    this._refresh();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener(HOLIDAY_PREVIEW_EVENT, this._handlePreview);
    window.removeEventListener('location-changed', this._refresh);
    window.removeEventListener('popstate', this._refresh);
    window.clearTimeout(this._dayTimer);
    window.clearTimeout(this._previewTimer);
  }

  public sync(settings: DwainsDashboardSettings | undefined, dashSegment: string): void {
    if (settings === this._settings && dashSegment === this._segment) return;
    this._settings = settings;
    this._segment = dashSegment;
    this._refresh();
  }

  private _refresh = (): void => {
    this._onDashboard = dashboardSegmentFromPath(window.location.pathname) === this._segment;
    this._holiday = activeHoliday(this._settings, new Date());
  };

  private _scheduleDay(): void {
    this._dayTimer = window.setTimeout(() => {
      this._refresh();
      this._scheduleDay();
    }, msUntilTomorrow(new Date()) + 500);
  }

  private _handlePreview = (event: Event): void => {
    const holiday = (event as CustomEvent<{ holiday?: HolidayKey }>).detail?.holiday;
    window.clearTimeout(this._previewTimer);
    this._preview = holiday;
    if (!holiday) return;
    this._previewTimer = window.setTimeout(() => {
      this._preview = undefined;
    }, HOLIDAY_PREVIEW_MS);
  };

  protected override render() {
    const holiday = this._preview || this._holiday;
    if (!holiday || !this._onDashboard) return nothing;
    const still = window.matchMedia(REDUCED_MOTION).matches;
    return html`
      <div class="layer ${holiday}" aria-hidden="true">
        ${holiday === 'christmas' ? this._renderChristmas(still) : this._renderNewYear(still)}
      </div>
    `;
  }

  private _renderChristmas(still: boolean) {
    const bulbs = Math.max(8, Math.round(window.innerWidth / 64));
    // The string hangs in shallow curves between its fixing points.
    const height = (position: number) => 3 + Math.abs(Math.sin(position * (Math.PI / 4))) * 11;
    const steps = bulbs * 4;
    const path = Array.from({ length: steps + 1 }, (_, step) => {
      const position = (step / steps) * bulbs;
      return `${step ? 'L' : 'M'}${((position / bulbs) * 1000).toFixed(1)},${height(position).toFixed(1)}`;
    }).join(' ');
    return html`
      <div class="lights">
        <svg class="string" viewBox="0 0 1000 26" preserveAspectRatio="none"><path d=${path} vector-effect="non-scaling-stroke"></path></svg>
        ${Array.from({ length: bulbs }, (_, index) => {
          const x = ((index + 0.5) / bulbs) * 100;
          const y = height(index + 0.5) - 1;
          return html`<i class="bulb c${index % 4}" style=${`left:${x}%;top:${y}px;animation-delay:${(index % 5) * 0.45}s`}></i>`;
        })}
      </div>
      ${still ? nothing : Array.from({ length: SNOWFLAKES }, (_, index) => {
        const size = 3 + steady(index) * 5;
        const left = steady(index + 50) * 100;
        const duration = 13 + steady(index + 100) * 14;
        const delay = -steady(index + 150) * duration;
        const drift = (steady(index + 200) - 0.5) * 120;
        return html`<i class="flake" style=${
          `left:${left}%;width:${size}px;height:${size}px;opacity:${0.35 + steady(index + 250) * 0.5};` +
          `animation-duration:${duration}s;animation-delay:${delay}s;--dd-drift:${drift}px`
        }></i>`;
      })}
    `;
  }

  private _renderNewYear(still: boolean) {
    return Array.from({ length: SPARKLES }, (_, index) => {
      const left = steady(index + 7) * 100;
      const top = steady(index + 77) * 78;
      const size = 5 + steady(index + 33) * 9;
      return html`<i class="sparkle c${index % 3}" style=${
        `left:${left}%;top:${top}%;width:${size}px;height:${size}px;` +
        (still ? 'animation:none;opacity:.5;transform:scale(.7)' : `animation-delay:${steady(index + 13) * 4}s`)
      }></i>`;
    });
  }

  static override styles = css`
    :host {
      display: block;
    }

    .layer {
      position: fixed;
      inset: 0;
      z-index: 6;
      overflow: hidden;
      pointer-events: none;
      contain: strict;
    }

    .lights {
      position: absolute;
      inset: var(--safe-area-inset-top, 0px) 0 auto 0;
      height: 26px;
    }

    .string {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 26px;
    }

    .string path {
      fill: none;
      stroke: #3f6b52;
      stroke-width: 1.4;
      opacity: 0.8;
    }

    .bulb {
      position: absolute;
      width: 9px;
      height: 12px;
      margin-left: -4px;
      border-radius: 50% 50% 50% 50% / 42% 42% 58% 58%;
      background: var(--dd-bulb);
      box-shadow: 0 0 10px 1px var(--dd-bulb);
      animation: dd-holiday-glow 2.6s ease-in-out infinite;
    }

    .c0 { --dd-bulb: #e5484d; }
    .c1 { --dd-bulb: #f5b83d; }
    .c2 { --dd-bulb: #2fa66a; }
    .c3 { --dd-bulb: #4a8ef0; }

    .flake {
      position: absolute;
      top: -12px;
      border-radius: 50%;
      /* Pale blue with a hair of shade, so snow also shows on a light theme. */
      background: #dbe8f8;
      box-shadow: 0 0 3px rgba(56, 92, 140, 0.7);
      animation: dd-holiday-fall linear infinite;
      will-change: transform;
    }

    .sparkle {
      position: absolute;
      background: var(--dd-bulb);
      clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
      animation: dd-holiday-sparkle 4s ease-in-out infinite;
    }

    .new_year .c0 { --dd-bulb: #f3b63f; }
    .new_year .c1 { --dd-bulb: #e9d9a6; }
    .new_year .c2 { --dd-bulb: #7fb4f5; }

    @keyframes dd-holiday-glow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    @keyframes dd-holiday-fall {
      from { transform: translate3d(0, 0, 0); }
      to { transform: translate3d(var(--dd-drift, 0), calc(100vh + 24px), 0); }
    }

    @keyframes dd-holiday-sparkle {
      0%, 100% { transform: scale(0); opacity: 0; }
      50% { transform: scale(1); opacity: 0.85; }
    }

    @media (prefers-reduced-motion: reduce) {
      .bulb {
        animation: none;
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-holiday': DwainsHoliday;
  }
}

let current: DwainsHoliday | undefined;

function addLayer(): DwainsHoliday {
  const element = document.createElement('dwains-dashboard-next-holiday') as DwainsHoliday;
  document.body.appendChild(element);
  return element;
}

/** Keep one holiday layer; it is only made once decorations are turned on. */
export function ensureHoliday(
  hass: HomeAssistant,
  settings: DwainsDashboardSettings | undefined,
  dashSegment: string
): void {
  if (!hass || !dashSegment) return;
  if (!current?.isConnected) {
    if (!settings?.holidays?.length) return;
    current = addLayer();
  }
  current.sync(settings, dashSegment);
}

/** Show a decoration for a moment, also while it is turned off. */
export function previewHoliday(holiday: HolidayKey, dashSegment: string): void {
  if (!current?.isConnected) {
    current = addLayer();
    current.sync({}, dashSegment);
  }
  window.dispatchEvent(new CustomEvent(HOLIDAY_PREVIEW_EVENT, { detail: { holiday } }));
}
