import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import memoizeOne from 'memoize-one';
import type { HomeAssistant } from '../types/home-assistant';
import { ddLocale, ddLocalize } from '../utils/localize';
import { getDeviceClassIcon, getDomainColor, getDomainIcon } from '../utils/icons';
import { clockFormatters, resolveClockTimeZone } from '../utils/clock';
import { fetchRoomActivity, type Activity, type ActivityRange } from '../utils/room-activity';
import { homeDialogStyles } from './styles/home-dialog-styles';

const ranges = ['today', 'yesterday', 'week'] as const;
const PAGE = 20;

@customElement('dwains-room-activity')
export class DwainsRoomActivity extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) names!: Map<string, string>;
  @property({ attribute: false }) details!: (id: string) => void;

  @state() private _range: ActivityRange = 'today';
  @state() private _data?: Awaited<ReturnType<typeof fetchRoomActivity>>;
  @state() private _limit = PAGE;
  private _request = 0;
  private _formats = memoizeOne((language: string, time_format?: string, zone?: string) =>
    clockFormatters({ language, time_format, time_zone: 'server' }, zone));

  private _t(key: string) { return ddLocalize(this.hass, key); }

  protected override willUpdate(changed: PropertyValues) {
    const old = changed.get('hass') as HomeAssistant | undefined;
    if (changed.has('hass') && (!old || old.locale?.time_zone !== this.hass.locale?.time_zone ||
        old.config?.time_zone !== this.hass.config?.time_zone)) void this.refresh();
  }

  override disconnectedCallback() {
    this._request++;
    super.disconnectedCallback();
  }

  async refresh(range = this._range) {
    const request = ++this._request;
    this._range = range;
    this._data = undefined;
    this._limit = PAGE;
    const scroller = this.renderRoot.querySelector('.scroll');
    if (scroller) scroller.scrollTop = 0;
    const data = await fetchRoomActivity(this.hass, [...this.names.keys()], range);
    if (this.isConnected && request === this._request) this._data = data;
  }

  protected override render() {
    const hass = this.hass;
    const formats = this._formats(ddLocale(hass), hass.locale?.time_format,
      resolveClockTimeZone(hass.locale?.time_zone, hass.config?.time_zone));
    const data = this._data;
    const days = new Map<string, Activity[]>();
    let count = 0;
    for (const event of data?.events || []) {
      if (!this.names.has(event.id) || !hass.states[event.id]) continue;
      if (++count > this._limit) break;
      const day = formats.date.format(event.time);
      if (!days.has(day)) days.set(day, []);
      days.get(day)!.push(event);
    }
    return html`<div class="surface">
      <div class="periods" role="group" aria-label=${this._t('smart.history')}>
        ${ranges.map(range => html`<button type="button" aria-pressed=${String(this._range === range)}
          @click=${() => { if (range !== this._range) void this.refresh(range); }}>
          ${this._t(range === 'today' ? 'agenda.today' : 'activity.' + range)}
        </button>`)}
      </div>
      <div class="scroll" aria-busy=${String(!data)}>
        ${!count ? html`<div class="empty" role="status">
          <ha-icon icon=${data?.incomplete ? 'mdi:alert-circle-outline' : 'mdi:history'}></ha-icon>
          <p>${this._t(!data ? 'common.loading' : data.incomplete ? 'activity.failed' : 'smart.no_activity')}</p>
        </div>` : html`
          ${data?.incomplete ? html`<p class="hint" role="status">${this._t('activity.partial')}</p>` : nothing}
          ${Array.from(days, ([day, items]) => html`
            <h3>${day}</h3>
            <ol aria-label=${day}>${items.map(e => this._row(e, formats.time.format(e.time)))}</ol>
          `)}
          ${count > this._limit ? html`<button class="more" type="button"
            @click=${this._more}>${this._t('activity.more')}</button>` : nothing}
        `}
      </div>
    </div>`;
  }

  private async _more() {
    const index = this._limit;
    this._limit += PAGE;
    await this.updateComplete;
    this.renderRoot.querySelectorAll<HTMLButtonElement>('.row')[index]?.focus({ preventScroll: true });
  }

  private _row(event: Activity, time: string) {
    const { id, action, state, from } = event;
    const entity = this.hass.states[id]!;
    const domain = id.split('.')[0]!;
    const device = entity.attributes.device_class;
    const format = (value: string) => this.hass.formatEntityState({ ...entity, state: value });
    const text = action ? this._t('activity.' + action) : from !== undefined
      ? format(from) + ' → ' + format(state) : format(state);
    const icon = action === 'heating' ? 'mdi:fire' : action === 'cooling' ? 'mdi:snowflake'
      : action === 'unlocked' ? 'mdi:lock-open-variant' : action === 'motion' ? 'mdi:motion-sensor'
      : action === 'opened' && device === 'window' ? 'mdi:window-open'
      : action === 'opened' && device === 'door' ? 'mdi:door-open'
      : domain === 'media_player' && device === 'tv' ? 'mdi:television'
      : entity.attributes.icon || getDeviceClassIcon(domain, device) || getDomainIcon(domain);
    const muted = ['off', 'closed', 'paused', 'cooling_stopped', 'heating_stopped'].includes(action || '');
    const color = muted ? 'var(--secondary-text-color)' : action === 'heating'
      ? 'var(--deep-orange-color, #df652e)' : getDomainColor(domain, device);
    return html`<li><button type="button" class="row" @click=${() => this.details(id)}>
      <span class="symbol" style=${styleMap({ color })}><ha-icon icon=${icon} aria-hidden="true"></ha-icon></span>
      <span class="name">${this.names.get(id)}<small>${text}</small></span>
      <time datetime=${new Date(event.time).toISOString()}>${time}</time>
    </button></li>`;
  }

  static override styles = [homeDialogStyles, css`
    :host { display:block; min-height:0; }
    .surface { height:min(64dvh,580px); }
    .periods { flex:none; margin:4px 20px 10px; }
    .periods button { padding:7px 4px; font-size:13px; line-height:1.25; }
    .periods [aria-pressed=true] { color:var(--primary-text-color); }
    .scroll { padding-top:0; flex:1; padding-bottom:calc(16px + env(safe-area-inset-bottom,0px)); }
    h3 {
      font-size:13px; color:var(--secondary-text-color); margin:0; padding:10px 0 6px;
      position:sticky; top:0; background:var(--card-background-color); z-index:1;
    }
    ol { list-style:none; margin:0 0 8px; padding:0; }
    li { position:relative; }
    li:not(:last-child)::after {
      content:''; position:absolute; inset-inline-start:18px; top:calc(50% + 21px); height:calc(100% - 42px);
      width:1px; background:var(--divider-color); pointer-events:none;
    }
    .row { border:0; border-radius:12px; padding:10px 4px 10px 0; gap:13px; }
    .row:focus-visible { outline-offset:-2px; }
    .symbol { border-radius:50%; background:color-mix(in srgb,currentColor 13%,transparent); }
    .name { font-weight:600; }
    .name small { margin-top:2px; }
    time { color:var(--secondary-text-color); font-weight:450; font-size:13px; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .more { width:100%; }
    .empty { display:flex; flex-direction:column; gap:14px; align-items:center; justify-content:center;
      height:100%; min-height:136px; text-align:center; }
    .empty ha-icon { color:var(--secondary-text-color); --mdc-icon-size:32px; }
    @media (max-width:600px) {
      .surface { height:calc(100dvh - 144px); }
      .periods { margin-inline:12px; }
    }
    @media (max-height:520px) {
      .periods { margin-block:0; }
      .empty { height:auto; gap:6px; min-height:0; }
      .empty ha-icon { display:none; }
    }
  `];
}
