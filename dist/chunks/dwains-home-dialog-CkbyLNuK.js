import{_ as t,n as e,r as i,t as o}from"./state-Ch1yw9_s.js";import{f as a,ae as s,b7 as n}from"./dwains-holiday-DsGBIjUV.js";import{a as r,i as c,b as l,A as d}from"./lit-element-D6iXJla1.js";import{c as h}from"./domain-names-CdkNesSi.js";import{D as p,E as m,o as u,F as g}from"./dwains-layout-card-BmLJAaM8.js";import{a as f,b as _,c as v}from"./localize-Cb8Hkx7x.js";import{b as y,d as x,z as b}from"./master-action-confirmations-DyNWm54T.js";import{d as w,j as $,k,l as S,q as j}from"./dwains-bottom-nav-C8z-uKOX.js";import{S as z,f as I,s as D,a as F}from"./sheet-drag-controller-BawpeGVj.js";import{d as q}from"./dialog-sheet-styles-Dn0aDo3L.js";import{m as C}from"./load-later-dg3aNqdP.js";import"./security-MXVRrj2B.js";import"./directive-BcM-F-Rh.js";import"./card-guard-DdNpaQbz.js";import"./energy-prefs-DY5I1NyA.js";import"./child-lock-BuNfyZJ1.js";import"./if-defined-DdYI9Hka.js";import"./now-playing-nJ8Lioa7.js";import"./confirm-dialog-C4ZS82mD.js";const A=r`:host{--ha-dialog-width-md:560px;--mdc-dialog-max-width:560px;--mdc-dialog-min-width:min(94vw,560px);--dialog-accent:var(--primary-color);--tint:color-mix(in srgb,var(--primary-color) 12%,transparent);--soft:color-mix(in srgb,var(--primary-text-color) 5%,transparent)}*{box-sizing:border-box}.dialog-title-text small{display:block;line-height:1.35;overflow:hidden;text-overflow:ellipsis}.surface{display:flex;flex-direction:column;min-height:0;max-height:min(74dvh,740px);font-size:14px;color:var(--primary-text-color);background:var(--card-background-color)}.scroll{padding:8px 22px 16px;overflow:auto;overscroll-behavior:contain;min-height:0}p{line-height:1.45;color:var(--secondary-text-color);margin:0}p.hint{margin:2px 0 16px}p.error{color:var(--error-color);padding-bottom:8px}ha-icon{--mdc-icon-size:20px;flex:none}button,select{min-height:44px;min-width:0;padding:9px 16px;font:inherit;font-weight:550;color:inherit;background:var(--soft);border:0;border-radius:12px;cursor:pointer}button{display:inline-flex;align-items:center;justify-content:center;gap:7px;overflow-wrap:anywhere}button:disabled{opacity:.65;cursor:default}:is(button,input,select):focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.summary{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px}.summary strong{font-size:17px;line-height:1.3}.summary small{margin-inline-start:auto}small{font-size:13px;font-weight:400;color:var(--secondary-text-color)}.attention{color:var(--warning-color,#d98308)}.clear{color:var(--success-color,#299454)}.entities{display:grid}.row{text-align:start;border-radius:0;border-top:1px solid var(--divider-color);background:none;padding:10px 0;gap:12px;width:100%}.symbol{width:36px;height:36px;flex:none;display:grid;place-items:center;border-radius:12px;background:var(--tint);color:var(--primary-color)}.light{color:var(--state-light-active-color,#dfa124);background:color-mix(in srgb,currentColor 15%,transparent)}.name{flex:1;line-height:1.35}.name small{display:block;margin-top:1px}.value{max-width:32%}.arrow{color:var(--secondary-text-color);--mdc-icon-size:17px}footer{flex:none;padding:14px 22px 18px;border-top:1px solid var(--divider-color);background:var(--card-background-color)}.actions{display:flex;gap:10px;align-items:center;justify-content:flex-end}.actions button{min-width:88px}.primary{color:var(--text-primary-color,white);background:var(--primary-color);font-weight:650}.run{margin-top:12px;width:100%}.prompt{font-weight:650;margin-bottom:12px}.choice{display:grid;align-items:center;gap:10px;grid-template-columns:minmax(0,2fr) minmax(0,3fr)}.choice span{font-weight:550;overflow-wrap:anywhere}select{width:100%;padding-inline:10px;text-overflow:ellipsis;border:1px solid var(--divider-color)}option{color:var(--primary-text-color);background:var(--card-background-color)}.settings{display:grid;gap:12px;margin:14px 0}.periods{display:flex;margin-top:20px;background:var(--soft);padding:4px;border-radius:15px}.periods button{flex:1;background:none}.periods [aria-pressed=true]{background:var(--card-background-color);box-shadow:0 1px 5px #0002;font-weight:700}.periods [aria-pressed=true] ha-icon,.reset ha-icon{color:var(--primary-color)}fieldset{border:0;padding:0;margin:20px 0 0;min-width:0}legend{padding:0 0 8px;font-weight:650}.favorite{display:flex;align-items:center;gap:12px;padding:8px 0;min-height:46px;cursor:pointer;border-top:1px solid var(--divider-color);overflow-wrap:anywhere}input{margin:0;width:19px;height:19px;flex:none;accent-color:var(--primary-color)}.reset{margin-top:8px;background:none;padding-inline:0;font-size:13px}@media (hover:hover){.row:hover,.favorite:hover{background:var(--soft)}button:not(.row):enabled:hover{filter:brightness(.93)}}@media (max-width:600px){.surface{height:calc(100dvh - 144px);max-height:calc(100dvh - 144px)}.scroll{flex:1;padding-inline:16px}footer{padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px))}.row{gap:8px}.actions button{flex:1}.actions .primary{flex:1.6}select{font-size:16px}}@media (max-width:420px){.settings .choice{grid-template-columns:minmax(0,1fr);gap:5px}}@media (max-height:520px){.surface{height:auto;max-height:calc(100dvh - 142px)}footer{flex:0 1 auto;overflow:auto;max-height:50%;padding-block:6px}}`,R=864e5,N=new Set(["light","binary_sensor","switch","fan","cover","lock","input_boolean","media_player","vacuum"]),E=new Set(["door","garage_door","gate","opening","window"]),O=new Set(["motion","moving","occupancy","presence"]),T=new Set(["light","switch","input_boolean","fan","media_player"]);function M(t,e,i){if("binary_sensor"===t){if(O.has(e)&&"on"===i)return"motion"===e||"moving"===e?"motion":"presence";if(E.has(e)&&("on"===i||"off"===i))return"on"===i?"opened":"closed"}return"cover"!==t||"open"!==i&&"closed"!==i?("lock"!==t||"locked"!==i&&"unlocked"!==i)&&("media_player"!==t||"playing"!==i&&"paused"!==i)&&(!T.has(t)||"on"!==i&&"off"!==i)?void 0:i:"open"===i?"opened":"closed"}function U(t,e,i){if(!Array.isArray(e))return[];const o=t.entity_id,a=o.split(".")[0],s=t.attributes.device_class,n=[];let r,c,l=-1/0;for(const t of e){const e=1e3*Number(t?.lu??t?.lc),d=t?.s;if("string"!=typeof d||!Number.isFinite(e)||e>=i.end)continue;const h=r,p=c;if(r=d,c=t.a?.hvac_action,!(e<i.start)&&d&&"unknown"!==d&&"unavailable"!==d&&"unknown"!==h&&"unavailable"!==h){if("climate"===a){let t;if(p&&c&&c!==p)if("heating"===c||"cooling"===c)t=c;else if("heating"===p||"cooling"===p){const i=n[n.length-1];if(i?.action===p&&e-i.time<3e4){n.pop();continue}t="heating"===p?"heating_stopped":"cooling_stopped"}(t||h&&h!==d)&&n.push({id:o,time:e,state:d,action:t});continue}if(!(d===h||"cover"===a&&["closing","opening"].includes(d)||"lock"===a&&["locking","unlocking"].includes(d)||"media_player"===a&&"buffering"===d)){if("binary_sensor"===a&&O.has(s)){if("on"!==d||e-l<18e4)continue;l=e}n.push({id:o,time:e,state:d,action:M(a,s,d)})}}}return n}function P(t){const{device_class:e,unit_of_measurement:i}=t.attributes;return"temperature"===e?"°F"===i?1.8:1:"humidity"===e?5:"carbon_dioxide"===e?200:void 0}function W(t,e,i){const o=P(t);if(!o)return[];const a=[];let s,n=-1/0;for(const{time:r,value:c}of e){if(!Number.isFinite(r)||r>=i.end||!Number.isFinite(c))continue;if(r<i.start||void 0===s){s=c;continue}if(r-n<18e5||Math.abs(c-s)+1e-8<o)continue;const e="temperature"===t.attributes.device_class?1:0;a.push({id:t.entity_id,time:r,state:c.toFixed(e),from:s.toFixed(e)}),n=r,s=c}return a}async function Y(t,e,i,o=Date.now()){const a=function(t,e,i){const o="week"===t?-6:"yesterday"===t?-1:0;let a;if(i)try{a=new Intl.DateTimeFormat("en-US",{year:"numeric",month:"numeric",day:"numeric",timeZone:i})}catch{}function s(t){const e=a.formatToParts(t),i=t=>Number(e.find(e=>e.type===t)?.value);return Date.UTC(i("year"),i("month")-1,i("day"))}function n(t){if(!a){const i=new Date(e);return new Date(i.getFullYear(),i.getMonth(),i.getDate()+t).getTime()}const i=s(e)+t*R;let o=i-R,n=i+R;for(;o<n;){const t=Math.floor((o+n)/2);s(t)<i?o=t+1:n=t}return o}return{start:n(o),end:"yesterday"===t?n(0):e}}(i,o,w(t.locale?.time_zone,t.config?.time_zone)),s=[],n=[],r=[];for(const i of new Set(e)){const e=t.states[i];if(!e)continue;const o=i.split(".")[0];N.has(o)?s.push(e):"climate"===o?n.push(e):"sensor"===o&&P(e)&&("measurement"===e.attributes.state_class?r.push(e):s.push(e))}const c=new Date(a.end).toISOString(),l=[];async function d(e,i){if(!e.length)return;const o=await t.callWS({type:"history/history_during_period",start_time:new Date(a.start-1).toISOString(),end_time:c,entity_ids:e.map(t=>t.entity_id),minimal_response:!0,no_attributes:!i,significant_changes_only:!0,include_start_time_state:!0});for(const t of e){const e=o[t.entity_id],i=t.entity_id.startsWith("sensor.")?W(t,p(e),a):U(t,e,a);for(const t of i)l.push(t)}}const h=await Promise.allSettled([d(s,!1),d(n,!0),async function(){if(!r.length)return;const e=await t.callWS({type:"recorder/statistics_during_period",start_time:new Date(a.start-3e5).toISOString(),end_time:c,statistic_ids:r.map(t=>t.entity_id),period:"5minute",types:["mean"]});for(const t of r)l.push(...W(t,m(e[t.entity_id]),a))}()]);return{events:l.sort((t,e)=>e.time-t.time),incomplete:h.some(t=>"rejected"===t.status)}}const Z=["today","yesterday","week"];let B=class extends c{constructor(){super(...arguments),this._range="today",this._limit=20,this._request=0,this._formats=C((t,e,i)=>$({language:t,time_format:e,time_zone:"server"},i))}_t(t){return f(this.hass,t)}willUpdate(t){const e=t.get("hass");!t.has("hass")||e&&e.locale?.time_zone===this.hass.locale?.time_zone&&e.config?.time_zone===this.hass.config?.time_zone||this.refresh()}disconnectedCallback(){this._request++,super.disconnectedCallback()}async refresh(t=this._range){const e=++this._request;this._range=t,this._data=void 0,this._limit=20;const i=this.renderRoot.querySelector(".scroll");i&&(i.scrollTop=0);const o=await Y(this.hass,[...this.names.keys()],t);this.isConnected&&e===this._request&&(this._data=o)}render(){const t=this.hass,e=this._formats(_(t),t.locale?.time_format,w(t.locale?.time_zone,t.config?.time_zone)),i=this._data,o=new Map;let a=0;for(const s of i?.events||[]){if(!this.names.has(s.id)||!t.states[s.id])continue;if(++a>this._limit)break;const i=e.date.format(s.time);o.has(i)||o.set(i,[]),o.get(i).push(s)}return l`<div class="surface">
      <div class="periods" role="group" aria-label=${this._t("smart.history")}>
        ${Z.map(t=>l`<button type="button" aria-pressed=${String(this._range===t)}
          @click=${()=>{t!==this._range&&this.refresh(t)}}>
          ${this._t("today"===t?"agenda.today":"activity."+t)}
        </button>`)}
      </div>
      <div class="scroll" aria-busy=${String(!i)}>
        ${a?l`
          ${i?.incomplete?l`<p class="hint" role="status">${this._t("activity.partial")}</p>`:d}
          ${Array.from(o,([t,i])=>l`
            <h3>${t}</h3>
            <ol aria-label=${t}>${i.map(t=>this._row(t,e.time.format(t.time)))}</ol>
          `)}
          ${a>this._limit?l`<button class="more" type="button"
            @click=${this._more}>${this._t("activity.more")}</button>`:d}
        `:l`<div class="empty" role="status">
          <ha-icon icon=${i?.incomplete?"mdi:alert-circle-outline":"mdi:history"}></ha-icon>
          <p>${this._t(i?i.incomplete?"activity.failed":"smart.no_activity":"common.loading")}</p>
        </div>`}
      </div>
    </div>`}async _more(){const t=this._limit;this._limit+=20,await this.updateComplete,this.renderRoot.querySelectorAll(".row")[t]?.focus({preventScroll:!0})}_row(t,e){const{id:i,action:o,state:a,from:s}=t,n=this.hass.states[i],r=i.split(".")[0],c=n.attributes.device_class,d=t=>this.hass.formatEntityState({...n,state:t}),h=o?this._t("activity."+o):void 0!==s?d(s)+" → "+d(a):d(a),p="heating"===o?"mdi:fire":"cooling"===o?"mdi:snowflake":"unlocked"===o?"mdi:lock-open-variant":"motion"===o?"mdi:motion-sensor":"opened"===o&&"window"===c?"mdi:window-open":"opened"===o&&"door"===c?"mdi:door-open":"media_player"===r&&"tv"===c?"mdi:television":n.attributes.icon||y(r,c)||x(r),m=["off","closed","paused","cooling_stopped","heating_stopped"].includes(o||"")?"var(--secondary-text-color)":"heating"===o?"var(--deep-orange-color, #df652e)":b(r,c);return l`<li><button type="button" class="row" @click=${()=>this.details(i)}>
      <span class="symbol" style=${u({color:m})}><ha-icon icon=${p} aria-hidden="true"></ha-icon></span>
      <span class="name">${this.names.get(i)}<small>${h}</small></span>
      <time datetime=${new Date(t.time).toISOString()}>${e}</time>
    </button></li>`}};B.styles=[A,r`:host{display:block;min-height:0}.surface{height:min(64dvh,580px)}.periods{flex:none;margin:4px 20px 10px}.periods button{padding:7px 4px;font-size:13px;line-height:1.25}.periods [aria-pressed=true]{color:var(--primary-text-color)}.scroll{padding-top:0;flex:1;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}h3{font-size:13px;color:var(--secondary-text-color);margin:0;padding:10px 0 6px;position:sticky;top:0;background:var(--card-background-color);z-index:1}ol{list-style:none;margin:0 0 8px;padding:0}li{position:relative}li:not(:last-child)::after{content:'';position:absolute;inset-inline-start:18px;top:calc(50% + 21px);height:calc(100% - 42px);width:1px;background:var(--divider-color);pointer-events:none}.row{border:0;border-radius:12px;padding:10px 4px 10px 0;gap:13px}.row:focus-visible{outline-offset:-2px}.symbol{border-radius:50%;background:color-mix(in srgb,currentColor 13%,transparent)}.name{font-weight:600}.name small{margin-top:2px}time{color:var(--secondary-text-color);font-weight:450;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}.more{width:100%}.empty{display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;height:100%;min-height:136px;text-align:center}.empty ha-icon{color:var(--secondary-text-color);--mdc-icon-size:32px}@media (max-width:600px){.surface{height:calc(100dvh - 144px)}.periods{margin-inline:12px}}@media (max-height:520px){.periods{margin-block:0}.empty{height:auto;gap:6px;min-height:0}.empty ha-icon{display:none}}`],t([e({attribute:!1})],B.prototype,"hass",void 0),t([e({attribute:!1})],B.prototype,"names",void 0),t([e({attribute:!1})],B.prototype,"details",void 0),t([i()],B.prototype,"_range",void 0),t([i()],B.prototype,"_data",void 0),t([i()],B.prototype,"_limit",void 0),B=t([o("dwains-room-activity")],B);const G={history:"mdi:history",away:"mdi:exit-run",sleep:"mdi:weather-night",personal:"mdi:tune-variant"};let H=class extends c{constructor(){super(...arguments),this._period="day",this._saveFailed=!1,this._animated=!1,this._sheet=new z(this,{getPanel:()=>I(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()})}_t(t,e){return f(this.hass,t,e)}showDialog(t){this._release?.(),this._params=t,this._animated=!1,this._saveFailed=!1,this._confirmId=void 0,"history"!==t.key&&(this._draft=t.profile(),this._period=t.period()||"day"),this._release=t.bind(()=>{t.active()?this.requestUpdate():this.closeDialog()},()=>this.closeDialog()),t.active()||this.closeDialog()}closeDialog(){this._params&&(this._params=void 0,this._release?.(),this._release=void 0,a(this,"dialog-closed",{dialog:this.localName}))}connectedCallback(){super.connectedCallback(),this._sheet.attach()}disconnectedCallback(){this._sheet.detach(),this._release?.(),this._release=void 0,super.disconnectedCallback()}updated(){!this._animated&&this._params&&D()&&requestAnimationFrame(()=>{this._params&&!this._animated&&(this._animated=F(I(this.renderRoot.querySelector("ha-dialog"))))})}render(){const t=this._params;if(!t||!this.hass||!t.active())return d;const e=this._t("smart."+t.key),i="history"===t.key?t.room():void 0;return l`
      <ha-dialog open width="medium" .heading=${e} .type=${""} flexContent hideActions
        @closed=${this.closeDialog} @cancel=${this.closeDialog}>
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button slot="navigationIcon" .label=${this._t("common.close")} .path=${s}
            @click=${this.closeDialog}></ha-icon-button>
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon"><ha-icon icon=${G[t.key]}></ha-icon></span>
            <span class="dialog-title-text">${e}${i?l`<small>${i.name}</small>`:d}</span>
          </span>
          ${i?l`<ha-icon-button slot="actionItems" .label=${this._t("common.refresh")} .path=${n}
            @click=${()=>this.renderRoot.querySelector("dwains-room-activity")?.refresh()}>
          </ha-icon-button>`:d}
        </ha-dialog-header>
        ${"history"===t.key?l`<dwains-room-activity .hass=${this.hass} .names=${i.names}
          .details=${t.details}></dwains-room-activity>`:"personal"===t.key?this._settings(t):this._check(t,t.key)}
      </ha-dialog>`}_select(t,e,i,o){return l`<label class="choice">
      <span>${t}</span>
      <select @change=${t=>o(t.target.value)}>
        ${i.map(({id:t,name:i})=>l`<option value=${t} .selected=${g(t===(e||""))}>${i}</option>`)}
      </select>
    </label>`}_warning(){return this._saveFailed?l`<p class="error" role="alert">${this._t("smart.save_failed")}</p>`:d}_settings(t){const e=this._draft,{signals:i,favorites:o,sections:a}=t.choices(),s=this._period,n=e[s],r=this._t("smart.default"),c="default"!==e.mode;return l`
      <div class="surface">
        <div class="scroll">
          <p class="hint">${this._t("smart.personal_hint")}</p>
          <div class="settings">
            ${this._select(this._t("smart.navigation"),e.navigation,[{id:"auto",name:this._t("smart.auto")},{id:"ios",name:"iOS"},{id:"android",name:"Android"}],t=>this._draft={...e,navigation:t})}
            ${this._select(this._t("smart.profile"),e.mode,["default","day","night","auto"].map(t=>({id:t,name:this._t("smart."+t)})),t=>{"day"!==t&&"night"!==t||(this._period=t),this._draft={...e,mode:t}})}
            ${"auto"===e.mode?this._select(this._t("smart.night_signal"),e.nightEntity,[{id:"",name:"22:00 - 07:00"},...i],t=>this._draft={...e,nightEntity:t}):d}
          </div>
          ${c?l`
            ${"auto"===e.mode?l`<div class="periods" role="group" aria-label=${this._t("smart.profile")}>
              ${["day","night"].map(t=>l`<button aria-pressed=${String(t===s)}
                @click=${()=>this._period=t}>
                <ha-icon icon=${"day"===t?"mdi:weather-sunny":"mdi:weather-night"}></ha-icon>
                ${this._t("smart."+t)}
              </button>`)}
            </div>`:d}
            <div class="settings">
              ${this._select(this._t("smart.first"),n.first,[{id:"",name:r},...a.map(t=>({id:t,name:this._t("home_section."+t+".label")}))],t=>this._draft=k(e,s,{first:a.find(e=>e===t)}))}
            </div>
            ${o.length?l`<fieldset>
              <legend>${this._t("smart.pin")}</legend>
              ${h(o,t=>t,t=>l`<label class="favorite">
                <input type="checkbox" .checked=${g(n.favorites.includes(t))} @change=${i=>{const o=n.favorites.filter(e=>e!==t);i.target.checked&&o.push(t),this._draft=k(e,s,{favorites:o})}}>
                <span>${this.hass.states[t]?.attributes.friendly_name||t}</span>
              </label>`)}
            </fieldset>`:d}
          `:d}
          <button class="reset" @click=${()=>{this._draft=S(e),this._period="day"}}>
            <ha-icon icon="mdi:restore"></ha-icon>${this._t("settings.reset_layout")}
          </button>
        </div>
        <footer>
          ${this._warning()}
          <div class="actions">
            <button @click=${this.closeDialog}>${this._t("common.cancel")}</button>
            <button class="primary" @click=${()=>{this._saveFailed=!t.save(e),this._saveFailed||this.closeDialog()}}>${this._t("common.save")}</button>
          </div>
        </footer>
      </div>`}_check(t,e){const i=t.entities(),o=i.filter(({state:t})=>j(t)),a=t.scenes(),s=a.find(i=>i.entityId===t.profile()[e]),n=o.length?v(this.hass,"home.attention",o.length):this._t(i.length?"smart.clear":"devices.empty");return l`
      <div class="surface">
        <div class="scroll">
          <div class="summary" role="status">
            <ha-icon class=${o.length?"attention":i.length?"clear":""}
              icon=${o.length?"mdi:clipboard-list-outline":i.length?"mdi:check-circle":"mdi:information-outline"}></ha-icon>
            <strong>${n}</strong><small>${v(this.hass,"common.entity",i.length)}</small>
          </div>
          <p class="hint">${this._t("smart.check_hint")}</p>
          <div class="entities">
            ${h(o,t=>t.state.entity_id,({state:e,area:i})=>{const o=e.entity_id,a=o.split(".")[0],s=e.attributes.icon||y(a,e.attributes.device_class)||x(a);return l`<button class="row" @click=${()=>t.details(o)}>
                <span class="symbol ${"light"===a&&"on"===e.state?"light":""}"><ha-icon icon=${s}></ha-icon></span>
                <span class="name">${e.attributes.friendly_name||o}<small>${i.name}</small></span>
                <span class="value">${this.hass.formatEntityState(e)}</span>
                <ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>
              </button>`})}
          </div>
        </div>
        <footer>
          ${this._warning()}
          ${this._routineActions(t,e,a,s)}
        </footer>
      </div>`}_routineActions(t,e,i,o){if(!i.length)return l`<p>${this._t("smart.pick_hint")}</p>`;const a=o&&this._confirmId===o.entityId&&!o.unavailable,s="script"===o?.domain&&"on"===this.hass.states[o.entityId]?.state,n=o&&this._t("scene"===o.domain?"scenes.activate_named":"scenes.run_named",{name:o.name});if(a)return l`
      <div class="prompt" role="alert">${this._t("settings.confirmation_required")}</div>
      <div class="actions">
        <button class="cancel" @click=${()=>{this._confirmId=void 0,this.updateComplete.then(()=>this.renderRoot.querySelector(".run")?.focus())}}>${this._t("common.cancel")}</button>
        <button class="primary" ?disabled=${s||"pending"===o.feedback} @click=${e=>{e.detail>1||this._confirmId!==o.entityId||(this._confirmId=void 0,t.run(o.entityId))}}>${n}</button>
      </div>`;const r=o?.unavailable?"common.unavailable":"pending"===o?.feedback?"common.loading":"success"===o?.feedback?"scene"===o.domain?"scenes.activated":"scenes.started":s?"scenes.running":void 0;return l`
      ${this._select(this._t("home_section.scenes.label"),o?.entityId,[{id:"",name:this._t("setup.none")},...i.map(t=>({id:t.entityId,name:t.name}))],i=>{this._confirmId=void 0,this._saveFailed=!t.save({[e]:i})})}
      ${o?l`<button class="primary run" aria-label=${r?this._t(r):n} ?disabled=${!!r} @click=${()=>{this._confirmId=o.entityId,this.updateComplete.then(()=>this.renderRoot.querySelector(".cancel")?.focus())}}>
        <ha-icon icon=${"success"===o.feedback?"mdi:check":"mdi:play"}></ha-icon>
        <span role="status">${r?this._t(r):n}</span>
      </button>`:d}`}};H.styles=[q,A],t([i()],H.prototype,"_params",void 0),t([i()],H.prototype,"_draft",void 0),t([i()],H.prototype,"_period",void 0),t([i()],H.prototype,"_confirmId",void 0),t([i()],H.prototype,"_saveFailed",void 0),H=t([o("dwains-dashboard-next-home-dialog")],H);export{H as DwainsHomeDialog};
