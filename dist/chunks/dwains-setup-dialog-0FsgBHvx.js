import{_ as t,n as e,r as s,t as i}from"./state-Ch1yw9_s.js";import{i as a,A as o,b as r,a as n}from"./lit-element-D6iXJla1.js";import{a3 as l,n as p}from"./master-action-confirmations-BXLAf-8d.js";import{C as c,au as d,f as h,A as _}from"./dwains-holiday-iaGhbsPf.js";import{g as m}from"./security-MXVRrj2B.js";import{a as g,b as u}from"./localize-Bqua9slF.js";import{a1 as b}from"./now-playing-DNgpbd4E.js";import{s as v}from"./dwains-entity-list-BSePxE3m.js";import{d as x}from"./dialog-sheet-styles-Dn0aDo3L.js";import"./load-later-CLWlGLgb.js";import"./domain-names-Cdnd_Ju6.js";import"./directive-BcM-F-Rh.js";const f=["welcome","rooms","home","favorites","look","device"],y=new Set(["light","switch","cover","climate","media_player","lock","fan","scene","script","vacuum","input_boolean","person","sensor","binary_sensor","alarm_control_panel","camera","weather","sun"]);let $=class extends a{constructor(){super(...arguments),this._step=0,this._wallTablet=!1,this._keepAwake=!1,this._screensaver=!1,this._saving=!1,this._failed=!1,this._finished=!1,this._finish=async()=>{const t=this._params;if(t&&!this._saving){this._saving=!0,this._failed=!1;try{await t.onFinish(this._choices),this._wallTablet&&c(t.dashSegment,{enabled:!0,keepAwake:this._keepAwake,screensaverMinutes:this._screensaver?5:0}),this._finished=!0,this.closeDialog()}catch{this._failed=!0}finally{this._saving=!1}}},this._favoriteFilter=t=>y.has(t.entity_id.split(".")[0]),this._isControllable=t=>l(t.entity_id)}_t(t,e){return g(this.hass,t,e)}showDialog(t){this._params=t,this._choices=structuredClone(t.initial),this._step=0,this._saving=!1,this._failed=!1,this._finished=!1,this._wallTablet=!1,this._keepAwake=d(),this._screensaver=!0}closeDialog(){const t=this._params;this._params=void 0,t&&!this._finished&&t.onSkip(),h(this,"dialog-closed",{dialog:this.localName})}updated(t){super.updated(t),t.has("_step")&&void 0!==t.get("_step")&&this._params&&(this.renderRoot.querySelector(".content")?.scrollTo?.({top:0}),this.renderRoot.querySelector(".step-title")?.focus({preventScroll:!0}))}_set(t){this._choices={...this._choices,...t}}_go(t){this._step=Math.max(0,Math.min(f.length-1,this._step+t))}_name(t){return t.attributes?.friendly_name||t.entity_id}_visibleStates(t){const e=m(this.hass),s=u(this.hass);return _(this.hass.states,t).filter(t=>!e[t.entity_id]?.hidden_by).sort((t,e)=>this._name(t).localeCompare(this._name(e),s))}render(){if(!this._params)return o;const t=f[this._step],e=this._step===f.length-1;return r`
      <ha-dialog
        open
        width="medium"
        scrimClickAction=""
        @closed=${this.closeDialog}
        .heading=${this._t("setup.title")}
        .type=${""}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon" aria-hidden="true"><ha-icon icon="mdi:home-heart"></ha-icon></span>
            <span class="dialog-title-text">${this._t("setup.title")}</span>
          </span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${()=>this.closeDialog()}>
            <span>${this._t("setup.skip")}</span>
          </button>
        </ha-dialog-header>
        <div class="content">
          <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax=${f.length} aria-valuenow=${this._step+1}
            aria-label=${this._t("setup.step",{step:this._step+1,total:f.length})}>
            ${f.map((t,e)=>r`<i class=${e<=this._step?"done":""}></i>`)}
          </div>
          <h2 class="step-title" tabindex="-1">${this._t(`setup.${t}_title`)}</h2>
          <p class="step-text">${this._t(`setup.${t}_text`)}</p>
          <div class="step">${this._renderStep(t)}</div>
          ${this._failed?r`<p class="failed" role="alert">${this._t("setup.save_failed")}</p>`:o}
          <div class="footer">
            ${this._step>0?r`<button class="action" type="button" ?disabled=${this._saving} @click=${()=>this._go(-1)}>${this._t("common.back")}</button>`:o}
            <button
              class="action primary"
              type="button"
              ?disabled=${this._saving}
              @click=${e?this._finish:()=>this._go(1)}
            >${this._t(this._saving?"common.loading":e?"setup.finish":0===this._step?"setup.start":"common.next")}</button>
          </div>
        </div>
      </ha-dialog>
    `}_renderStep(t){switch(t){case"rooms":return this._renderRooms();case"home":return this._renderHome();case"favorites":return r`
        <dwains-dashboard-next-entity-list
          .hass=${this.hass}
          .value=${this._choices.favorites}
          .entityFilter=${this._favoriteFilter}
          .priority=${this._isControllable}
          .addLabel=${this._t("setup.add_favorite")}
          .emptyText=${this._t("setup.favorites_empty")}
          @dd-entities-changed=${t=>this._set({favorites:t.detail.value})}
        ></dwains-dashboard-next-entity-list>
      `;case"look":return this._renderLook();case"device":return this._renderDevice();default:return this._renderWelcome()}}_renderWelcome(){const t=this._params.areas.length;return r`
      <ul class="points">
        ${[["mdi:floor-plan",this._t("setup.point_rooms",{count:t})],["mdi:star-outline",this._t("setup.point_favorites")],["mdi:palette-outline",this._t("setup.point_look")],["mdi:cog-outline",this._t("setup.point_later")]].map(([t,e])=>r`<li><ha-icon icon=${t}></ha-icon><span>${e}</span></li>`)}
      </ul>
    `}_renderRooms(){const t=new Set(this._choices.hiddenAreas),e=this._params.areas;return e.length?r`
      <div class="list">
        ${e.map(e=>{const s=!t.has(e.area_id);return r`
            <label class="item room">
              <span class="item-icon"><ha-icon icon=${p(e)}></ha-icon></span>
              <span class="item-copy"><span class="item-name">${e.name}</span></span>
              <ha-switch
                .checked=${s}
                aria-label=${e.name}
                @change=${s=>{s.stopPropagation();const i=new Set(t);s.target.checked?i.delete(e.area_id):i.add(e.area_id),this._set({hiddenAreas:[...i]})}}
              ></ha-switch>
            </label>
          `})}
      </div>
    `:r`<div class="empty">${this._t("setup.no_rooms")}</div>`}_renderSelect(t,e,s,i,a){return r`
      <label class="field">
        <span class="field-label">${t}</span>
        <select class="select-input" @change=${t=>{t.stopPropagation(),a(t.target.value)}}>
          <option value="" ?selected=${!s}>${i}</option>
          ${e.map(t=>r`<option value=${t.entity_id} ?selected=${t.entity_id===s}>${this._name(t)}</option>`)}
        </select>
      </label>
    `}_renderHome(){const t=this._visibleStates("weather"),e=this._visibleStates("alarm_control_panel"),s=this._visibleStates("calendar"),i=new Set(this._choices.calendars);return r`
      <div class="stack">
        ${this._renderSelect(this._t("setup.weather"),t,this._choices.weather,this._t("setup.automatic"),t=>this._set({weather:t||void 0}))}
        ${this._renderSelect(this._t("setup.alarm"),e,this._choices.alarm,this._t("setup.none"),t=>this._set({alarm:t||void 0}))}
        <div class="field">
          <span class="field-label">${this._t("setup.calendars")}</span>
          ${s.length?r`
            <div class="choices">
              ${s.map(t=>r`
                <button type="button" class="choice ${i.has(t.entity_id)?"selected":""}"
                  aria-pressed=${i.has(t.entity_id)?"true":"false"}
                  @click=${()=>this._set({calendars:i.has(t.entity_id)?this._choices.calendars.filter(e=>e!==t.entity_id):[...this._choices.calendars,t.entity_id]})}
                >${this._name(t)}</button>
              `)}
            </div>
          `:r`<span class="hint">${this._t("setup.no_calendars")}</span>`}
        </div>
      </div>
    `}_renderLook(){const t=this._choices.tileStyle||"tinted";return r`
      <div class="stack">
        <div class="styles" role="radiogroup" aria-label=${this._t("settings.tile_style")}>
          ${b.map(e=>r`
            <button type="button" class="style ${t===e?"selected":""}" role="radio"
              aria-checked=${t===e?"true":"false"} @click=${()=>this._set({tileStyle:e})}>
              <span class="sample sample-${e}" aria-hidden="true">
                <span class="tile on"><i></i><b></b></span><span class="tile"><i></i><b></b></span>
              </span>
              <strong>${this._t(`settings.tile_style_${e}`)}</strong>
            </button>
          `)}
        </div>
        ${this._renderToggle(this._t("setup.tap_toggles"),this._t("setup.tap_toggles_text"),this._choices.tapToggles,t=>this._set({tapToggles:t}))}
        ${this._renderToggle(this._t("settings.sensor_graphs"),this._t("settings.sensor_graphs_description"),this._choices.sensorGraphs,t=>this._set({sensorGraphs:t}))}
      </div>
    `}_renderDevice(){return r`
      ${this._renderToggle(this._t("kiosk.enable"),this._t("kiosk.enable_description"),this._wallTablet,t=>{this._wallTablet=t})}
      ${this._wallTablet?r`
        ${this._renderToggle(this._t("kiosk.screensaver"),this._t("setup.screensaver_text"),this._screensaver,t=>{this._screensaver=t})}
        ${d()?this._renderToggle(this._t("kiosk.keep_awake"),this._t("kiosk.keep_awake_description"),this._keepAwake,t=>{this._keepAwake=t}):o}
      `:o}
    `}_renderToggle(t,e,s,i){return r`
      <div class="row">
        <span class="row-copy"><strong>${t}</strong><small>${e}</small></span>
        <ha-switch .checked=${s} aria-label=${t} @change=${t=>{t.stopPropagation(),i(Boolean(t.target.checked))}}></ha-switch>
      </div>
    `}};$.styles=[x,v,n`:host{--dialog-accent:var(--primary-color);--ha-dialog-width-md:620px}.progress{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin-bottom:20px}.progress i{height:4px;border-radius:999px;background:color-mix(in srgb,var(--primary-text-color) 12%,transparent);transition:background-color 0.25s ease}.progress i.done{background:var(--primary-color)}.step-title{margin:0 0 6px;font-size:24px;font-weight:600;line-height:1.2;outline:none;text-wrap:balance}.step-text{max-width:60ch;margin:0 0 18px;color:var(--secondary-text-color);font-size:15px;line-height:1.5}.points{display:flex;flex-direction:column;gap:14px;margin:0;padding:0;list-style:none}.points li{display:flex;align-items:center;gap:14px;font-size:15px;line-height:1.4}.points ha-icon{--mdc-icon-size:24px;color:var(--primary-color);flex:0 0 auto}.room{cursor:pointer;padding-inline-end:14px}.field{display:flex;flex-direction:column;gap:8px}.stack{padding:0}.styles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.style{min-width:0;padding:12px;display:flex;flex-direction:column;gap:10px;border:1px solid var(--divider-color);border-radius:14px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;font-size:14px;text-align:start;cursor:pointer}.style strong{font-weight:500}.style.selected{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color)}.style:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.sample{--sample:#e1a129;display:grid;grid-template-columns:1fr 1fr;gap:6px}.tile{height:62px;padding:8px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;border-radius:9px;background:var(--primary-background-color);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--primary-text-color) 8%,transparent)}.tile i{width:16px;height:16px;border-radius:5px;background:color-mix(in srgb,var(--primary-text-color) 22%,transparent)}.tile b{width:70%;height:6px;border-radius:999px;background:color-mix(in srgb,var(--primary-text-color) 18%,transparent)}.tile.on i{background:var(--sample)}.sample-tinted .tile.on{background:color-mix(in srgb,var(--sample) 20%,var(--card-background-color));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sample) 34%,transparent)}.sample-bold .tile.on{background:var(--sample);box-shadow:none}.sample-bold .tile.on i{background:rgba(255,255,255,0.85)}.sample-bold .tile.on b{background:rgba(0,0,0,0.5)}.failed{color:var(--error-color,#db4437);font-size:14px}.footer{position:sticky;bottom:-22px;display:flex;justify-content:flex-end;gap:10px;margin:22px -18px -22px;padding:14px 18px 18px;background:var(--primary-background-color);border-top:1px solid var(--divider-color)}.action.primary{min-width:120px;border-color:var(--primary-color);background:var(--primary-color);color:var(--text-primary-color,#fff);font-weight:600}.action.primary:hover:not(:disabled){border-color:var(--primary-color);filter:brightness(1.06)}.footer .action{min-height:44px}@media (max-width:600px){.styles{grid-template-columns:1fr}.style{flex-direction:row;align-items:center}.sample{flex:0 0 150px}.footer{bottom:calc(-84px - env(safe-area-inset-bottom,0px));margin:22px -12px calc(-84px - env(safe-area-inset-bottom,0px));padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))}}`],t([e({attribute:!1})],$.prototype,"hass",void 0),t([s()],$.prototype,"_params",void 0),t([s()],$.prototype,"_step",void 0),t([s()],$.prototype,"_choices",void 0),t([s()],$.prototype,"_wallTablet",void 0),t([s()],$.prototype,"_keepAwake",void 0),t([s()],$.prototype,"_screensaver",void 0),t([s()],$.prototype,"_saving",void 0),t([s()],$.prototype,"_failed",void 0),$=t([i("dwains-dashboard-next-setup-dialog")],$);export{$ as DwainsSetupDialog};
