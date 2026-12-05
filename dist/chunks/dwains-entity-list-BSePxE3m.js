import{_ as i,n as t,r as e,t as o}from"./state-Ch1yw9_s.js";import{a as r,i as a,A as s,b as n}from"./lit-element-D6iXJla1.js";import{a as c}from"./domain-names-Cdnd_Ju6.js";import{g as l}from"./security-MXVRrj2B.js";import{a as p,b as d,c as h}from"./localize-Bqua9slF.js";const m=r`:host{display:block}.row{display:flex;align-items:center;justify-content:space-between;gap:12px 16px;padding:14px 0;border-bottom:1px solid var(--divider-color)}.row.last{border-bottom:0}.wrap-row{flex-wrap:wrap}.row-copy{display:flex;flex-direction:column;gap:3px;min-width:min(100%,240px);flex:1 1 240px}.row-copy strong,.field-label{font-size:14px;font-weight:500;color:var(--primary-text-color)}.row-copy small,.hint{font-size:13px;line-height:1.4;color:var(--secondary-text-color)}.hint{margin:0 0 10px}ha-switch{flex:0 0 auto}.choices{display:flex;flex-wrap:wrap;gap:6px}.choice{min-width:52px;min-height:36px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);font:inherit;font-size:13px;font-weight:500;cursor:pointer;touch-action:manipulation}.choice ha-icon{--mdc-icon-size:17px}.choice:hover:not(:disabled){border-color:color-mix(in srgb,var(--primary-color) 50%,var(--divider-color))}.choice.selected{border-color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 14%,transparent);color:var(--primary-color)}.choice:focus-visible,.action:focus-visible,.icon-action:focus-visible,.option:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.text-input,.select-input{width:100%;box-sizing:border-box;min-height:44px;padding:10px 14px;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;font-size:14px;outline:none;transition:border-color 0.2s ease}.text-input:focus,.select-input:focus{border-color:var(--primary-color)}.text-input::placeholder{color:var(--secondary-text-color);opacity:0.8}.action{min-height:40px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:0 0 auto;border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);font:inherit;font-size:13px;font-weight:500;cursor:pointer;touch-action:manipulation}.action ha-icon{--mdc-icon-size:18px;color:var(--primary-color)}.action:hover:not(:disabled){border-color:color-mix(in srgb,var(--primary-color) 50%,var(--divider-color))}.action:disabled{opacity:0.5;cursor:default}.icon-action{width:40px;height:40px;padding:0;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border:0;border-radius:999px;background:transparent;color:var(--secondary-text-color);cursor:pointer}.icon-action:hover{background:color-mix(in srgb,var(--primary-text-color) 7%,transparent)}.icon-action ha-icon{--mdc-icon-size:20px}.list{display:flex;flex-direction:column;gap:8px}.item{display:flex;align-items:center;gap:12px;min-height:56px;padding:6px 6px 6px 14px;border:1px solid var(--divider-color);border-radius:12px;background:var(--card-background-color)}.item-icon{display:inline-flex;color:var(--secondary-text-color);flex:0 0 auto}.item-copy{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}.item-name{overflow:hidden;color:var(--primary-text-color);font-size:14px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}.item-meta{overflow:hidden;color:var(--secondary-text-color);font-size:12px;text-overflow:ellipsis;white-space:nowrap}.item.is-missing .item-name{color:var(--error-color,#db4437)}.empty{padding:14px;border:1px dashed var(--divider-color);border-radius:12px;color:var(--secondary-text-color);font-size:13px;line-height:1.4}.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.stack{display:flex;flex-direction:column;gap:14px;padding:14px 0}@media (pointer:coarse){.choice,.action{min-height:44px}.icon-action{width:44px;height:44px}}`;let x=class extends a{constructor(){super(...arguments),this.value=[],this.entityFilter=()=>!0,this.single=!1,this.diagnostics=!1,this.pickerOnly=!1,this.addLabel="",this.emptyText="",this._open=!1,this._query="",this._domain="",this._togglePicker=()=>{this._open=!this._open,this._query="",this._domain=""},this._handleSearch=i=>{i.stopPropagation(),this._query=i.target.value}}_t(i,t){return p(this.hass,i,t)}_name(i){return this.hass?.states?.[i]?.attributes?.friendly_name||l(this.hass)[i]?.name||i}_areaName(i){const t=l(this.hass)[i],e=t?.device_id?this.hass?.devices?.[t.device_id]:void 0,o=t?.area_id||e?.area_id;return o&&this.hass?.areas?.[o]?.name||""}_change(i){this.value=i,this.dispatchEvent(new CustomEvent("dd-entities-changed",{detail:{value:i},bubbles:!0,composed:!0}))}_toggle(i){if(this.single)return this._open=!1,void this._change([i]);this._change(this.value.includes(i)?this.value.filter(t=>t!==i):[...this.value,i])}_remove(i){this._change(this.value.filter(t=>t!==i))}_candidates(){const i=this.hass?.states||{},t=[l(this.hass),Object.keys(i).length,this.entityFilter,this.priority,this.diagnostics,d(this.hass)];return this._sorted&&!this._sorted.key.some((i,e)=>i!==t[e])||(this._sorted={key:t,ids:this._sortedCandidates().map(i=>i.entity_id)}),this._sorted.ids.map(t=>i[t]).filter(i=>Boolean(i))}_sortedCandidates(){const i=l(this.hass),t=d(this.hass);return Object.values(this.hass?.states||{}).filter(t=>{const e=i[t.entity_id];return!e?.hidden_by&&!e?.hidden&&(!(!this.diagnostics&&e?.entity_category)&&this.entityFilter(t))}).sort((i,e)=>Number(Boolean(this.priority?.(e)))-Number(Boolean(this.priority?.(i)))||this._name(i.entity_id).localeCompare(this._name(e.entity_id),t))}render(){return this.pickerOnly?this._renderPicker():n`
      ${this.value.length?n`<div class="list" role="list">${this.value.map(i=>this._renderItem(i))}</div>`:this.emptyText?n`<div class="empty">${this.emptyText}</div>`:s}
      <div class="actions">
        <button class="action" type="button" aria-expanded=${this._open?"true":"false"} @click=${this._togglePicker}>
          <ha-icon icon=${this._open?"mdi:check":"mdi:plus"}></ha-icon>
          <span>${this._open?this._t("common.done"):this.addLabel||this._t("settings.add_entity")}</span>
        </button>
      </div>
      ${this._open?this._renderPicker():s}
    `}_renderItem(i){const t=this.hass?.states?.[i],e=this._name(i);return n`
      <div class="item ${t?"":"is-missing"}" role="listitem">
        <span class="item-icon">
          ${t?n`<ha-state-icon .hass=${this.hass} .stateObj=${t}></ha-state-icon>`:n`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`}
        </span>
        <span class="item-copy">
          <span class="item-name">${e}</span>
          <span class="item-meta">${[this._areaName(i),i].filter(Boolean).join(" · ")}</span>
        </span>
        <button
          class="icon-action"
          type="button"
          title=${this._t("common.remove")}
          aria-label=${this._t("action.entity_action",{action:this._t("common.remove"),name:e})}
          @click=${()=>this._remove(i)}
        >
          <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>
      </div>
    `}_renderPicker(){const i=this._candidates(),t=new Map;i.forEach(i=>{const e=i.entity_id.split(".")[0];t.set(e,(t.get(e)||0)+1)});const e=d(this.hass),o=this._query.trim().toLocaleLowerCase(e),r=i.filter(i=>!(this._domain&&!i.entity_id.startsWith(`${this._domain}.`))&&(!o||[this._name(i.entity_id),this._areaName(i.entity_id),i.entity_id].some(i=>i.toLocaleLowerCase(e).includes(o)))),a=o?r.slice(0,240):r.slice(0,60),l=new Set(this.value);return n`
      <div class="picker">
        <input
          class="text-input"
          type="search"
          placeholder=${this._t("settings.search")}
          aria-label=${this._t("settings.search")}
          .value=${this._query}
          @input=${this._handleSearch}
          @change=${this._handleSearch}
        />
        ${t.size>1?n`
          <div class="choices filters" role="group" aria-label=${this._t("picker.filter")}>
            <button type="button" class="choice ${this._domain?"":"selected"}" aria-pressed=${this._domain?"false":"true"}
              @click=${()=>{this._domain=""}}>${this._t("picker.all")}</button>
            ${[...t.entries()].sort((i,t)=>t[1]-i[1]).slice(0,8).map(([i,t])=>n`
              <button type="button" class="choice ${this._domain===i?"selected":""}"
                aria-pressed=${this._domain===i?"true":"false"}
                @click=${()=>{this._domain=this._domain===i?"":i}}
              >${c(this.hass,i)} <span class="count">${t}</span></button>
            `)}
          </div>
        `:s}
        <div class="options" role="listbox" aria-multiselectable=${this.single?"false":"true"}>
          ${a.map(i=>{const t=i.entity_id,e=l.has(t);return n`
              <button type="button" class="option ${e?"selected":""}" role="option"
                aria-selected=${e?"true":"false"} @click=${()=>this._toggle(t)}>
                <span class="item-icon"><ha-state-icon .hass=${this.hass} .stateObj=${i}></ha-state-icon></span>
                <span class="item-copy">
                  <span class="item-name">${this._name(t)}</span>
                  <span class="item-meta">${[this._areaName(t),t].filter(Boolean).join(" · ")}</span>
                </span>
                <ha-icon class="tick" icon=${e?"mdi:checkbox-marked-circle":"mdi:checkbox-blank-circle-outline"}></ha-icon>
              </button>
            `})}
          ${r.length?s:n`<div class="picker-hint">${this._t("settings.no_entities_found")}</div>`}
          ${r.length>a.length?n`<div class="picker-hint">${h(this.hass,"picker.more",r.length-a.length)}</div>`:s}
        </div>
      </div>
    `}};x.styles=[m,r`.picker{display:flex;flex-direction:column;gap:10px;margin-top:10px;padding:12px;border:1px solid var(--divider-color);border-radius:14px;background:var(--secondary-background-color,rgba(0,0,0,0.03))}.filters .choice{min-height:32px;background:var(--card-background-color)}.filters .choice.selected{background:color-mix(in srgb,var(--primary-color) 14%,var(--card-background-color))}.count{opacity:0.6}.options{display:flex;flex-direction:column;gap:2px;max-height:360px;overflow-y:auto;overscroll-behavior:contain;border-radius:10px;background:var(--card-background-color)}.option{display:flex;align-items:center;gap:12px;min-height:52px;padding:4px 14px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}.option:hover{background:color-mix(in srgb,var(--primary-text-color) 5%,transparent)}.option:focus-visible{outline-offset:-2px}.tick{--mdc-icon-size:22px;color:var(--secondary-text-color);opacity:0.6}.option.selected .tick{color:var(--primary-color);opacity:1}.picker-hint{padding:14px;color:var(--secondary-text-color);font-size:13px}`],i([t({attribute:!1})],x.prototype,"hass",void 0),i([t({attribute:!1})],x.prototype,"value",void 0),i([t({attribute:!1})],x.prototype,"entityFilter",void 0),i([t({attribute:!1})],x.prototype,"priority",void 0),i([t({type:Boolean})],x.prototype,"single",void 0),i([t({type:Boolean})],x.prototype,"diagnostics",void 0),i([t({type:Boolean,attribute:"picker-only"})],x.prototype,"pickerOnly",void 0),i([t({attribute:!1})],x.prototype,"addLabel",void 0),i([t({attribute:!1})],x.prototype,"emptyText",void 0),i([e()],x.prototype,"_open",void 0),i([e()],x.prototype,"_query",void 0),i([e()],x.prototype,"_domain",void 0),x=i([o("dwains-dashboard-next-entity-list")],x);export{m as s};
