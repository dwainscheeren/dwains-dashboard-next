import{_ as t,n as e,r as i,t as a}from"./state-Ch1yw9_s.js";import{f as s,a4 as o}from"./dwains-holiday-BreLyMo8.js";import{i as r,A as n,b as d,a as l}from"./lit-element-D6iXJla1.js";import{b as c,g as h,a as p}from"./dwains-bottom-nav-BeRAynot.js";import{c as u}from"./dialog-history-RMFevPyc.js";import{a as m,b as g}from"./localize-BQrUnnjc.js";import{S as x,f as y,s as f,a as _}from"./sheet-drag-controller-BawpeGVj.js";import{d as b}from"./dialog-sheet-styles-Dn0aDo3L.js";import"./security-MXVRrj2B.js";const w={daily:1,hourly:2,twice_daily:4};function v(t,e){const i=Number(t?.attributes?.supported_features);return Number.isFinite(i)&&0!==(i&w[e])}function $(t){if(null==t||""===t)return;const e=Number(t);return Number.isFinite(e)?e:void 0}function k(t){const e=t.datetime;return e.getTime()%864e5==0?new Date(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate()):new Date(e.getFullYear(),e.getMonth(),e.getDate())}async function D(t,e,i,a){const s=await t.connection.subscribeMessage(t=>a(function(t){if(!Array.isArray(t))return[];const e=[];for(const i of t){const t=i,a=new Date(String(t?.datetime??"")),s=$(t?.temperature);if(!t||Number.isNaN(a.getTime())||void 0===s)continue;const o=$(t.templow),r=$(t.precipitation),n=$(t.precipitation_probability);e.push({datetime:a,condition:"string"==typeof t.condition?t.condition:"",temperature:s,...void 0!==o?{low:o}:{},...void 0!==r?{precipitation:r}:{},...void 0!==n?{probability:Math.max(0,Math.min(100,Math.round(n)))}:{}})}return e.sort((t,e)=>t.datetime.getTime()-e.datetime.getTime())}(t?.forecast)),{type:"weather/subscribe_forecast",entity_id:e,forecast_type:i});return()=>{s()}}let N=class extends r{constructor(){super(...arguments),this._stops=[],this._run=0,this._sheetAnimated=!1,this._sheetDrag=new x(this,{getPanel:()=>y(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()}),this._openDetails=()=>{const t=this._params?.entityId;t&&u(this.localName,()=>this.closeDialog(),()=>{s(document.querySelector("home-assistant")||this,"hass-more-info",{entityId:t})})}}_t(t,e){return m(this.hass,t,e)}showDialog(t){this._params=t,this._hourly=void 0,this._daily=void 0,this._sheetAnimated=!1,this._subscribe()}closeDialog(){this._stop(),this._params=void 0,this._sheetAnimated=!1,s(this,"dialog-closed",{dialog:this.localName})}connectedCallback(){super.connectedCallback(),this._sheetDrag.attach()}disconnectedCallback(){super.disconnectedCallback(),this._sheetDrag.detach(),this._stop()}_stop(){this._run+=1,this._stops.forEach(t=>t()),this._stops=[]}async _subscribe(){this._stop();const t=this._run,e=this._params?.entityId,i=e?this.hass?.states[e]:void 0;if(!e||!i)return;const a=v(i,"daily")?"daily":"twice_daily";await Promise.all([["hourly","hourly"],["daily",a]].map(async([a,s])=>{const o=e=>{t===this._run&&("hourly"===a?this._hourly=e:this._daily=e)};if(v(i,s))try{const i=await D(this.hass,e,s,o);t===this._run?this._stops.push(i):i()}catch{o([])}else o([])}))}updated(t){super.updated(t),!this._sheetAnimated&&this._params&&f()&&requestAnimationFrame(()=>{_(y(this.renderRoot.querySelector("ha-dialog")))&&(this._sheetAnimated=!0)})}_time(t){return c(t,{language:g(this.hass),time_format:this.hass?.locale?.time_format,time_zone:this.hass?.locale?.time_zone},this.hass?.config?.time_zone).time}_degrees(t){return`${Math.round(t)}°`}_condition(t){return this.hass.formatEntityState?.(t)||t.state}_conditionLabel(t){const e=this._params?this.hass.states[this._params.entityId]:void 0;return e&&t&&this.hass.formatEntityState?.({...e,state:t})||t}_facts(t){const e=t.attributes||{},i=[],a=(t,a,s,o)=>{const r=e[s];null!=r&&""!==r&&Number.isFinite(Number(r))&&i.push({icon:t,label:this._t(a),value:p(Math.round(Number(r)),o)})};a("mdi:thermometer","weather.feels_like","apparent_temperature",e.temperature_unit||"°"),a("mdi:water-percent","weather.humidity","humidity","%"),a("mdi:weather-windy","weather.wind","wind_speed",e.wind_speed_unit||""),a("mdi:gauge","weather.pressure","pressure",e.pressure_unit||"");const s=Number(e.uv_index);void 0!==e.uv_index&&Number.isFinite(s)&&i.push({icon:"mdi:sun-wireless-outline",label:this._t("weather.uv_index"),value:String(Math.round(s))});const o=this.hass.states["sun.sun"],r=new Date(o?.attributes?.next_rising),n=new Date(o?.attributes?.next_setting);if(!Number.isNaN(r.getTime())&&!Number.isNaN(n.getTime())){const t=n<r;i.push({icon:t?"mdi:weather-sunset-down":"mdi:weather-sunset-up",label:this._t(t?"weather.sunset":"weather.sunrise"),value:this._time(t?n:r)})}return i}render(){const t=this._params?this.hass?.states[this._params.entityId]:void 0;if(!this._params||!t)return n;const e=this._t("weather.title"),i=new Date,a=this._hourly?function(t,e,i){const a=e.getTime()-36e5;return t.filter(t=>t.datetime.getTime()>a).slice(0,i)}(this._hourly,i,24):void 0,s=this._daily?function(t,e,i){const a=new Date(e.getFullYear(),e.getMonth(),e.getDate()).getTime();return t.filter(t=>k(t).getTime()>=a).slice(0,i)}(this._daily,i,8):void 0,r=t.attributes?.temperature;return d`
      <ha-dialog
        open
        width="medium"
        @closed=${this.closeDialog}
        @cancel=${()=>this.closeDialog()}
        .heading=${e}
        .type=${""}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button
            slot="navigationIcon"
            .label=${this._t("common.close")}
            .path=${o}
            @click=${()=>this.closeDialog()}
          ></ha-icon-button>
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon" aria-hidden="true"><ha-icon icon="mdi:weather-partly-cloudy"></ha-icon></span>
            <span class="dialog-title-text">${e}</span>
          </span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${this._openDetails}>
            <span>${this._t("action.more_info")}</span>
            <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </button>
        </ha-dialog-header>

        <div class="content">
          <section class="now">
            <ha-icon class="now-icon" icon=${h(t.state)}></ha-icon>
            <div class="now-temperature">
              ${Number.isFinite(Number(r))&&null!=r?this._degrees(Number(r)):""}
            </div>
            <div class="now-copy">
              <strong>${this._condition(t)}</strong>
              <span>${t.attributes?.friendly_name||""}</span>
            </div>
          </section>
          <dl class="facts">
            ${this._facts(t).map(t=>d`
              <div class="fact">
                <ha-icon icon=${t.icon} aria-hidden="true"></ha-icon>
                <dt>${t.label}</dt>
                <dd>${t.value}</dd>
              </div>
            `)}
          </dl>
          ${this._renderHours(a,i)}
          ${this._renderDays(s,i)}
          ${0===a?.length&&0===s?.length?d`<p class="empty">${this._t("weather.no_forecast")}</p>`:n}
        </div>
      </ha-dialog>
    `}_renderHours(t,e){return t?t.length?d`
      <section>
        <h3>${this._t("weather.next_hours")}</h3>
        <div class="hours" tabindex="0" role="list" aria-label=${this._t("weather.next_hours")}>
          ${t.map((t,i)=>d`
            <div class="hour" role="listitem">
              <span class="hour-time">${0===i&&t.datetime<=e?this._t("weather.now"):this._time(t.datetime)}</span>
              <ha-icon icon=${h(t.condition)} title=${this._conditionLabel(t.condition)}></ha-icon>
              <strong>${this._degrees(t.temperature)}</strong>
              <span class="rain">${t.probability?`${t.probability}%`:""}</span>
            </div>
          `)}
        </div>
      </section>
    `:n:d`<div class="skeleton hours-skeleton" aria-hidden="true"></div>`}_renderDays(t,e){if(!t)return d`<div class="skeleton days-skeleton" aria-hidden="true"></div>`;const i=function(t){if(!t.length)return;let e=1/0,i=-1/0;for(const a of t)e=Math.min(e,a.low??a.temperature),i=Math.max(i,a.temperature);return{min:e,max:i}}(t);if(!t.length||!i)return n;const a=new Intl.DateTimeFormat(g(this.hass),{weekday:"short"});return d`
      <section>
        <h3>${this._t("weather.next_days")}</h3>
        <div class="days" role="list">
          ${t.map((t,s)=>{const o=function(t,e){const i=e.max-e.min;if(i<=0)return{start:0,width:100};const a=t.low??t.temperature,s=(Math.min(a,t.temperature)-e.min)/i*100,o=Math.abs(t.temperature-a)/i*100,r=Math.max(o,4);return{start:Math.min(s,100-r),width:r}}(t,i),r=k(t),n=0===s&&r.toDateString()===e.toDateString();return d`
              <div class="day" role="listitem">
                <span class="day-name">${n?this._t("agenda.today"):a.format(r)}</span>
                <ha-icon icon=${h(t.condition)} title=${this._conditionLabel(t.condition)}></ha-icon>
                <span class="rain">${t.probability?`${t.probability}%`:""}</span>
                <span class="low">${void 0!==t.low?this._degrees(t.low):""}</span>
                <span class="bar" aria-hidden="true">
                  <span style=${`inset-inline-start:${o.start}%;width:${o.width}%;background-size:${(1e4/o.width).toFixed(0)}% 100%;background-position:${o.width>=100?0:o.start/(100-o.width)*100}% 0`}></span>
                </span>
                <strong>${this._degrees(t.temperature)}</strong>
              </div>
            `})}
        </div>
      </section>
    `}};N.styles=[b,l`:host{--dialog-accent:#2d7eea;--ha-dialog-width-md:640px}.now{display:flex;align-items:center;gap:14px;padding:2px 4px 14px}.now-icon{--mdc-icon-size:52px;color:var(--primary-color)}.now-temperature{color:var(--primary-text-color);font-size:54px;font-weight:300;line-height:1;letter-spacing:-0.02em;font-variant-numeric:tabular-nums}.now-copy{display:flex;flex-direction:column;gap:2px;min-width:0}.now-copy strong{font-size:17px;font-weight:600}.now-copy span{overflow:hidden;color:var(--secondary-text-color);font-size:14px;text-overflow:ellipsis;white-space:nowrap}.facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin:0 0 18px}.fact{display:grid;grid-template-columns:26px 1fr;align-items:center;padding:10px 12px;border-radius:12px;background:var(--card-background-color)}.fact ha-icon{--mdc-icon-size:19px;grid-row:span 2;color:var(--secondary-text-color)}.fact dt{color:var(--secondary-text-color);font-size:12px}.fact dd{margin:0;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}h3{margin:0 0 8px;padding:0 4px;color:var(--secondary-text-color);font-size:14px;font-weight:600}section + section{margin-top:18px}.hours{display:flex;overflow-x:auto;padding:12px 6px;border-radius:14px;background:var(--card-background-color);scrollbar-width:thin}.hours:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.hour{display:flex;flex:0 0 60px;flex-direction:column;align-items:center;gap:6px;font-variant-numeric:tabular-nums}.hour ha-icon,.day ha-icon{--mdc-icon-size:23px;color:var(--primary-text-color);opacity:0.8}.hour strong{font-size:16px;font-weight:600}.hour-time{color:var(--secondary-text-color);font-size:12px;white-space:nowrap}.rain{min-height:15px;color:#2878d8;font-size:12px;font-weight:600}.days{padding:4px 14px;border-radius:14px;background:var(--card-background-color)}.day{display:grid;grid-template-columns:minmax(62px,auto) 26px 42px 36px 1fr 36px;align-items:center;gap:8px;min-height:46px;font-size:15px;font-variant-numeric:tabular-nums}.day + .day{border-top:1px solid var(--divider-color)}.day-name{font-weight:500;text-transform:capitalize}.day .low{color:var(--secondary-text-color);text-align:end}.day strong{font-weight:600;text-align:end}.bar{position:relative;height:6px;border-radius:999px;background:color-mix(in srgb,var(--primary-text-color) 9%,transparent)}.bar span{position:absolute;top:0;bottom:0;border-radius:999px;background-image:linear-gradient(90deg,#4f9df0,#59bfa6 38%,#efb53c 72%,#e9763d);background-repeat:no-repeat}.skeleton{margin-bottom:18px;border-radius:14px;background:var(--card-background-color);opacity:0.6}.hours-skeleton{height:122px}.days-skeleton{height:300px}.empty{margin:0;padding:18px 4px;color:var(--secondary-text-color)}@media (max-width:420px){.day{grid-template-columns:minmax(54px,auto) 24px 38px 32px 1fr 32px;gap:6px}}`],t([e({attribute:!1})],N.prototype,"hass",void 0),t([i()],N.prototype,"_params",void 0),t([i()],N.prototype,"_hourly",void 0),t([i()],N.prototype,"_daily",void 0),N=t([a("dwains-dashboard-next-weather-dialog")],N);export{N as DwainsWeatherDialog};
