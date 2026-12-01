import{_ as t,n as e,r as i,t as s}from"./state-Ch1yw9_s.js";import{a4 as a,$ as o,an as n,ao as r,r as d,B as c,ap as l,aq as h,R as p,y as g,Y as _,Z as m,_ as u,C as v,ar as f,as as y,at as b,H as x,au as $,av as w,z as k,aw as S,ax as C,ay as E,ak as D,az as P,aA as I,aB as H,aC as A,aD as T,aE as O,aF as z,aG as L,aH as F,aI as j,aJ as N,aK as M,aL as V,ae as B,aM as G,af as R,aN as W,aO as K,aP as U,aQ as q,aR as Z,aS as X,aT as Y,aU as Q,aV as J,aW as tt,ah as et,aX as it,f as st}from"./dwains-holiday-Z8uMZ2s6.js";import{a as at,i as ot,A as nt,b as rt}from"./lit-element-D6iXJla1.js";import{m as dt}from"./memoize-one.esm-BAtLgO95.js";import{a9 as ct,K as lt,s as ht,aa as pt,ab as gt,n as _t,ac as mt,a as ut,c as vt,X as ft,ad as yt,ae as bt,af as xt,Q as $t,ag as wt,w as kt,h as St,ah as Ct,ai as Et,N as Dt,t as Pt,_ as It,z as Ht,f as At,Y as Tt,aj as Ot,ak as zt}from"./master-action-confirmations-FLtAOYiM.js";import{b as Lt,p as Ft,d as jt,s as Nt}from"./confirm-dialog-bbnOmYR_.js";import{a as Mt,d as Vt,c as Bt,b as Gt}from"./localize-CQPK1qM2.js";import{E as Rt,N as Wt,O as Kt,P as Ut,Q as qt,n as Zt,R as Xt,S as Yt,y as Qt,T as Jt,U as te,H as ee,V as ie,W as se,l as ae,m as oe,X as ne,w as re,Y as de,C as ce,Z as le,_ as he,$ as pe,a0 as ge,a1 as _e,a2 as me,a3 as ue,a4 as ve,a5 as fe}from"./now-playing-Cn0mX09A.js";import{g as ye,w as be,b as xe,s as $e,l as we}from"./security-MXVRrj2B.js";import{s as ke}from"./dwains-entity-list-DbSMXCZt.js";import"./directive-BcM-F-Rh.js";const Se=[["alarm_control_panel",["alarm-control-panel","alarm card","alarm_control_panel","alarm"]],["media_player",["media-player","media player","mediaplayer"]],["binary_sensor",["binary_sensor","binary sensor","motion sensor","window sensor","door sensor","motion/window/door"]],["cover",["mushroom-cover","slider-button-cover","replace_slider_button_cover","cover card","cover"]],["climate",["mushroom-climate","climate card","climate"]],["switch",["slider-button-switch","replace_slider_button_switch","switch card","switch"]],["light",["mushroom-light","slider-button-light","replace_slider_button_light","light card","light"]],["fan",["mushroom-fan","slider-button-fan","replace_slider_button_fan","fan card","fan"]],["lock",["mushroom-lock","lock card","lock"]],["person",["mushroom-person","person card","person"]],["update",["mushroom-update","update card","update"]],["vacuum",["mushroom-vacuum","vacuum card","vacuum"]],["sensor",["sensor card","sensor"]]],Ce=new Set(["replace_with_input_entity","replace_with_input_entity_id","replace_with_input_name","replace_with_input_domain","replace_with_input_device_class","replace_with_input_area"]);let Ee=class extends ot{constructor(){super(...arguments),this._open=!1,this._domain="",this._gallery=[],this._galleryLoading=!1,this._galleryError="",this._search="",this._inputs={},this._loadingBlueprint=!1,this._error="",this._applyAssignment=()=>{if(!this._selected||!this._parsed||!this._canApply())return;const t=this._domain,e={id:this._slug(`${this._selected.name}-${t}`),name:this._selected.name,source:this._selected.url||void 0,version:this._parsed.meta.version,blueprint:this._parsed.raw,inputs:this._stripSyntheticInputs(this._inputs),custom_cards:this._parsed.meta.custom_cards||this._selected.custom_cards||[],enabled:this._assignment(t)?.enabled??!0},i=ct(this._config.blueprint_replacements,t,e);this._params?.onSave({...this._config,blueprint_replacements:i}),this.closeDialog()}}_t(t,e){return Mt(this.hass,t,e)}get _editDomain(){return this._params?.initialDomain||void 0}showDialog(t){this._params=t,this._config=t.config,this._domain=t.initialDomain||"",this._search="",this._selected=void 0,this._parsed=void 0,this._inputs={},this._error="",t.initialDomain&&this._selectCurrentAssignment(t.initialDomain),this._open=!0,this._loadGallery()}closeDialog(){this._open=!1,this._params=void 0,this.remove()}render(){if(!this._open||!this._config)return nt;const t=this._editDomain?this._t("replacement.edit_title",{domain:lt(this.hass,this._editDomain)}):this._t("replacement.assign");return rt`
      <ha-dialog open @closed=${this.closeDialog} .heading=${t} hideActions>
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            .path=${a}
            .label=${this._t("common.close")}
            @click=${this.closeDialog}
          ></ha-icon-button>
          <span slot="title">${t}</span>
        </ha-dialog-header>

        <div class="content">
          ${this._renderBuilder()}
        </div>
      </ha-dialog>
    `}_renderBuilder(){const t=this._conflict();return rt`
      <section class="builder">
        <p class="hint intro">${this._t("replacement.views_description")}</p>
        <div class="builder-controls">
          <label class="control-block">
            <span>${this._t("replacement.domain")}</span>
            ${this._renderDomainControl()}
          </label>
          <label class="control-block">
            <span>${this._t("replacement.search")}</span>
            <input
              class="search"
              type="search"
              .value=${this._search}
              @input=${t=>this._search=t.target.value}
            />
          </label>
        </div>
        ${this._error?rt`<div class="error" role="alert">${this._error}</div>`:nt}
        ${t?rt`<div class="error" role="alert">${t}</div>`:nt}
        ${this._galleryLoading?rt`<div class="loading">${this._t("common.loading")}</div>`:nt}
        ${this._galleryError?rt`<div class="error">${this._galleryError}</div>`:nt}

        <div class="gallery">
          ${ht(this._filteredGallery(),t=>t.url,t=>rt`
              <button
                type="button"
                class="blueprint-choice ${this._selected?.url===t.url?"selected":""}"
                aria-pressed=${this._selected?.url===t.url?"true":"false"}
                @click=${()=>this._selectBlueprint(t)}
              >
                <span class="choice-name">${t.name}</span>
                ${t.description?rt`<span class="choice-desc">${t.description}</span>`:nt}
                <span class="choice-tags">
                  ${t.version?rt`<span>v${t.version}</span>`:nt}
                  ${(t.custom_cards||[]).slice(0,3).map(t=>rt`<span>${t}</span>`)}
                </span>
              </button>
            `)}
        </div>

        ${this._selected?this._renderSelectedBlueprint():nt}
      </section>
    `}_renderDomainControl(){return rt`
      <select
        .value=${this._domain}
        ?disabled=${!!this._editDomain}
        @change=${t=>this._setDomain(t.target.value)}
      >
        ${this._domainOptions().map(t=>rt`<option value=${t.value} ?selected=${t.value===this._domain}>${t.label}</option>`)}
      </select>
    `}_renderSelectedBlueprint(){const t=this._editableInputKeys();return rt`
      <div class="selected-blueprint">
        <div class="selected-header">
          <div>
            <div class="selected-name">${this._selected.name}</div>
            ${this._parsed?.meta.version?rt`<div class="selected-version">v${this._parsed.meta.version}</div>`:nt}
          </div>
          <ha-button
            appearance="accent"
            ?disabled=${this._loadingBlueprint||!this._canApply()}
            @click=${this._applyAssignment}
          >
            <ha-icon icon="mdi:check"></ha-icon>
            ${this._t("common.apply")}
          </ha-button>
        </div>

        ${this._loadingBlueprint?rt`<div class="loading">${this._t("replacement.loading_blueprint")}</div>`:nt}
        <div class="hint">
          ${this._domain?this._t("replacement.applies_to",{domain:lt(this.hass,this._domain)}):this._t("replacement.choose_domain")}
        </div>
        ${t.length?rt`
              <div class="input-grid">
                ${t.map(t=>this._renderInputField(t))}
              </div>
            `:rt`<div class="hint">${this._t("replacement.entity_hint")}</div>`}
      </div>
    `}_renderInputField(t){const e=this._parsed?.meta.input?.[t],i=Vt(this.hass),s=e?Lt(e,"description",i):void 0;return rt`
      <label class="input-field">
        <span>${e&&Lt(e,"name",i)||t}</span>
        ${s?rt`<small>${s}</small>`:nt}
        <input
          type=${"number"===e?.type?"number":"text"}
          .value=${this._inputs[t]??""}
          @input=${e=>this._inputs={...this._inputs,[t]:e.target.value}}
        />
      </label>
    `}async _loadGallery(){if(!this._gallery.length&&!this._galleryLoading){this._galleryLoading=!0,this._galleryError="";try{const t=await fetch("https://raw.githubusercontent.com/dwainscheeren/dwains-dashboard-blueprints/main/blueprints.json",{redirect:"follow"});if(!t.ok)throw new Error(`HTTP ${t.status}`);const e=await t.json(),i=Array.isArray(e)?e:e?.blueprints||[];this._gallery=i.filter(t=>t?.url&&t?.name&&"replace-card"===t?.type&&!function(t){const e=`${t?.name||""} ${t?.description||""} ${t?.url||""}`.toLowerCase();return e.includes("popup")}(t)).map(t=>({name:String(t.name),description:t.description?String(t.description):void 0,type:t.type?String(t.type):void 0,version:null!=t.version?String(t.version):void 0,url:String(t.url),custom_cards:Array.isArray(t.custom_cards)?t.custom_cards.map(String):void 0}))}catch(t){this._galleryError=String(t?.message||t)}finally{this._galleryLoading=!1}}}_selectCurrentAssignment(t){const e=this._assignment(t);if(e)try{const t=Ft(e.blueprint);this._selected={name:e.name,url:e.source||"",version:e.version,custom_cards:e.custom_cards},this._parsed=t,this._inputs={...jt(t.meta),...e.inputs||{}}}catch(t){this._error=this._t("replacement.load_failed",{name:e.name,error:String(t?.message||t)})}}_setDomain(t){this._domain=t,this._error="";const e=this._selected?De(this._selected,this._parsed):"";t&&e&&e!==t&&(this._selected=void 0,this._parsed=void 0,this._inputs={})}async _selectBlueprint(t){this._selected=t,this._parsed=void 0,this._inputs={},this._error="",this._loadingBlueprint=!0;try{const e=await fetch(t.url,{redirect:"follow"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const i=await e.text();if(this._selected!==t)return;const s=Ft(i),a=De(t,s);if(a&&this._domain&&a!==this._domain)return this._error=this._t("replacement.domain_mismatch",{name:t.name,other:lt(this.hass,a),domain:lt(this.hass,this._domain)}),void(this._selected=void 0);a&&!this._domain&&(this._domain=a);const o=this._editDomain?this._assignment(this._editDomain):void 0;this._parsed=s,this._inputs={...jt(s.meta),...o?.source&&o.source===t.url?o.inputs:{}}}catch(e){this._error=this._t("replacement.load_failed",{name:t.name,error:String(e?.message||e)})}finally{this._selected!==t&&this._selected||(this._loadingBlueprint=!1)}}_assignment(t){return pt(this._config?.blueprint_replacements).find(e=>e.domain===t)?.assignment}_conflict(){return this._domain&&this._domain!==this._editDomain&&this._assignment(this._domain)?this._t("replacement.already_assigned",{domain:lt(this.hass,this._domain)}):""}_domainOptions(){const t=new Set;this._gallery.forEach(e=>{const i=De(e);i&&t.add(i)}),pt(this._config?.blueprint_replacements).forEach(e=>t.add(e.domain)),this._domain&&t.add(this._domain);const e=Array.from(t).map(t=>({value:t,label:lt(this.hass,t)})).sort((t,e)=>t.label.localeCompare(e.label));return[{value:"",label:this._t("replacement.all_domains")},...e]}_canApply(){return!(!this._parsed||!this._selected||!this._domain||this._conflict())}_filteredGallery(){const t=this._search.trim().toLowerCase();return this._gallery.filter(t=>{if(!this._domain)return!0;const e=De(t);return!e||e===this._domain}).filter(e=>{if(!t)return!0;return`${e.name} ${e.description||""} ${(e.custom_cards||[]).join(" ")}`.toLowerCase().includes(t)}).sort((t,e)=>t.name.localeCompare(e.name))}_editableInputKeys(){return Object.keys(this._parsed?.meta.input||{}).filter(t=>!Ce.has(t))}_stripSyntheticInputs(t){const e={};return Object.entries(t).forEach(([t,i])=>{Ce.has(t)||""===i||(e[t]=i)}),e}_slug(t){return t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80)}};function De(t,e){const i=[t.name,t.description,t.url,...t.custom_cards||[],e?.meta.name,e?.meta.description,...e?.meta.custom_cards||[],Pe(e?.card)].filter(Boolean).join(" ").toLowerCase();return Se.find(([,t])=>t.some(t=>i.includes(t)))?.[0]||""}function Pe(t){if(!t)return"";if("string"==typeof t?.type)return t.type;try{return JSON.stringify(t)}catch{return""}}Ee.styles=at`:host{--mdc-dialog-min-width:min(880px,92vw);--mdc-dialog-max-width:min(960px,96vw)}ha-dialog{--dialog-content-padding:0}.content{padding:0 18px 20px;color:var(--primary-text-color)}.selected-blueprint{border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.selected-name{font-weight:600}.choice-desc,.selected-version,.hint,small{color:var(--secondary-text-color);font-size:12px}.hint.intro{margin:0 0 12px}.choice-tags span{border-radius:999px;padding:2px 8px;background:var(--secondary-background-color);color:var(--secondary-text-color);font-size:12px;white-space:nowrap}.choice-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.builder-controls{display:grid;grid-template-columns:minmax(180px,260px) minmax(220px,1fr);gap:12px;margin-bottom:12px}.control-block{display:flex;flex-direction:column;gap:6px;min-width:0}label{font-size:12px;font-weight:600;color:var(--secondary-text-color)}select,.search,.input-field input{width:100%;box-sizing:border-box;border:1px solid var(--divider-color);border-radius:8px;padding:10px 11px;background:var(--card-background-color);color:var(--primary-text-color);font-size:14px}select:disabled{opacity:0.7}.loading{margin-bottom:8px;color:var(--secondary-text-color);font-size:13px}.gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:280px;overflow:auto;padding-right:2px}.blueprint-choice{text-align:left;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:4px}.blueprint-choice:hover,.blueprint-choice.selected{border-color:var(--primary-color);box-shadow:0 0 0 1px var(--primary-color) inset}.choice-name{font-weight:600}.selected-blueprint{margin-top:12px;padding:12px}.selected-header{display:flex;align-items:center;justify-content:space-between;gap:12px}.selected-header ha-icon{--mdc-icon-size:18px;margin-right:5px}.input-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.input-field{display:flex;flex-direction:column;gap:4px}.error{padding:10px 12px;border-radius:8px;background:rgba(var(--rgb-error-color,244,67,54),0.12);color:var(--error-color);margin-bottom:10px}@media (max-width:760px){:host{--mdc-dialog-min-width:96vw}.builder-controls,.gallery,.input-grid{grid-template-columns:1fr}.selected-header{align-items:stretch;flex-direction:column}}`,t([e({attribute:!1})],Ee.prototype,"hass",void 0),t([i()],Ee.prototype,"_open",void 0),t([i()],Ee.prototype,"_params",void 0),t([i()],Ee.prototype,"_config",void 0),t([i()],Ee.prototype,"_domain",void 0),t([i()],Ee.prototype,"_gallery",void 0),t([i()],Ee.prototype,"_galleryLoading",void 0),t([i()],Ee.prototype,"_galleryError",void 0),t([i()],Ee.prototype,"_search",void 0),t([i()],Ee.prototype,"_selected",void 0),t([i()],Ee.prototype,"_parsed",void 0),t([i()],Ee.prototype,"_inputs",void 0),t([i()],Ee.prototype,"_loadingBlueprint",void 0),t([i()],Ee.prototype,"_error",void 0),Ee=t([s("dwains-dashboard-next-replacement-manager-dialog")],Ee);function Ie(t){return!(t?.hidden?.length||t?.order?.length||t?.sort_mode&&"alphabetical"!==t.sort_mode)}function He(t){const{hidden:e,order:i,sort_mode:s,...a}=t||{};return a}function Ae(t){return!("grouped"!==(t?.entity_layout??"grouped")||t?.group_order?.length||t?.entity_order?.length||function(t){return Object.values(t?.groups_options||{}).some(t=>Boolean(t?.hidden?.length||t?.order?.length))}(t)||(t?.custom_cards||[]).some(t=>t.placement.startsWith("ungrouped:")))}function Te(t){const{entity_layout:e,group_order:i,entity_order:s,groups_options:a,...o}=t||{};if(Array.isArray(o.custom_cards)){const t=o.custom_cards,e=t.filter(t=>!t.placement.startsWith("ungrouped:")),i=t.filter(t=>t.placement.startsWith("ungrouped:")).map(t=>({...t,placement:"bottom"}));o.custom_cards=[...e,...i]}return o}function Oe(t,e){return!t?.hidden_device_types?.length&&!e?.hidden_entities?.length&&!e?.hidden_devices?.length}function ze(t,e){let i=0;for(const s of t)e.has(s)&&(i+=1);return i}function Le(t,e){return t<=0||e<=0?"visible":e>=t?"hidden":"partial"}function Fe(t,e){return Le(t.length,ze(t,e))}function je(t){return"hidden"!==t}function Ne(t,e,i){const s=new Set(e),a=(t||[]).filter((t,e,a)=>"string"==typeof t&&t.length>0&&a.indexOf(t)===e&&(i||!s.has(t)));if(i){const t=new Set(a);e.forEach(e=>{e&&!t.has(e)&&(t.add(e),a.push(e))})}return a}function Me(t,e,i){const s=new Set(e);return Ne((t||[]).filter(t=>s.has(t)),e,i)}let Ve=class extends ot{constructor(){super(...arguments),this.mode="folder",this._trail=[{id:"",title:""}],this._loading=!1,this._failed=!1,this._request=0,this._back=()=>{this._trail.length<=1||(this._trail=this._trail.slice(0,-1),this._load())},this._close=()=>{this.dispatchEvent(new CustomEvent("dd-media-picker-closed",{bubbles:!0,composed:!0}))},this._useFolder=()=>{const{id:t}=this._current();t&&this._pick(t,this._pathName())}}connectedCallback(){super.connectedCallback(),this._load()}_t(t,e){return Mt(this.hass,t,e)}_current(){return this._trail[this._trail.length-1]}async _load(){if(!this.hass)return;const t=++this._request,{id:e}=this._current();this._loading=!0,this._failed=!1;try{const i=await o(this.hass,e||void 0);if(t!==this._request)return;this._item=i}catch{if(t!==this._request)return;this._item=void 0,this._failed=!0}finally{t===this._request&&(this._loading=!1)}}_open(t){this._trail=[...this._trail,{id:t.media_content_id,title:t.title}],this._load()}_pathName(t){const e=this._trail.slice(1).map(t=>t.title);return t&&e.push(t),e.filter(Boolean).join(" / ")}_pick(t,e){this.dispatchEvent(new CustomEvent("dd-media-picked",{detail:{id:t,name:e},bubbles:!0,composed:!0}))}render(){const t=this._trail.length<=1,e=t?this._t("kiosk.media_title"):this._current().title,i=n(this._item),s=r(this._item),a=!(this._loading||this._failed||i.length||s.length);return rt`
      <div class="picker" role="group" aria-label=${this._t("kiosk.media_title")}>
        <div class="picker-head">
          <button
            class="icon-button"
            type="button"
            title=${this._t("common.back")}
            aria-label=${this._t("common.back")}
            ?disabled=${t}
            @click=${this._back}
          >
            <ha-icon icon="mdi:arrow-left"></ha-icon>
          </button>
          <strong class="picker-title" aria-live="polite">${e}</strong>
          <button
            class="icon-button"
            type="button"
            title=${this._t("common.close")}
            aria-label=${this._t("common.close")}
            @click=${this._close}
          >
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>

        <div class="picker-list">
          ${this._loading?rt`<div class="picker-note">${this._t("common.loading")}</div>`:nt}
          ${this._failed?rt`
            <div class="picker-note">
              <span>${this._t("kiosk.media_error")}</span>
              <button class="text-button" type="button" @click=${()=>{this._load()}}>${this._t("kiosk.media_retry")}</button>
            </div>
          `:nt}
          ${a?rt`<div class="picker-note">${this._t("kiosk.media_empty")}</div>`:nt}
          ${this._loading?nt:i.map(e=>rt`
            <button class="picker-row" type="button" @click=${()=>this._open(e)}>
              <ha-icon class="row-icon" icon=${t?"mdi:folder-multiple-image":"mdi:folder"}></ha-icon>
              <span class="row-title">${e.title}</span>
              <ha-icon class="row-chevron" icon="mdi:chevron-right"></ha-icon>
            </button>
          `)}
          ${this._loading||"image"!==this.mode?nt:s.map(t=>rt`
            <button
              class="picker-row"
              type="button"
              @click=${()=>this._pick(t.media_content_id,this._pathName(t.title))}
            >
              ${t.thumbnail?rt`<img class="row-thumb" src=${t.thumbnail} alt="" loading="lazy" />`:rt`<ha-icon class="row-icon" icon="mdi:image-outline"></ha-icon>`}
              <span class="row-title">${t.title}</span>
            </button>
          `)}
        </div>

        ${"folder"===this.mode?rt`
          <div class="picker-foot">
            <span class="picker-count">
              ${t||this._loading||this._failed?this._t("kiosk.media_open_folder"):Bt(this.hass,"kiosk.media_images",s.length)}
            </span>
            <button
              class="primary-button"
              type="button"
              ?disabled=${t||this._loading||this._failed}
              @click=${this._useFolder}
            >${this._t("kiosk.media_use_folder")}</button>
          </div>
        `:nt}
      </div>
    `}};Ve.styles=at`:host{display:block}button{font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.picker{display:flex;flex-direction:column;border:1px solid var(--divider-color);border-radius:14px;background:var(--card-background-color);overflow:hidden}.picker-head{display:flex;align-items:center;gap:6px;padding:8px;border-bottom:1px solid var(--divider-color)}.picker-title{flex:1 1 auto;min-width:0;overflow:hidden;color:var(--primary-text-color);font-size:14px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}.icon-button{width:40px;height:40px;padding:0;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;background:transparent;color:var(--primary-text-color)}.icon-button:hover:not(:disabled){background:color-mix(in srgb,var(--primary-text-color) 8%,transparent)}.icon-button:disabled{opacity:0.35;cursor:default}.icon-button ha-icon{--mdc-icon-size:20px}.picker-list{display:flex;flex-direction:column;max-height:min(46vh,340px);padding:6px;overflow-y:auto;overscroll-behavior:contain}.picker-row{min-height:48px;padding:6px 10px;display:flex;align-items:center;gap:12px;border:0;border-radius:10px;background:transparent;color:var(--primary-text-color);text-align:left}.picker-row:hover{background:color-mix(in srgb,var(--primary-text-color) 6%,transparent)}.row-icon{--mdc-icon-size:22px;flex:0 0 auto;color:var(--primary-color)}.row-thumb{width:44px;height:32px;flex:0 0 auto;border-radius:6px;object-fit:cover;background:var(--secondary-background-color)}.row-title{flex:1 1 auto;min-width:0;overflow:hidden;font-size:14px;text-overflow:ellipsis;white-space:nowrap}.row-chevron{--mdc-icon-size:20px;flex:0 0 auto;color:var(--secondary-text-color)}.picker-note{padding:14px 10px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;color:var(--secondary-text-color);font-size:13px;line-height:1.4}.text-button{padding:0;border:0;background:none;color:var(--primary-color);font-size:13px;font-weight:600}.picker-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:10px 12px;border-top:1px solid var(--divider-color)}.picker-count{color:var(--secondary-text-color);font-size:13px}.primary-button{min-height:40px;padding:0 18px;border:0;border-radius:999px;background:var(--primary-color);color:var(--text-primary-color,#ffffff);font-size:14px;font-weight:600}.primary-button:disabled{opacity:0.45;cursor:default}`,t([e({attribute:!1})],Ve.prototype,"hass",void 0),t([e()],Ve.prototype,"mode",void 0),t([i()],Ve.prototype,"_trail",void 0),t([i()],Ve.prototype,"_item",void 0),t([i()],Ve.prototype,"_loading",void 0),t([i()],Ve.prototype,"_failed",void 0),Ve=t([s("dwains-dashboard-next-media-picker")],Ve);let Be=class extends ot{constructor(){super(...arguments),this._segment=d(window.location.pathname),this._prefs=c(this._segment),this._picker=null,this._linkInvalid=!1,this.settings={},this._handleChanged=()=>{this._prefs=c(this._segment),this._refreshPreview()},this._toggleEnabled=t=>{t.stopPropagation(),this._update({enabled:Boolean(t.target?.checked)})},this._handleLinkChange=t=>{t.stopPropagation();const e=t.target.value.trim(),i=l(e);this._linkInvalid=Boolean(e)&&(!i||h(i)),this._linkInvalid||this._update({screensaverImage:i,screensaverImageName:""})},this._stopInput=t=>{t.stopPropagation()},this._closePicker=()=>{this._picker=null},this._handlePicked=t=>{const{id:e,name:i}=t.detail;"image"===this._picker?(this._linkInvalid=!1,this._update({screensaverImage:e,screensaverImageName:i})):this._update({slideshowFolder:e,slideshowFolderName:i}),this._picker=null},this._clearImage=()=>{this._linkInvalid=!1,this._update({screensaverImage:"",screensaverImageName:""})},this._handleThumbError=()=>{const t=this._preview;"ready"===t?.state&&(this._preview="image"===this._prefs.screensaverMode?{source:t.source,state:"failed"}:{...t,url:void 0})},this._showPreview=()=>{window.dispatchEvent(new CustomEvent(p))}}set hass(t){const e=this._hass;this._hass=t,e&&e.language===t?.language&&e.locale?.language===t?.locale?.language||this.requestUpdate(),!e&&t&&this._refreshPreview()}get hass(){return this._hass}connectedCallback(){super.connectedCallback(),this._segment=d(window.location.pathname),this._prefs=c(this._segment),window.addEventListener(g,this._handleChanged),this._refreshPreview()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(g,this._handleChanged)}_refreshPreview(){const t=this._hass,e=_(this._prefs);if("clock"===e.kind||!t)return void(this._preview=void 0);const i="image"===e.kind?e.image:e.folder;if(this._preview?.source===i)return;this._preview={source:i,state:"loading"};const s=t=>{this._preview?.source===i&&(this._preview={source:i,...t})};"image"!==e.kind?u(e=>o(t,e),e.folder).then(async e=>{const i=e[0],a=i?await m(t,i).catch(()=>{}):void 0;s({state:"ready",count:e.length,url:a})}).catch(()=>s({state:"failed"})):m(t,e.image).then(t=>s({state:"ready",url:t})).catch(()=>s({state:"failed"}))}_t(t,e){return Mt(this._hass,t,e)}_update(t){this._prefs=v(this._segment,t),this.dispatchEvent(new CustomEvent("dwains-dashboard-next-device-settings-saved",{bubbles:!0,composed:!0}))}_toggleArea(t){const e=this._prefs.screensaverAreas;e.includes(t)?this._update({screensaverAreas:e.filter(e=>e!==t)}):e.length<f&&this._update({screensaverAreas:[...e,t]})}_toggle(t){return e=>{e.stopPropagation(),this._update({[t]:Boolean(e.target?.checked)})}}_togglePicker(t){this._picker=this._picker===t?null:t}_slideChoices(){return y.map(t=>({value:t,label:t<60?this._t("kiosk.seconds",{count:t}):this._t("kiosk.minutes",{count:t/60})}))}_minuteChoices(){return b.map(t=>({value:t,label:0===t?this._t("kiosk.off"):this._t("kiosk.minutes",{count:t})}))}_exampleUrl(t){return`${window.location.origin}/${this._segment}/home?${x}=${t?1:0}`}render(){const t=this._prefs,e=t.enabled,i=!e||0===t.screensaverMinutes;return rt`
      <div class="wall-tablet-settings">
        <div class="row">
          <span class="row-copy">
            <strong id="wall-tablet-enable">${this._t("kiosk.enable")}</strong>
            <small>${this._t("kiosk.enable_description")}</small>
          </span>
          <ha-switch
            aria-labelledby="wall-tablet-enable"
            .checked=${e}
            @change=${this._toggleEnabled}
          ></ha-switch>
        </div>

        ${this._renderChoices("return-home",this._t("kiosk.return_home"),this._t("kiosk.return_home_description"),this._minuteChoices(),t.returnHomeMinutes,t=>this._update({returnHomeMinutes:t}),!e)}

        ${this._renderSwitch("keep-awake",this._t("kiosk.keep_awake"),this._t($()?"kiosk.keep_awake_description":"kiosk.keep_awake_unsupported"),t.keepAwake,this._toggle("keepAwake"),!e||!$())}

        ${this._renderChoices("screensaver",this._t("kiosk.screensaver"),this._t("kiosk.screensaver_description"),this._minuteChoices(),t.screensaverMinutes,t=>this._update({screensaverMinutes:t}),!e)}

        ${this._renderChoices("screensaver-mode",this._t("kiosk.screensaver_mode"),this._t("kiosk.screensaver_mode_description"),[{value:"clock",label:this._t("kiosk.mode_clock")},{value:"image",label:this._t("kiosk.mode_image")},{value:"slideshow",label:this._t("kiosk.mode_slideshow")}],t.screensaverMode,t=>{this._picker=null,this._update({screensaverMode:t})},i)}

        ${"image"===t.screensaverMode?this._renderImageRow(i):nt}
        ${"slideshow"===t.screensaverMode?this._renderSlideshowRows(i):nt}
        ${"clock"===t.screensaverMode?this._renderChoices("dim-level",this._t("kiosk.dim_level"),this._t("kiosk.dim_level_description"),w.map(t=>({value:t,label:`${t}%`})),t.dimLevel,t=>this._update({dimLevel:t}),i):this._renderPhotoRows(i)}

        ${this._renderScreensaverInfo(i)}

        <div class="row">
          <span class="row-copy">
            <strong>${this._t("kiosk.preview")}</strong>
            <small>${this._t("kiosk.preview_description")}</small>
          </span>
          <button class="action" type="button" @click=${this._showPreview}>
            <ha-icon icon="mdi:play-circle-outline"></ha-icon>
            <span>${this._t("kiosk.preview_action")}</span>
          </button>
        </div>

        ${this._renderSwitch("child-lock",this._t("child_lock.title"),this._t(gt(this.settings?.child_lock_entities).length?"child_lock.description":"child_lock.description_empty"),t.childLock,this._toggle("childLock"))}

        <div class="note">
          <ha-icon icon="mdi:gesture-tap-hold"></ha-icon>
          <span class="note-copy">
            <strong>${this._t("kiosk.exit_title")}</strong>
            <span>${this._t("kiosk.exit_description")}</span>
          </span>
        </div>

        <div class="note">
          <ha-icon icon="mdi:link-variant"></ha-icon>
          <span class="note-copy">
            <strong>${this._t("kiosk.setup_title")}</strong>
            <span>${this._t("kiosk.setup_description",{param:`?${x}=1`,param_off:`?${x}=0`})}</span>
            <code>${this._exampleUrl(!0)}</code>
          </span>
        </div>
      </div>
    `}_renderSwitch(t,e,i,s,a,o=!1){return rt`
      <div class="row ${o?"is-disabled":""}">
        <span class="row-copy">
          <strong id=${`wall-tablet-${t}`}>${e}</strong>
          <small>${i}</small>
        </span>
        <ha-switch
          aria-labelledby=${`wall-tablet-${t}`}
          .checked=${s}
          .disabled=${o}
          @change=${a}
        ></ha-switch>
      </div>
    `}_renderScreensaverInfo(t){const e=this._prefs,i=k(this.settings,this._hass?.states).length>0,s=Object.values(this._hass?.areas||{}).filter(t=>t.temperature_entity_id),a=e.screensaverAreas.length>=f;return rt`
      ${this._renderSwitch("screensaver-events",this._t("kiosk.screensaver_events"),this._t(i?"kiosk.screensaver_events_description":"kiosk.screensaver_events_none"),e.screensaverEvents,this._toggle("screensaverEvents"),t||!i)}
      ${this._renderSwitch("screensaver-todos",this._t("kiosk.screensaver_todos"),this._t("kiosk.screensaver_todos_description"),e.screensaverTodos,this._toggle("screensaverTodos"),t)}
      <div class="row choice-row ${t?"is-disabled":""}">
        <span class="row-copy">
          <strong id="wall-tablet-rooms">${this._t("kiosk.screensaver_rooms")}</strong>
          <small>${this._t(s.length?"kiosk.screensaver_rooms_description":"kiosk.screensaver_rooms_none")}</small>
        </span>
        <div class="choices" role="group" aria-labelledby="wall-tablet-rooms">
          ${s.map(i=>{const s=e.screensaverAreas.includes(i.area_id);return rt`
              <button
                type="button"
                class="choice ${s?"selected":""}"
                aria-pressed=${s?"true":"false"}
                ?disabled=${t||a&&!s}
                @click=${()=>this._toggleArea(i.area_id)}
              >${i.name}</button>
            `})}
        </div>
      </div>
    `}_renderImageRow(t){const e=this._prefs,i=h(e.screensaverImage);return rt`
      <div class="row field-row ${t?"is-disabled":""}">
        <span class="row-copy">
          <strong id="wall-tablet-image">${this._t("kiosk.image")}</strong>
          <small>${this._t("kiosk.image_description")}</small>
        </span>
        <div class="field">
          <input
            class="text-input ${this._linkInvalid?"is-invalid":""}"
            type="text"
            inputmode="url"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            aria-labelledby="wall-tablet-image"
            aria-invalid=${this._linkInvalid?"true":"false"}
            placeholder="/local/photo.jpg"
            .value=${i?"":e.screensaverImage}
            ?disabled=${t}
            @input=${this._stopInput}
            @change=${this._handleLinkChange}
          />
          ${this._linkInvalid?rt`<small class="field-error" role="alert">${this._t("kiosk.image_invalid")}</small>`:nt}
          <div class="field-actions">
            <button
              class="action"
              type="button"
              aria-expanded=${"image"===this._picker?"true":"false"}
              ?disabled=${t}
              @click=${()=>this._togglePicker("image")}
            >
              <ha-icon icon="mdi:folder-image"></ha-icon>
              <span>${this._t("kiosk.choose_image")}</span>
            </button>
            ${e.screensaverImage?rt`
              <button class="action quiet" type="button" ?disabled=${t} @click=${this._clearImage}>
                ${this._t("common.remove")}
              </button>
            `:nt}
          </div>
          ${this._renderChosen(i?e.screensaverImageName||this._t("kiosk.mode_image"):e.screensaverImage,this._t("kiosk.image_none"),this._t("kiosk.image_failed"))}
        </div>
      </div>
      ${"image"!==this._picker||t?nt:this._renderPicker("image")}
    `}_renderSlideshowRows(t){const e=this._prefs,i=this._preview,s="ready"===i?.state&&e.slideshowFolder?i.count??0:void 0;return rt`
      <div class="row field-row ${t?"is-disabled":""}">
        <span class="row-copy">
          <strong>${this._t("kiosk.folder")}</strong>
          <small>${this._t("kiosk.folder_description")}</small>
        </span>
        <div class="field">
          <div class="field-actions">
            <button
              class="action"
              type="button"
              aria-expanded=${"folder"===this._picker?"true":"false"}
              ?disabled=${t}
              @click=${()=>this._togglePicker("folder")}
            >
              <ha-icon icon="mdi:folder-image"></ha-icon>
              <span>${this._t("kiosk.choose_folder")}</span>
            </button>
          </div>
          ${this._renderChosen(e.slideshowFolderName||e.slideshowFolder,this._t("kiosk.folder_none"),this._t("kiosk.folder_failed"),void 0===s?void 0:0===s?this._t("kiosk.folder_empty"):Bt(this._hass,"kiosk.photos_found",s))}
        </div>
      </div>
      ${"folder"!==this._picker||t?nt:this._renderPicker("folder")}

      ${this._renderChoices("slide-seconds",this._t("kiosk.slide_seconds"),this._t("kiosk.slide_seconds_description"),this._slideChoices(),e.slideSeconds,t=>this._update({slideSeconds:t}),t)}

      <div class="row ${t?"is-disabled":""}">
        <span class="row-copy">
          <strong id="wall-tablet-shuffle">${this._t("kiosk.shuffle")}</strong>
          <small>${this._t("kiosk.shuffle_description")}</small>
        </span>
        <ha-switch
          aria-labelledby="wall-tablet-shuffle"
          .checked=${e.slideshowShuffle}
          ?disabled=${t}
          @change=${this._toggle("slideshowShuffle")}
        ></ha-switch>
      </div>
    `}_renderPhotoRows(t){const e=this._prefs;return rt`
      ${this._renderChoices("photo-fit",this._t("kiosk.photo_fit"),this._t("kiosk.photo_fit_description"),[{value:"cover",label:this._t("kiosk.fit_cover")},{value:"contain",label:this._t("kiosk.fit_contain")}],e.photoFit,t=>this._update({photoFit:t}),t)}

      <div class="row ${t?"is-disabled":""}">
        <span class="row-copy">
          <strong id="wall-tablet-photo-clock">${this._t("kiosk.photo_clock")}</strong>
          <small>${this._t("kiosk.photo_clock_description")}</small>
        </span>
        <ha-switch
          aria-labelledby="wall-tablet-photo-clock"
          .checked=${e.photoClock}
          ?disabled=${t}
          @change=${this._toggle("photoClock")}
        ></ha-switch>
      </div>

      ${this._renderChoices("photo-dim",this._t("kiosk.photo_dim"),this._t("kiosk.photo_dim_description"),S.map(t=>({value:t,label:`${t}%`})),e.photoDimLevel,t=>this._update({photoDimLevel:t}),t)}
    `}_renderChosen(t,e,i,s){if(!t)return rt`<div class="chosen is-empty">${e}</div>`;const a=this._preview,o="failed"===a?.state;return rt`
      <div class="chosen ${o?"is-failed":""}">
        ${"ready"===a?.state&&a.url?rt`<img class="chosen-thumb" src=${a.url} alt="" @error=${this._handleThumbError} />`:rt`<span class="chosen-thumb placeholder"><ha-icon icon=${o?"mdi:image-off-outline":"mdi:image-outline"}></ha-icon></span>`}
        <span class="chosen-copy">
          <span class="chosen-name">${t}</span>
          ${o?rt`<small role="alert">${i}</small>`:s?rt`<small>${s}</small>`:nt}
        </span>
      </div>
    `}_renderPicker(t){return rt`
      <dwains-dashboard-next-media-picker
        class="picker"
        .hass=${this._hass}
        .mode=${t}
        @dd-media-picked=${this._handlePicked}
        @dd-media-picker-closed=${this._closePicker}
      ></dwains-dashboard-next-media-picker>
    `}_renderChoices(t,e,i,s,a,o,n){const r=`wall-tablet-${t}`;return rt`
      <div class="row choice-row ${n?"is-disabled":""}">
        <span class="row-copy">
          <strong id=${r}>${e}</strong>
          <small>${i}</small>
        </span>
        <div class="choices" role="radiogroup" aria-labelledby=${r} aria-disabled=${n?"true":nt}>
          ${s.map(t=>{const e=t.value===a;return rt`
              <button
                type="button"
                class="choice ${e?"selected":""}"
                role="radio"
                aria-checked=${e?"true":"false"}
                ?disabled=${n}
                @click=${()=>o(t.value)}
              >${t.label}</button>
            `})}
        </div>
      </div>
    `}};Be.styles=at`:host{display:block}.wall-tablet-settings{display:flex;flex-direction:column}.row{display:flex;align-items:center;justify-content:space-between;gap:12px 16px;padding:14px 0;border-bottom:1px solid var(--divider-color)}.choice-row{flex-wrap:wrap}.row-copy{display:flex;flex-direction:column;gap:3px;min-width:min(100%,240px);flex:1 1 240px}.row-copy strong{font-size:14px;font-weight:500;color:var(--primary-text-color)}.row-copy small{font-size:13px;line-height:1.4;color:var(--secondary-text-color)}ha-switch{flex:0 0 auto}.choices{display:flex;flex-wrap:wrap;gap:6px}.choice{min-width:52px;min-height:36px;padding:0 12px;border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);font:inherit;font-size:13px;font-weight:500;cursor:pointer;touch-action:manipulation}.choice:hover:not(:disabled){border-color:color-mix(in srgb,var(--primary-color) 50%,var(--divider-color))}.choice:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.choice.selected{border-color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 14%,transparent);color:var(--primary-color)}.choice:disabled{cursor:default}.is-disabled .choices,.is-disabled .row-copy,.is-disabled .field{opacity:0.5}.field-row{flex-wrap:wrap;align-items:flex-start}.field{flex:1 1 280px;min-width:min(100%,240px);display:flex;flex-direction:column;gap:8px}.text-input{width:100%;box-sizing:border-box;min-height:44px;padding:10px 14px;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;font-size:14px;outline:none;transition:border-color 0.2s ease}.text-input::placeholder{color:var(--secondary-text-color);opacity:0.8}.text-input:focus{border-color:var(--primary-color)}.text-input.is-invalid{border-color:var(--error-color,#db4437)}.field-error{color:var(--error-color,#db4437);font-size:13px;line-height:1.4}.field-actions{display:flex;flex-wrap:wrap;gap:8px}.action{min-height:40px;padding:0 16px;display:inline-flex;align-items:center;gap:8px;flex:0 0 auto;border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);font:inherit;font-size:13px;font-weight:500;cursor:pointer;touch-action:manipulation}.action ha-icon{--mdc-icon-size:18px;color:var(--primary-color)}.action:hover:not(:disabled){border-color:color-mix(in srgb,var(--primary-color) 50%,var(--divider-color))}.action:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.action:disabled{cursor:default}.action.quiet{border-color:transparent;color:var(--secondary-text-color)}.chosen{display:flex;align-items:center;gap:12px;min-width:0}.chosen.is-empty{color:var(--secondary-text-color);font-size:13px}.chosen-thumb{width:72px;height:46px;flex:0 0 auto;border-radius:8px;object-fit:cover;background:var(--secondary-background-color,rgba(0,0,0,0.06))}.chosen-thumb.placeholder{display:inline-flex;align-items:center;justify-content:center;color:var(--secondary-text-color)}.chosen-thumb.placeholder ha-icon{--mdc-icon-size:22px}.chosen-copy{display:flex;flex-direction:column;gap:2px;min-width:0}.chosen-name{overflow:hidden;color:var(--primary-text-color);font-size:14px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}.chosen-copy small{color:var(--secondary-text-color);font-size:13px;line-height:1.4}.chosen.is-failed small{color:var(--error-color,#db4437)}.picker{margin:12px 0 4px}.note{display:flex;align-items:flex-start;gap:12px;margin-top:12px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--primary-color) 7%,transparent);color:var(--primary-text-color)}.note + .note{margin-top:8px}.note ha-icon{--mdc-icon-size:20px;color:var(--primary-color);flex:0 0 auto;margin-top:1px}.note-copy{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:13px;line-height:1.45;color:var(--secondary-text-color)}.note-copy strong{font-size:14px;font-weight:500;color:var(--primary-text-color)}code{display:block;margin-top:4px;padding:6px 8px;border-radius:8px;background:var(--secondary-background-color,rgba(0,0,0,0.05));color:var(--primary-text-color);font-family:var(--ha-font-family-code,ui-monospace,monospace);font-size:12px;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}`,t([i()],Be.prototype,"_prefs",void 0),t([i()],Be.prototype,"_picker",void 0),t([i()],Be.prototype,"_preview",void 0),t([i()],Be.prototype,"_linkInvalid",void 0),t([e({attribute:!1})],Be.prototype,"settings",void 0),Be=t([s("dwains-dashboard-next-wall-tablet-settings")],Be);let Ge=class extends ot{constructor(){super(...arguments),this.settings={},this._commit=()=>{const t=this._draft;if(!t?.trigger||!t.camera)return;const e=C(this.settings.doorbells),i={id:t.id,trigger:t.trigger,camera:t.camera,...t.name.trim()?{name:t.name.trim()}:{}};this._save(e.some(t=>t.id===i.id)?e.map(t=>t.id===i.id?i:t):[...e,i]),this._draft=void 0},this._isTrigger=t=>E(t.entity_id),this._isCamera=t=>t.entity_id.startsWith("camera.")}_t(t,e){return Mt(this.hass,t,e)}_patch(t){this.dispatchEvent(new CustomEvent("dd-settings-patch",{detail:{patch:t},bubbles:!0,composed:!0}))}_name(t){return this.hass?.states?.[t]?.attributes?.friendly_name||ye(this.hass)[t]?.name||t}_save(t){this._patch({doorbells:t.length?t:void 0})}_edit(t){this._draft=t?{id:t.id,trigger:t.trigger,camera:t.camera,name:t.name||""}:{id:`doorbell-${Date.now().toString(36)}`,trigger:"",camera:"",name:""}}_preview(t){this.hass&&(D(this.hass,this.settings,d(window.location.pathname)),window.dispatchEvent(new CustomEvent(P,{detail:{doorbell:t}})))}render(){const t=C(this.settings.doorbells),e=I(this.settings),i=H(this.settings);return rt`
      <div class="stack">
        ${t.length?rt`
          <div class="list" role="list">
            ${t.map(e=>rt`
              <div class="item" role="listitem">
                <span class="item-icon"><ha-icon icon="mdi:bell-ring-outline"></ha-icon></span>
                <span class="item-copy">
                  <span class="item-name">${e.name||this._name(e.trigger)}</span>
                  <span class="item-meta">${this._name(e.trigger)} · ${this._name(e.camera)}</span>
                </span>
                <button class="icon-action" type="button" title=${this._t("doorbell.test")} aria-label=${this._t("doorbell.test")}
                  @click=${()=>this._preview(e)}><ha-icon icon="mdi:play-circle-outline"></ha-icon></button>
                <button class="icon-action" type="button" title=${this._t("common.edit")} aria-label=${this._t("common.edit")}
                  @click=${()=>this._edit(e)}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
                <button class="icon-action" type="button" title=${this._t("common.remove")} aria-label=${this._t("common.remove")}
                  @click=${()=>this._save(t.filter(t=>t.id!==e.id))}
                ><ha-icon icon="mdi:delete-outline"></ha-icon></button>
              </div>
            `)}
          </div>
        `:this._draft?nt:rt`<div class="empty">${this._t("doorbell.empty")}</div>`}
        ${this._draft?this._renderDraft(this._draft):rt`
          <div class="actions">
            <button class="action" type="button" @click=${()=>this._edit()}>
              <ha-icon icon="mdi:plus"></ha-icon><span>${this._t("doorbell.add")}</span>
            </button>
          </div>
        `}
      </div>
      <div class="row wrap-row">
        <span class="row-copy">
          <strong id="dd-doorbell-devices">${this._t("doorbell.devices")}</strong>
          <small>${this._t("doorbell.devices_description")}</small>
        </span>
        <div class="choices" role="radiogroup" aria-labelledby="dd-doorbell-devices">
          ${["all","wall_tablets"].map(t=>rt`
            <button type="button" class="choice ${i===t?"selected":""}" role="radio"
              aria-checked=${i===t?"true":"false"}
              @click=${()=>this._patch({doorbell_devices:"all"===t?void 0:t})}
            >${this._t(`doorbell.devices_${t}`)}</button>
          `)}
        </div>
      </div>
      <div class="row wrap-row last">
        <span class="row-copy">
          <strong id="dd-doorbell-seconds">${this._t("doorbell.seconds")}</strong>
          <small>${this._t("doorbell.seconds_description")}</small>
        </span>
        <div class="choices" role="radiogroup" aria-labelledby="dd-doorbell-seconds">
          ${A.map(t=>rt`
            <button type="button" class="choice ${e===t?"selected":""}" role="radio"
              aria-checked=${e===t?"true":"false"}
              @click=${()=>this._patch({doorbell_seconds:30===t?void 0:t})}
            >${t<60?this._t("kiosk.seconds",{count:t}):this._t("kiosk.minutes",{count:t/60})}</button>
          `)}
        </div>
      </div>
    `}_renderDraft(t){return rt`
      <div class="draft">
        <div>
          <span class="field-label">${this._t("doorbell.trigger")}</span>
          <p class="hint">${this._t("doorbell.trigger_description")}</p>
          <dwains-dashboard-next-entity-list
            single
            diagnostics
            .hass=${this.hass}
            .value=${t.trigger?[t.trigger]:[]}
            .entityFilter=${this._isTrigger}
            .priority=${T}
            .addLabel=${this._t("doorbell.choose_trigger")}
            @dd-entities-changed=${e=>{e.stopPropagation(),this._draft={...t,trigger:e.detail.value[0]||""}}}
          ></dwains-dashboard-next-entity-list>
        </div>
        <div>
          <span class="field-label">${this._t("doorbell.camera")}</span>
          <dwains-dashboard-next-entity-list
            single
            .hass=${this.hass}
            .value=${t.camera?[t.camera]:[]}
            .entityFilter=${this._isCamera}
            .addLabel=${this._t("doorbell.choose_camera")}
            @dd-entities-changed=${e=>{e.stopPropagation(),this._draft={...t,camera:e.detail.value[0]||""}}}
          ></dwains-dashboard-next-entity-list>
        </div>
        <label class="field">
          <span class="field-label">${this._t("doorbell.name")}</span>
          <input class="text-input" type="text" maxlength="60" .value=${t.name}
            placeholder=${t.trigger?this._name(t.trigger):""}
            @change=${t=>t.stopPropagation()}
            @input=${e=>{e.stopPropagation(),this._draft={...t,name:e.target.value}}} />
        </label>
        <div class="actions">
          <button class="action" type="button" ?disabled=${!t.trigger||!t.camera} @click=${this._commit}>
            <ha-icon icon="mdi:check"></ha-icon><span>${this._t("common.apply")}</span>
          </button>
          <button class="action" type="button" @click=${()=>{this._draft=void 0}}>${this._t("common.cancel")}</button>
        </div>
      </div>
    `}};Ge.styles=[ke,at`.draft{display:flex;flex-direction:column;gap:16px;padding:16px;border:1px solid var(--primary-color);border-radius:14px}.field,.draft>div:not(.actions){display:flex;flex-direction:column;gap:8px}.hint{margin:0}`],t([e({attribute:!1})],Ge.prototype,"hass",void 0),t([e({attribute:!1})],Ge.prototype,"settings",void 0),t([i()],Ge.prototype,"_draft",void 0),Ge=t([s("dwains-dashboard-next-doorbell-settings")],Ge);let Re=class extends ot{constructor(){super(...arguments),this.settings={},this._commit=()=>{const t=this._draft,[e]=Rt(t?[t]:[]);if(!e||Wt(e.condition)&&!e.value)return;const i=Rt(this.settings.notices);this._save(i.some(t=>t.id===e.id)?i.map(t=>t.id===e.id?e:t):[...i,e]),this._draft=void 0}}_t(t,e){return Mt(this.hass,t,e)}_name(t){return this.hass?.states?.[t]?.attributes?.friendly_name||ye(this.hass)[t]?.name||t}_save(t){this.dispatchEvent(new CustomEvent("dd-settings-patch",{detail:{patch:{notices:t.length?t:void 0}},bubbles:!0,composed:!0}))}_move(t,e){const i=Rt(this.settings.notices),s=t+e;s<0||s>=i.length||([i[t],i[s]]=[i[s],i[t]],this._save(i))}_conditionText(t){return this._t(`notices.when_${t.condition}`,{value:t.value||""})}render(){const t=Rt(this.settings.notices);return rt`
      <div class="stack">
        ${t.length?rt`
          <div class="list" role="list">
            ${t.map((e,i)=>{const s=this.hass?.states?.[e.entity],a=Kt(e,s);return rt`
                <div class="item ${s?"":"is-missing"}" role="listitem">
                  <span class="item-icon">${e.icon?rt`<ha-icon icon=${e.icon}></ha-icon>`:s?rt`<ha-state-icon .hass=${this.hass} .stateObj=${s}></ha-state-icon>`:rt`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`}</span>
                  <span class="item-copy">
                    <span class="item-name">${e.text||this._name(e.entity)}</span>
                    <span class="item-meta">${[this._conditionText(e),this._t(a?"notices.shown_now":"notices.hidden_now")].join(" · ")}</span>
                  </span>
                  <button class="icon-action" type="button" title=${this._t("settings.move_up")} aria-label=${this._t("settings.move_up")}
                    ?disabled=${0===i} @click=${()=>this._move(i,-1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
                  <button class="icon-action" type="button" title=${this._t("settings.move_down")} aria-label=${this._t("settings.move_down")}
                    ?disabled=${i===t.length-1} @click=${()=>this._move(i,1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
                  <button class="icon-action" type="button" title=${this._t("common.edit")} aria-label=${this._t("common.edit")}
                    @click=${()=>{this._draft={...e}}}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
                  <button class="icon-action" type="button" title=${this._t("common.remove")} aria-label=${this._t("common.remove")}
                    @click=${()=>this._save(t.filter(t=>t.id!==e.id))}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
                </div>
              `})}
          </div>
        `:this._draft?nt:rt`<div class="empty">${this._t("notices.empty")}</div>`}
        ${this._draft?this._renderDraft(this._draft):rt`
          <div class="actions">
            <button class="action" type="button" @click=${()=>{this._draft={id:`notice-${Date.now().toString(36)}`,entity:"",condition:"active"}}}><ha-icon icon="mdi:plus"></ha-icon><span>${this._t("notices.add")}</span></button>
          </div>
        `}
      </div>
    `}_set(t){this._draft&&(this._draft={...this._draft,...t})}_input(t,e,i,s,a=60){return rt`
      <label class="field">
        <span class="field-label">${t}</span>
        <input class="text-input" type="text" maxlength=${a} .value=${e} placeholder=${i}
          @change=${t=>t.stopPropagation()}
          @input=${t=>{t.stopPropagation(),s(t.target.value)}} />
      </label>
    `}_renderDraft(t){const e=t.entity?this.hass?.states?.[t.entity]:void 0,i=Wt(t.condition),s=Boolean(t.entity)&&(!i||Boolean(t.value?.trim()));return rt`
      <div class="draft">
        <div class="field">
          <span class="field-label">${this._t("notices.entity")}</span>
          <dwains-dashboard-next-entity-list
            single
            diagnostics
            .hass=${this.hass}
            .value=${t.entity?[t.entity]:[]}
            .addLabel=${this._t("notices.choose_entity")}
            @dd-entities-changed=${t=>{t.stopPropagation(),this._set({entity:t.detail.value[0]||""})}}
          ></dwains-dashboard-next-entity-list>
        </div>
        ${t.entity?rt`
          <div class="field">
            <span class="field-label" id="dd-notice-condition">${this._t("notices.condition")}</span>
            <div class="choices" role="radiogroup" aria-labelledby="dd-notice-condition">
              ${Ut.map(e=>rt`
                <button type="button" class="choice ${t.condition===e?"selected":""}" role="radio"
                  aria-checked=${t.condition===e?"true":"false"}
                  @click=${()=>this._set({condition:e})}>${this._t(`notices.condition_${e}`)}</button>
              `)}
            </div>
            ${e?rt`<span class="hint">${this._t("notices.state_now",{state:e.state})}</span>`:nt}
          </div>
          ${i?this._input(this._t("notices.value"),t.value||"",e?.state||"",t=>this._set({value:t})):nt}
          ${this._input(this._t("notices.text"),t.text||"",this._name(t.entity),t=>this._set({text:t}))}
          ${this._input(this._t("notices.icon"),t.icon||"","mdi:mailbox-up",t=>this._set({icon:t}))}
          <div class="field">
            <span class="field-label" id="dd-notice-tap">${this._t("notices.tap")}</span>
            <div class="choices" role="radiogroup" aria-labelledby="dd-notice-tap">
              ${qt.map(e=>rt`
                <button type="button" class="choice ${(t.tap||"details")===e?"selected":""}" role="radio"
                  aria-checked=${(t.tap||"details")===e?"true":"false"}
                  @click=${()=>this._set({tap:e})}>${this._t(`notices.tap_${e}`)}</button>
              `)}
            </div>
            <span class="hint">${this._t(`notices.tap_${t.tap||"details"}_description`)}</span>
          </div>
        `:nt}
        <div class="actions">
          <button class="action" type="button" ?disabled=${!s} @click=${this._commit}>
            <ha-icon icon="mdi:check"></ha-icon><span>${this._t("common.apply")}</span>
          </button>
          <button class="action" type="button" @click=${()=>{this._draft=void 0}}>${this._t("common.cancel")}</button>
        </div>
      </div>
    `}};Re.styles=[ke,at`.draft{display:flex;flex-direction:column;gap:16px;padding:16px;border:1px solid var(--primary-color);border-radius:14px}.field{display:flex;flex-direction:column;gap:8px}.icon-action:disabled{opacity:0.3;cursor:default}@media (max-width:520px){.item{flex-wrap:wrap;padding-bottom:8px}.item-copy{flex:1 1 calc(100% - 50px)}}`],t([e({attribute:!1})],Re.prototype,"hass",void 0),t([e({attribute:!1})],Re.prototype,"settings",void 0),t([i()],Re.prototype,"_draft",void 0),Re=t([s("dwains-dashboard-next-notices-settings")],Re);let We=class extends ot{constructor(){super(...arguments),this.settings={},this.areas=[],this._failed=!1,this._open="",this._added=[],this._requested=!1,this._notLimited=dt(t=>{const e=new Set(t.split(","));return t=>!e.has(t.entity_id)})}_t(t,e){return Mt(this.hass,t,e)}willUpdate(){!this._requested&&this.hass&&(this._requested=!0,this._loadUsers())}async _loadUsers(){try{const t=await this.hass.callWS({type:"config/auth/list"});this._users=t.filter(t=>!1!==t.is_active&&!t.system_generated).map(t=>({id:t.id,name:t.name||t.id})).sort((t,e)=>t.name.localeCompare(e.name,Gt(this.hass)))}catch{this._failed=!0}}_setViewers(t,e,i){const s=(this._users||[]).map(t=>t.id);"entities"!==t||this._added.includes(e)||(this._added=[...this._added,e]),this.dispatchEvent(new CustomEvent("dd-settings-patch",{detail:{patch:{viewer_access:be(this.settings.viewer_access,t,e,i,s)}},bubbles:!0,composed:!0}))}_toggleUser(t,e,i){const s=(this._users||[]).map(t=>t.id),a=xe(this.settings,t,e),o=a.length?a:s,n=o.includes(i)?o.filter(t=>t!==i):[...o,i];n.some(t=>s.includes(t))&&this._setViewers(t,e,n)}render(){if(this._failed)return rt`<div class="empty">${this._t("access.no_users")}</div>`;if(!this._users)return rt`<div class="empty">${this._t("common.loading")}</div>`;const t=[...new Set([...Object.keys(this.settings.viewer_access?.entities||{}),...this._added])];return rt`
      <div class="note"><ha-icon icon="mdi:information-outline"></ha-icon><span>${this._t("access.note")}</span></div>
      <h4>${this._t("access.rooms")}</h4>
      <div class="list">
        ${this.areas.map(t=>this._renderTarget("areas",t.area_id,t.name,rt`<ha-icon icon=${_t(t)}></ha-icon>`))}
      </div>
      <h4>${this._t("access.entities")}</h4>
      <p class="hint">${this._t("access.entities_description")}</p>
      ${t.length?rt`
        <div class="list">
          ${t.map(t=>{const e=this.hass?.states?.[t];return this._renderTarget("entities",t,e?.attributes?.friendly_name||t,e?rt`<ha-state-icon .hass=${this.hass} .stateObj=${e}></ha-state-icon>`:rt`<ha-icon icon="mdi:help-circle-outline"></ha-icon>`)})}
        </div>
      `:nt}
      <dwains-dashboard-next-entity-list
        single
        .hass=${this.hass}
        .value=${[]}
        .entityFilter=${this._notLimited(t.join(","))}
        .addLabel=${this._t("access.add_entity")}
        @dd-entities-changed=${t=>{t.stopPropagation();const e=t.detail.value[0];e&&(this._added=[...this._added.filter(t=>t!==e),e],this._open=`entities:${e}`)}}
      ></dwains-dashboard-next-entity-list>
    `}_renderTarget(t,e,i,s){const a=this._users||[],o=xe(this.settings,t,e),n=o.length>0,r=`${t}:${e}`,d=this._open===r,c=a.filter(t=>o.includes(t.id)).map(t=>t.name);return rt`
      <div class="target ${n?"limited":""}">
        <button class="target-head" type="button" aria-expanded=${d?"true":"false"} @click=${()=>{this._open=d?"":r}}>
          <span class="item-icon">${s}</span>
          <span class="item-copy">
            <span class="item-name">${i}</span>
            <span class="item-meta">${n?c.length?c.join(", "):Bt(this.hass,"access.users",o.length):this._t("access.everyone")}</span>
          </span>
          <ha-icon icon=${d?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
        </button>
        ${d?rt`
          <div class="choices users" role="group" aria-label=${i}>
            ${a.map(i=>{const s=!n||o.includes(i.id);return rt`
                <button type="button" class="choice ${s?"selected":""}" aria-pressed=${s?"true":"false"}
                  @click=${()=>this._toggleUser(t,e,i.id)}>
                  <ha-icon icon=${s?"mdi:eye-outline":"mdi:eye-off-outline"}></ha-icon>${i.name}
                </button>
              `})}
            ${n?rt`
              <button type="button" class="choice" @click=${()=>this._setViewers(t,e,[])}>${this._t("access.everyone")}</button>
            `:nt}
          </div>
        `:nt}
      </div>
    `}};We.styles=[ke,at`h4{margin:22px 0 8px;font-size:15px;font-weight:600}.note{display:flex;gap:10px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--primary-color) 7%,transparent);color:var(--secondary-text-color);font-size:13px;line-height:1.45}.note ha-icon{--mdc-icon-size:20px;color:var(--primary-color);flex:0 0 auto}.target{border:1px solid var(--divider-color);border-radius:12px;background:var(--card-background-color)}.target.limited{border-color:color-mix(in srgb,var(--primary-color) 45%,var(--divider-color))}.target-head{width:100%;min-height:56px;padding:6px 14px;display:flex;align-items:center;gap:12px;border:0;border-radius:12px;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}.target-head:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px}.users{padding:2px 14px 14px 50px}`],t([e({attribute:!1})],We.prototype,"hass",void 0),t([e({attribute:!1})],We.prototype,"settings",void 0),t([e({attribute:!1})],We.prototype,"areas",void 0),t([i()],We.prototype,"_users",void 0),t([i()],We.prototype,"_failed",void 0),t([i()],We.prototype,"_open",void 0),t([i()],We.prototype,"_added",void 0),We=t([s("dwains-dashboard-next-viewer-access-settings")],We);const Ke={general:"var(--primary-color)",content:"#8b5cf6",behavior:"#0f9f8f",device:"#64748b",support:"#f59e0b"};let Ue="overview",qe=0;const Ze="__ungrouped__";function Xe(t){Ue=t,qe=Date.now()}const Ye={"mdi:card-account-details-star-outline":W,"mdi:chevron-right":R,"mdi:floor-plan":G,"mdi:format-list-bulleted-type":B,"mdi:gesture-tap-button":V,"mdi:heart-outline":M,"mdi:home-edit-outline":N,"mdi:puzzle-edit-outline":j,"mdi:shield-account":F,"mdi:star-outline":L,"mdi:view-dashboard-edit":z};let Qe=class extends ot{constructor(){super(...arguments),this._t=(t,e)=>Mt(this._hass,t,e),this._tp=(t,e)=>Bt(this._hass,t,e),this._loading=!0,this._showHomeScenePicker=!1,this._homeSceneSearch="",this._expandedDeviceTypes=new Set,this._areaGroupOrderChanged=!1,this._collapsedAreaGroups=new Set,this._showEntityPicker=!1,this._entitySearchFilter="",this._showWeatherPicker=!1,this._weatherSearchFilter="",this._showAlarmPicker=!1,this._alarmSearchFilter="",this._settingsPage=Date.now()-qe<8e3?Ue:"overview",this._homeSettingsDetail="overview",this._dashboardTitle="",this._dashboardIcon="",this._backToSettingsOverview=()=>{this._settingsPage="overview",this._favoritesReturnPage=void 0,Xe("overview"),this._closeInlinePickers()},this._backFromHomeSettingsDetail=()=>{this._homeSettingsDetail="climate"===this._homeSettingsDetail||"outdoor_climate"===this._homeSettingsDetail?"house_information":"overview",this._closeInlinePickers()},this._handleSettingsPatch=t=>{t.stopPropagation(),this._patchSettings(t.detail.patch)},this._isControllable=t=>mt(t.entity_id),this._isCalendar=t=>t.entity_id.startsWith("calendar."),this._isStatusEntity=t=>/^(binary_sensor|cover|lock|light|switch|fan|climate|media_player|vacuum)\./.test(t.entity_id),this._isLikelyAlert=t=>t.entity_id.startsWith("binary_sensor.")||t.entity_id.startsWith("cover."),this._openSetup=()=>{window.dispatchEvent(new CustomEvent("dwains-dashboard-next-open-setup"))},this._resetHomeCameraSettings=()=>{this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,home_camera_order:[],home_cameras_hidden:[]}})},this._resetHomeSectionsOrder=()=>{if(!this._config)return;const t={...this._config,settings:{...this._config.settings,home_sections_order:Zt(),home_sections_hidden:[]}};this._fireConfigChanged(t)},this._openHomeScenePicker=()=>{this._homeSceneSearch="",this._showHomeScenePicker=!0},this._handleHomeSceneDragEnd=()=>{this._draggedHomeScene=void 0,this._dragOverHomeSceneIndex=void 0,this._cancelDragPreview("home-scenes")},this._handleHomeSceneDragLeave=t=>{const e=t.currentTarget,i=t.relatedTarget;e?.contains(i)||(this._dragOverHomeSceneIndex=void 0)},this._deviceVisibilityHiddenEntities=dt((t,e)=>{const i=new Set(e?.hidden_devices||[]),s=new Set((e?.hidden_entities||[]).filter(Boolean));return t.forEach(t=>{t.deviceId&&i.has(t.deviceId)&&s.add(t.entityId)}),s}),this._deviceVisibilityEntries=dt((t,e,i)=>{const s=[],a=new Set,o=new Set((e.areas||[]).map(t=>t.area_id)),n=new Set(e.areas_display?.hidden||[]),r=new Map((e.devices||[]).map(t=>[t.device_id,t.area_id])),d=!1!==e.settings?.hide_unavailable_entities_on_devices,c=(c,l,h)=>{if(!c||a.has(c))return;const p=i[c];if(p?.hidden_by||"diagnostic"===p?.entity_category||"config"===p?.entity_category)return;const g=l||(h?r.get(h):void 0)||p?.area_id;if(!g||!o.has(g)||n.has(g))return;if(ut(e,g).has(c))return;const _=t[c];if(d&&(!_||vt(_)))return;const m=this._deviceTypeKeyForEntityId(c);m&&(a.add(c),s.push({entityId:c,typeKey:m,areaId:g,deviceId:h||p?.device_id||void 0}))};(e.entities||[]).forEach(t=>c(t.entity_id,t.area_id,t.device_id)),Object.values(t||{}).forEach(t=>{c(t.entity_id,t.attributes?.area_id,i[t.entity_id]?.device_id)});const l=new Set(e.settings?.hidden_persons||[]);return Object.values(t||{}).forEach(t=>{const e=t.entity_id;!e?.startsWith("person.")||a.has(e)||l.has(e)||i[e]?.hidden_by||(a.add(e),s.push({entityId:e,typeKey:"person",areaId:""}))}),s}),this._deviceVisibilityTree=dt((t,e,i)=>{const s=new Intl.Collator(i,{numeric:!0,sensitivity:"base"}),a=this._getAllDevicesById(),o=new Set(e.device_admission?.hidden_devices||[]),n=ft(e.areas||[],{...e.areas_display,hidden:[]},i),r=new Map(n.map((t,e)=>[t.area_id,e])),d=new Map(n.map(t=>[t.area_id,t.name])),c=t=>String(this.hass?.states?.[t]?.attributes?.friendly_name||t),l=(t,e)=>s.compare(c(t),c(e)),h=new Map;return t.forEach(t=>{const e=h.get(t.typeKey)||[];e.push(t),h.set(t.typeKey,e)}),[...h.entries()].map(([t,e])=>{const i=new Map;e.forEach(t=>{if(!t.areaId)return;const e=i.get(t.areaId)||[];e.push(t),i.set(t.areaId,e)});const n=[...i.entries()].sort(([t],[e])=>(r.get(t)??Number.MAX_SAFE_INTEGER)-(r.get(e)??Number.MAX_SAFE_INTEGER)).map(([t,e])=>{const i=new Map;e.forEach(t=>{const e=t.deviceId&&a.has(t.deviceId)?t.deviceId:"",s=i.get(e)||[];s.push(t.entityId),i.set(e,s)});const n=[...i.entries()].map(([t,e])=>({deviceId:t||void 0,name:t?a.get(t)?.name||t:"",hidden:Boolean(t)&&o.has(t),entityIds:e.sort(l)})).sort((t,e)=>Number(!t.deviceId)-Number(!e.deviceId)||s.compare(t.name,e.name));return{areaId:t,areaName:d.get(t)||t,entityIds:n.flatMap(t=>t.entityIds),devices:n}});return{key:t,label:this._deviceTypeName(t),icon:this._deviceTypeIcon(t),color:this._deviceTypeColor(t),entityIds:n.length?n.flatMap(t=>t.entityIds):e.map(t=>t.entityId),areas:n}}).sort((t,e)=>s.compare(t.label,e.label))}),this._handleHomeSectionDragEnd=()=>{this._draggedHomeSection=void 0,this._dragOverHomeSectionIndex=void 0,this._cancelDragPreview("home-sections")},this._handleHomeSectionDragLeave=t=>{const e=t.currentTarget,i=t.relatedTarget;e?.contains(i)||(this._dragOverHomeSectionIndex=void 0)},this._handleHomeCameraDragEnd=()=>{this._draggedHomeCamera=void 0,this._dragOverHomeCameraIndex=void 0,this._cancelDragPreview("home-cameras")},this._handleHomeCameraDragLeave=t=>{const e=t.currentTarget,i=t.relatedTarget;e?.contains(i)||(this._dragOverHomeCameraIndex=void 0)},this._resetAreasConfiguration=async()=>{this._config&&!Ie(this._config.areas_display)&&await this._confirmReset(this._t("settings.reset_area_list_confirm"),this._t("settings.reset_area_list_message"))&&this._config&&this._fireConfigChanged({...this._config,areas_display:He(this._config.areas_display)})},this._resetAreaLayout=async()=>{const t=this._area;this._config&&t&&!Ae(this._config.areas_options?.[t])&&await this._confirmReset(this._t("settings.reset_room_layout_confirm"),this._t("settings.reset_room_layout_message"))&&this._config&&this._area===t&&this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[t]:Te(this._config.areas_options?.[t])}})},this._resetDeviceVisibility=async()=>{var t,e;this._config&&!Oe(this._config.settings,this._config.device_admission)&&(await this._confirmReset(this._t("settings.reset_devices_visibility_confirm"),this._t("settings.reset_devices_visibility_message"))&&this._config&&this._fireConfigChanged({...this._config,...(t=this._config.settings,e=this._config.device_admission,{settings:{...t,hidden_device_types:[]},device_admission:{...e,hidden_entities:[],hidden_devices:[]}})}))},this._handleAreaCustomCardDragEnd=()=>{this._draggedAreaCustomCardId=void 0,this._dragOverAreaCustomCardTarget=void 0},this._applyAreaGroupOrderToAllAreas=async()=>{const t=this._area;if(!this._config||!t||!this._areaGroupOrderChanged)return;if(!await Nt(this,{hass:this.hass,title:this._t("settings.apply_group_order_all_confirm"),message:this._t("settings.apply_group_order_all_description"),confirmLabel:this._t("common.apply")})||!this._config||this._area!==t)return;const e=this._config.areas_options?.[t]?.group_order,i=e?.length?[...e]:[...yt],s={...this._config.areas_options};new Set([...(this._config.areas||[]).map(t=>t.area_id),...Object.keys(this.hass?.areas||{})]).forEach(t=>{s[t]={...s[t],group_order:[...i]}}),this._fireConfigChanged({...this._config,areas_options:s}),this._areaGroupOrderChanged=!1,this._showToast(this._t("settings.apply_group_order_all_done"))},this._handleEntitySectionDragEnd=()=>{this._draggedEntitySection=void 0,this._dragOverEntitySection=void 0,this._cancelDragPreview(`area-groups:${this._area}`)},this._handleFavoriteDragEnd=()=>{this._draggedFavoriteId=void 0,this._dragOverFavoriteIndex=void 0,this._cancelDragPreview("favorites")},this._handleFavoriteDragLeave=t=>{const e=t.currentTarget,i=t.relatedTarget;e?.contains(i)||(this._dragOverFavoriteIndex=void 0)},this._toggleAlarmDisplay=t=>{this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,show_alarm:Boolean(t.target.checked)}})},this._toggleUseEntityNameOnly=t=>{this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,use_entity_name_only:Boolean(t.target.checked)}})},this._toggleHideAreaName=t=>{this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,hide_area_name_in_entity_names:Boolean(t.target.checked)}})},this._toggleHideEnergySensors=t=>{this._config&&this._fireConfigChanged(Xt(this._config,Boolean(t.target.checked)))},this._toggleAreaShowEnergySensors=t=>{this._config&&this._area&&this._fireConfigChanged(Yt(this._config,this._area,Boolean(t.target.checked)))},this._toggleAreaFavorites=t=>{this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,show_area_favorites:Boolean(t.target.checked)}})},this._toggleAreaNowPlaying=t=>{this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,show_area_now_playing:Boolean(t.target.checked)}})}}set hass(t){const e=this._hass;this._hass=t,t&&!e&&(this._fetchData(),this._fetchDashboardInfo())}get hass(){return this._hass}_getDashboardUrlPath(){const t=window.location.pathname.split("/")[1];if(t&&"lovelace"!==t)return t}async _fetchDashboardInfo(){if(this._hass)try{const t=this._getDashboardUrlPath();if(!t)return;const e=(await this._hass.callWS({type:"lovelace/dashboards/list"})||[]).find(e=>e.url_path===t);e&&(this._dashboardId=e.id,this._dashboardTitle=e.title||"",this._dashboardIcon=e.icon||"")}catch(t){console.warn("Dashboard-info ophalen mislukt:",t)}}async _saveDashboardInfo(){if(this._hass&&this._dashboardId)try{await this._hass.callWS({type:"lovelace/dashboards/update",dashboard_id:this._dashboardId,title:this._dashboardTitle||"Dashboard",icon:this._dashboardIcon||void 0})}catch(t){console.error("❌ Dashboard bijwerken mislukt:",t),this._showToast(this._t("strategy.save_name_failed",{error:String(t)}))}}_onDashboardTitleChanged(t){this._dashboardTitle=t.target.value}_onDashboardTitleCommit(){this._saveDashboardInfo()}_onDashboardIconChanged(t){this._dashboardIcon=t.detail?.value??t.target?.value??"",this._saveDashboardInfo()}async setConfig(t){this._config={...Qt(t),type:t?.type||"custom:dwains-dashboard-next",areas:[],devices:[],entities:[],floors:[]},this.hass?(this._loading=!this._registryData,this._fetchData()):this._loading=!0}connectedCallback(){super.connectedCallback(),this.hass&&this._fetchData()}async _fetchData(){if(this.hass){if(this._registryData)return this._applyRegistryData(this._registryData.areas,this._registryData.devices,this._registryData.entities),void(this._loading=!1);if(this._fetchDataPromise)return this._fetchDataPromise;this._loading=!0,this._fetchDataPromise=this._loadRegistryData();try{await this._fetchDataPromise}finally{this._fetchDataPromise=void 0}}}async _loadRegistryData(){const t=this.hass;if(t)try{const[e,i,s]=await Promise.all([t.callWS({type:"config/area_registry/list"}),t.callWS({type:"config/device_registry/list"}),t.callWS({type:"config/entity_registry/list"})]);this._registryData={areas:e,devices:i,entities:s},this._applyRegistryData(e,i,s),this._loading=!1,this.requestUpdate()}catch(t){console.error("Failed to fetch data:",t),this._loading=!1}}_applyRegistryData(t,e,i){this.hass&&($e(i),this._config={...this._config||{type:"custom:dwains-dashboard-next"},areas:t.map(t=>({area_id:t.area_id,name:t.name,picture:t.picture,icon:t.icon})),devices:e.map(t=>({device_id:t.id,name:t.name_by_user||t.name,area_id:t.area_id,created_at:t.created_at})),entities:i.map(t=>({entity_id:t.entity_id,area_id:t.area_id,device_id:t.device_id,created_at:t.created_at}))})}render(){return this._config?!this.hass||this._loading?this._renderLoadingShell():this._area?this._renderAreaEditor():this._renderAreasEditor():this._renderLoadingShell()}_renderLoadingShell(){return rt`
      <div class="editor-container settings-loading-shell" aria-busy="true">
        <section class="settings-nav-section">
          <h3>${this._t("settings.loading")}</h3>
          <div class="settings-nav-list">
            ${[0,1,2,3].map(()=>rt`
              <div class="settings-nav-item settings-nav-item-skeleton">
                <span class="settings-nav-icon skeleton-block"></span>
                <span class="settings-skeleton-copy">
                  <span></span>
                  <small></small>
                </span>
              </div>
            `)}
          </div>
        </section>
      </div>
    `}_renderAreasEditor(){return this.hass&&this._config?"overview"===this._settingsPage?this._renderSettingsOverview():this._renderSettingsDetailPage(this._settingsPage):nt}_renderSettingsOverview(){const t=[{key:"general",title:this._t("settings.general")},{key:"content",title:this._t("settings.content_display")},{key:"behavior",title:this._t("settings.behavior_access")},{key:"device",title:this._t("kiosk.group_title")},{key:"support",title:this._t("settings.about_support")}],e=this._settingsOverviewItems();return rt`
      <div class="editor-container">
        ${t.map(t=>{const i=e.filter(e=>e.group===t.key);return i.length?rt`
            <section class="settings-nav-section">
              <h3>${t.title}</h3>
              <div class="settings-nav-list">
                ${i.map(t=>this._renderSettingsNavItem(t))}
              </div>
            </section>
          `:nt})}
        <p class="settings-version-footer">
          ${this._t("settings.loaded_version")} <strong>v${"1.16.0"}</strong>
        </p>
      </div>
    `}_settingsOverviewItems(){const t=Object.keys(this.hass?.areas||{}).length,e=this._getHomeSectionsOrder().filter(t=>!this._getHiddenHomeSections().has(t)).length,i=Jt.filter(t=>!this._getHiddenHomeInformationCards().has(t)).length,s=this._getDeviceTypeOptions().length,a=this._getHiddenDeviceTypes().size,o=Object.values(this.hass?.states||{}).filter(t=>t.entity_id?.startsWith("person.")).length,n=this._config?.favorites?.length||0,r=this._replacementCount(),l=this._getHiddenDeviceIds().size,h=!1===this._config?.settings?.hide_unavailable_entities_on_devices?this._t("settings.unavailable_shown"):this._t("settings.unavailable_hidden"),p=!1===this._config?.settings?.hide_unavailable_entities?this._t("settings.unavailable_shown"):this._t("settings.unavailable_hidden"),g=bt(this._config?.areas_display),_=xt.filter(t=>$t(this._config?.settings,t)).length;return[{page:"dashboard",group:"general",icon:"mdi:view-dashboard-edit",title:this._t("settings.dashboard"),description:this._t("settings.dashboard_description"),summary:[this._dashboardTitle||this._t("settings.current_dashboard")]},{page:"home",group:"general",icon:"mdi:home-edit-outline",title:this._t("settings.home_page"),description:this._t("settings.home_page_description"),summary:[this._tp("settings.section_count",e),this._t("settings.house_cards",{visible:i,total:Jt.length}),this._tp("common.favorite",n)]},{page:"favorites",group:"content",icon:"mdi:star-outline",title:this._t("favorites.title"),description:this._t("settings.favorites_page_description"),summary:[this._tp("common.favorite",n),this._t(!1===this._config?.settings?.show_suggested_favorites?"settings.favorite_suggestions_off":"settings.favorite_suggestions_on")]},{page:"header",group:"content",icon:"mdi:card-account-details-star-outline",title:this._t("settings.header_status"),description:this._t("settings.header_status_description"),summary:[!1===this._config?.settings?.show_notifications?this._t("settings.notifications_hidden"):this._t("settings.notifications_shown"),this._config?.settings?.alarm_entity_id?!1===this._config.settings.show_alarm?this._t("settings.alarm_hidden"):this._t("settings.alarm_selected"):this._t("settings.no_alarm_selected"),this._tp("notices.count",Rt(this._config?.settings?.notices).length)]},{page:"appearance",group:"content",icon:"mdi:palette-outline",title:this._t("settings.appearance"),description:this._t("settings.appearance_description"),summary:[this._t(`settings.tile_style_${te(this._config?.settings)}`),...O(this._config?.settings?.holidays).map(t=>this._t(`holidays.${t}`))]},{page:"doorbell",group:"behavior",icon:"mdi:bell-ring-outline",title:this._t("doorbell.title"),description:this._t("doorbell.description"),summary:[this._tp("doorbell.count",C(this._config?.settings?.doorbells).length)]},{page:"controls",group:"behavior",icon:"mdi:gesture-tap-button",title:this._t("settings.controls_confirmations"),description:this._t("settings.controls_confirmations_description"),summary:[this._t("toggle"===wt(this._config?.settings)?"settings.tile_tap_summary_toggle":"settings.tile_tap_summary_more_info"),this._t("settings.controls_confirmations_summary",{count:_})]},{page:"people",group:"content",icon:"mdi:account-group-outline",title:this._t("settings.people"),description:this._t("settings.people_description"),summary:[this._tp("common.person",o)]},{page:"areas",group:"general",icon:"mdi:floor-plan",title:this._t("settings.areas"),description:this._t("settings.areas_description"),summary:[this._tp("common.area",t),this._t(`settings.area_order_${g}`),p]},{page:"devices",group:"general",icon:"mdi:format-list-bulleted-type",title:this._t("settings.devices_page"),description:this._t("settings.devices_page_description"),summary:[this._t("settings.types_visible",{visible:s-a,total:s}),this._t("settings.hidden_devices_count",{count:l}),this._tp("settings.hidden_entities_count",this._getDevicesPageHiddenEntityIds().size),h]},{page:"replacements",group:"content",icon:"mdi:puzzle-edit-outline",title:this._t("settings.blueprint_replacements"),description:this._t("settings.blueprint_replacements_description"),summary:[this._tp("common.active",r)]},{page:"permissions",group:"behavior",icon:"mdi:shield-account",title:this._t("settings.user_permissions"),description:this._t("settings.user_permissions_description"),summary:[this._config?.settings?.restrict_non_admin_ha_sidebar||this._config?.settings?.restrict_non_admin_dashboard_settings?this._t("settings.restrictions_enabled"):this._t("settings.default_access"),we(this._config?.settings)?this._tp("access.limited",we(this._config?.settings)):""]},{page:"support",group:"support",icon:"mdi:heart-outline",title:this._t("settings.support"),description:this._t("settings.support_description"),summary:[this._t("settings.optional")]},{page:"wall_tablet",group:"device",icon:"mdi:tablet-dashboard",title:this._t("kiosk.title"),description:this._t("kiosk.description"),summary:[c(d(window.location.pathname)).enabled?this._t("kiosk.summary_on"):this._t("kiosk.summary_off")]}]}_renderSettingsNavItem(t){return rt`
      <button
        class="settings-nav-item"
        type="button"
        data-settings-page=${t.page}
        style=${`--settings-item-color: ${Ke[t.group]};`}
        @click=${()=>this._openSettingsPage(t.page)}
      >
        <div class="settings-nav-icon">
          ${this._renderSettingsIcon(t.icon)}
        </div>
        <div class="settings-nav-copy">
          <div class="settings-nav-title">${t.title}</div>
          <div class="settings-nav-description">${t.description}</div>
          ${t.summary?.length?rt`
                <div class="settings-nav-summary">
                  ${t.summary.filter(Boolean).map(t=>rt`<span>${t}</span>`)}
                </div>
              `:nt}
        </div>
        ${this._renderSettingsIcon("mdi:chevron-right","settings-nav-chevron")}
      </button>
    `}_renderSettingsIcon(t,e=""){const i=Ye[t];return i?rt`
      <svg class=${e} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d=${i}></path>
      </svg>
    `:rt`<ha-icon class=${e} icon=${t}></ha-icon>`}updated(t){if(super.updated(t),t.has("_settingsPage")){this.dispatchEvent(new CustomEvent("dwains-dashboard-next-settings-page-changed",{detail:{page:this._settingsPage},bubbles:!0,composed:!0}));const e=t.get("_settingsPage");if(e){const t="overview"===this._settingsPage?`[data-settings-page="${e}"]`:".settings-detail-title";this.renderRoot.querySelector(t)?.focus()}}else if("home"===this._settingsPage&&t.has("_homeSettingsDetail")){const e=t.get("_homeSettingsDetail");if(e){const t="overview"===this._homeSettingsDetail||"house_information"===this._homeSettingsDetail&&("climate"===e||"outdoor_climate"===e)?`[data-home-settings-detail="${e}"]`:".settings-detail-title";this.renderRoot.querySelector(t)?.focus()}}}_openSettingsPage(t){this._settingsPage=t,this._favoritesReturnPage=void 0,Xe(t),this._closeInlinePickers()}_openFavoritesFrom(t,e){e?.stopPropagation(),this._openSettingsPage("favorites"),this._favoritesReturnPage=t}_renderManageFavoritesLink(t){return rt`
      <button class="link manage-favorites-link" type="button" @click=${e=>this._openFavoritesFrom(t,e)}>
        ${this._t("settings.manage_favorites")}
      </button>
    `}_closeInlinePickers(){this._showEntityPicker=!1,this._showWeatherPicker=!1,this._showAlarmPicker=!1,this._showHomeScenePicker=!1}_homeSettingsDetailHeader(){if("overview"===this._homeSettingsDetail)return;if("climate"===this._homeSettingsDetail)return{title:this._t("home.indoor_climate"),description:this._t("settings.home_climate_areas_description"),backLabel:this._t("home_section.devices.label")};if("outdoor_climate"===this._homeSettingsDetail)return{title:this._t("home.outdoor_climate"),description:this._t("settings.home_outdoor_climate_areas_description"),backLabel:this._t("home_section.devices.label")};const t="house_information"===this._homeSettingsDetail?"devices":this._homeSettingsDetail,e=ee[t];return{title:this._t(e.labelKey),description:this._t(e.descriptionKey),backLabel:this._t("settings.home_page")}}_renderSettingsDetailPage(t){const e=this._settingsOverviewItems().find(e=>e.page===t);if(!e)return this._renderSettingsOverview();const i="home"===t?this._homeSettingsDetailHeader():void 0,s="favorites"===t?this._favoritesReturnPage:void 0,a=s?this._settingsOverviewItems().find(t=>t.page===s):void 0,o=i?.title||e.title,n=i?.description||e.description;this._settingsDetailHeading={title:o,description:n};const r=i?.backLabel||a?.title||this._t("settings.all_settings"),d=i?this._backFromHomeSettingsDetail:s?()=>this._openSettingsPage(s):this._backToSettingsOverview;return rt`
      <div class="editor-container settings-detail-editor"
        style=${`--dd-settings-accent: ${Ke[e.group]};`}>
        <div class="settings-detail-toolbar">
          <button class="settings-back-button" type="button" @click=${d}>
            <ha-icon icon="mdi:arrow-left"></ha-icon>
            <span>${r}</span>
          </button>
          <div class="settings-detail-title" role="heading" aria-level="2" aria-label=${o} tabindex="-1">
            <span>${o}</span>
            <small>${n}</small>
          </div>
        </div>
        <div class="settings-detail-content ${"header"===t?"settings-page-header":""}">
          ${this._renderSettingsPageContent(t)}
        </div>
      </div>
    `}_renderSettingsPageContent(t){switch(t){case"dashboard":return this._renderDashboardSettingsPanel();case"home":return this._renderHomeLayoutSettingsPanel();case"header":return rt`
          ${this._renderTimeSettingsPanel()}
          ${this._renderNotificationSettingsPanel()}
          ${this._renderWeatherSettingsPanel()}
          ${this._renderAlarmSettingsPanel()}
          ${this._renderNoticesSettingsPanel()}
          ${this._renderStatusExcludedSettingsPanel()}
        `;case"appearance":return this._renderAppearanceSettings();case"doorbell":return this._renderSettingsPanel("mdi:bell-ring-outline",this._t("doorbell.title"),this._t("doorbell.description"),rt`<dwains-dashboard-next-doorbell-settings
            .hass=${this.hass}
            .settings=${this._config?.settings||{}}
            @dd-settings-patch=${this._handleSettingsPatch}
          ></dwains-dashboard-next-doorbell-settings>`);case"controls":return rt`
          ${this._renderTileTapSettingsPanel()}
          ${this._renderProtectedEntitiesPanels()}
          ${this._renderMasterActionConfirmationSettingsPanel()}
        `;case"devices":return this._renderEntityDisplaySettingsPanel();case"people":return this._renderPersonsSettingsPanel();case"areas":return this._renderAreasSettingsPanel();case"favorites":return this._renderFavoritesSettingsPanel();case"replacements":return this._renderReplacementsSettingsPanel();case"permissions":return rt`
          ${this._renderPermissionsSettingsPanel()}
          ${this._renderViewerAccessPanel()}
        `;case"support":return this._renderSupportSection();case"wall_tablet":return this._renderSettingsPanel("mdi:tablet-dashboard",this._t("kiosk.title"),this._t("kiosk.panel_description"),rt`<dwains-dashboard-next-wall-tablet-settings .hass=${this.hass} .settings=${this._config?.settings||{}}></dwains-dashboard-next-wall-tablet-settings>`);default:return nt}}_renderSettingsPanel(t,e,i,s){const a=this._settingsDetailHeading,o=e!==a?.title,n=Boolean(i)&&i!==a?.description;return rt`
      <section class="dd-settings-section" aria-label=${e}>
        ${o||n?rt`
          <div class="dd-settings-section-head">
            ${o?rt`
              <h3 class="dd-settings-section-title">
                <ha-icon icon=${t} aria-hidden="true"></ha-icon>
                <span>${e}</span>
              </h3>
            `:nt}
            ${n?rt`<p class="dd-settings-section-description">${i}</p>`:nt}
          </div>
        `:nt}
        <div class="dd-settings-section-content">${s}</div>
      </section>
    `}_renderTileTapSettingsPanel(){const t=wt(this._config?.settings),e=[{mode:"more-info",icon:"mdi:card-text-outline",title:this._t("settings.tile_tap_more_info"),description:this._t("settings.tile_tap_more_info_description")},{mode:"toggle",icon:"mdi:gesture-tap-hold",title:this._t("settings.tile_tap_toggle"),description:this._t("settings.tile_tap_toggle_description")}];return this._renderSettingsPanel("mdi:gesture-tap",this._t("settings.tile_tap_title"),this._t("settings.tile_tap_description"),rt`
        <div class="tile-tap-section">
          <div class="area-order-modes tile-tap-modes" role="radiogroup" aria-label=${this._t("settings.tile_tap_title")}>
            ${e.map(({mode:e,icon:i,title:s,description:a})=>rt`
              <button
                type="button"
                class="area-order-mode ${t===e?"selected":""}"
                role="radio"
                aria-checked=${t===e?"true":"false"}
                @click=${()=>this._setTileTapAction(e)}
              >
                <ha-icon .icon=${i}></ha-icon>
                <span>
                  <strong>${s}</strong>
                  <small>${a}</small>
                </span>
              </button>
            `)}
          </div>
        </div>
      `)}_patchSettings(t){if(!this._config)return;const e={...this._config.settings};for(const[i,s]of Object.entries(t))void 0===s?delete e[i]:e[i]=s;this._fireConfigChanged({...this._config,settings:e})}_renderEntityListSetting(t,e){const i=gt(this._config?.settings?.[t]);return rt`
      <dwains-dashboard-next-entity-list
        .hass=${this.hass}
        .value=${i}
        .entityFilter=${e.filter}
        .priority=${e.priority}
        .addLabel=${e.add}
        .emptyText=${e.empty}
        @dd-entities-changed=${e=>{e.stopPropagation(),this._patchSettings({[t]:e.detail.value.length?e.detail.value:void 0})}}
      ></dwains-dashboard-next-entity-list>
    `}_renderProtectedEntitiesPanels(){return rt`
      ${this._renderSettingsPanel("mdi:shield-lock-outline",this._t("guard.confirm_title"),this._t("guard.confirm_description"),this._renderEntityListSetting("confirm_entities",{filter:this._isControllable,add:this._t("settings.add_entity"),empty:this._t("guard.confirm_empty")}))}
      ${this._renderSettingsPanel("mdi:lock-outline",this._t("child_lock.title"),this._t("child_lock.entities_description"),this._renderEntityListSetting("child_lock_entities",{filter:this._isControllable,add:this._t("settings.add_entity"),empty:this._t("child_lock.entities_empty")}))}
    `}_renderNoticesSettingsPanel(){return this._renderSettingsPanel("mdi:message-badge-outline",this._t("notices.title"),this._t("notices.description"),rt`<dwains-dashboard-next-notices-settings
        .hass=${this.hass}
        .settings=${this._config?.settings||{}}
        @dd-settings-patch=${this._handleSettingsPatch}
      ></dwains-dashboard-next-notices-settings>`)}_renderStatusExcludedSettingsPanel(){return this._renderSettingsPanel("mdi:bell-off-outline",this._t("settings.status_excluded"),this._t("settings.status_excluded_description"),this._renderEntityListSetting("status_excluded_entities",{filter:this._isStatusEntity,priority:this._isLikelyAlert,add:this._t("settings.add_entity"),empty:this._t("settings.status_excluded_empty")}))}_renderViewerAccessPanel(){return this._renderSettingsPanel("mdi:eye-check-outline",this._t("access.title"),this._t("access.description"),rt`<dwains-dashboard-next-viewer-access-settings
        .hass=${this.hass}
        .settings=${this._config?.settings||{}}
        .areas=${ft(this._config?.areas||[],{...this._config?.areas_display,hidden:[]},Gt(this.hass))}
        @dd-settings-patch=${this._handleSettingsPatch}
      ></dwains-dashboard-next-viewer-access-settings>`)}_renderAppearanceSettings(){const t=te(this._config?.settings),e=O(this._config?.settings?.holidays);return rt`
      ${this._renderSettingsPanel("mdi:lightbulb-on-outline",this._t("settings.tile_style"),this._t("settings.tile_style_description"),rt`
          <div class="tile-style-options" role="radiogroup" aria-label=${this._t("settings.tile_style")}>
            ${ie.map(e=>rt`
              <button
                type="button"
                class="tile-style-option ${t===e?"selected":""}"
                role="radio"
                aria-checked=${t===e?"true":"false"}
                @click=${()=>this._patchSettings({tile_active_style:"tinted"===e?void 0:e})}
              >
                <span class="tile-style-sample sample-${e}" aria-hidden="true">
                  <span class="sample-tile is-on light"><i></i><b></b></span>
                  <span class="sample-tile is-on cover"><i></i><b></b></span>
                  <span class="sample-tile"><i></i><b></b></span>
                </span>
                <span class="tile-style-copy">
                  <strong>${this._t(`settings.tile_style_${e}`)}</strong>
                  <small>${this._t(`settings.tile_style_${e}_description`)}</small>
                </span>
              </button>
            `)}
          </div>
        `)}
      ${this._renderSettingsPanel("mdi:chart-line-variant",this._t("settings.sensor_tiles"),"",rt`
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:chart-line-variant",this._t("settings.sensor_graphs"),this._t("settings.sensor_graphs_description"),!0===this._config?.settings?.sensor_graphs,t=>{t.stopPropagation(),this._patchSettings({sensor_graphs:!!t.target.checked||void 0})})}
          </div>
        `)}
      ${this._renderSettingsPanel("mdi:string-lights",this._t("holidays.title"),this._t("holidays.description"),rt`
          <div class="dd-settings-list dd-settings-list-spaced">
            ${K.map(t=>this._renderToggleSetting("christmas"===t?"mdi:pine-tree":"mdi:party-popper",this._t(`holidays.${t}`),this._t(`holidays.${t}_description`),e.includes(t),i=>{i.stopPropagation();const s=i.target.checked,a=K.filter(i=>i===t?s:e.includes(i));this._patchSettings({holidays:a.length?a:void 0})},rt`
                <button class="link holiday-preview" type="button"
                  @click=${()=>U(t,d(window.location.pathname))}
                >${this._t("holidays.preview")}</button>
              `))}
          </div>
        `)}
    `}_renderHomeTodaySettings(){return rt`
      ${this._renderEntityListSetting("calendars",{filter:this._isCalendar,add:this._t("agenda.add_calendar"),empty:this._t("agenda.calendars_empty")})}
      <div class="dd-settings-list dd-settings-list-spaced today-settings-list">
        ${this._renderToggleSetting("mdi:format-list-checks",this._t("agenda.show_todos"),this._t("agenda.show_todos_description"),!1!==this._config?.settings?.today_todos,t=>{t.stopPropagation(),this._patchSettings({today_todos:!!t.target.checked&&void 0})},nt,!k(this._config?.settings,this.hass?.states).length)}
      </div>
    `}_setTileTapAction(t){if(!this._config||wt(this._config.settings)===t)return;const e={...this._config.settings};"toggle"===t?e.tile_tap_action="toggle":delete e.tile_tap_action,this._fireConfigChanged({...this._config,settings:e})}_renderMasterActionConfirmationSettingsPanel(){return this._renderSettingsPanel("mdi:gesture-tap-button",this._t("settings.master_confirmations"),this._t("settings.master_confirmations_description"),rt`
        <div class="master-confirmation-section">
          <div class="master-confirmation-note">
            <ha-icon icon="mdi:information-outline"></ha-icon>
            <span>${this._t("settings.master_confirmations_note")}</span>
          </div>
          <div class="master-confirmation-list">
            ${xt.map(t=>{const e=$t(this._config?.settings,t);return rt`
                <label
                  class="master-confirmation-row"
                  style=${`--master-confirmation-color: ${kt(t)};`}
                >
                  <span class="master-confirmation-icon">
                    <ha-icon icon=${St(t)}></ha-icon>
                  </span>
                  <span class="master-confirmation-copy">
                    <strong>${lt(this.hass,t)}</strong>
                    <small>${this._t(`settings.confirm_${t}_description`)}</small>
                  </span>
                  <span class="master-confirmation-control">
                    <span>${this._t(e?"settings.confirmation_required":"settings.runs_immediately")}</span>
                    <ha-switch
                      .checked=${e}
                      @change=${e=>this._toggleMasterActionConfirmation(t,e)}
                    ></ha-switch>
                  </span>
                </label>
              `})}
          </div>
        </div>
      `)}_renderSupportSection(){return rt`
      <div class="sponsoring-section">
        <div class="sponsoring-header">
          <ha-icon icon="mdi:heart"></ha-icon>
          <h3>${this._t("support.title")}</h3>
        </div>
        <p class="sponsoring-text">${this._t("support.description")}</p>

        <div class="sponsor-label">${this._t("support.donation")}</div>
        <div class="sponsor-chips">
          <a class="sponsor-chip" href="https://github.com/sponsors/dwainscheeren" target="_blank" rel="noopener noreferrer">
            <ha-icon icon="mdi:github"></ha-icon><span>${this._t("support.github")}</span>
          </a>
          <a class="sponsor-chip" href="https://www.paypal.me/dwainscheeren" target="_blank" rel="noopener noreferrer">
            <ha-icon icon="mdi:cash"></ha-icon><span>PayPal</span>
          </a>
          <a class="sponsor-chip" href="https://www.buymeacoffee.com/FAkYvrx" target="_blank" rel="noopener noreferrer">
            <ha-icon icon="mdi:coffee"></ha-icon><span>${this._t("support.buy_coffee")}</span>
          </a>
        </div>

        <div class="sponsor-divider"></div>

        <div class="sponsor-label">${this._t("support.shop_prompt")}</div>
        <a class="sponsor-chip primary" href="https://smarthomeshop.io/en" target="_blank" rel="noopener noreferrer">
          <ha-icon icon="mdi:shopping"></ha-icon><span>${this._t("support.visit_shop")}</span>
        </a>
      </div>
    `}_renderDashboardSettingsPanel(){return this._dashboardId?this._renderSettingsPanel("mdi:view-dashboard",this._t("settings.dashboard"),this._t("strategy.dashboard_desc"),rt`
        <div class="dashboard-settings">
          <div class="dd-field">
            <label>${this._t("strategy.name")}</label>
            <input
              class="dd-input"
              type="text"
              .value=${this._dashboardTitle}
              @input=${this._onDashboardTitleChanged}
              @change=${this._onDashboardTitleCommit}
            />
          </div>
          <ha-icon-picker
            .label=${this._t("strategy.sidebar_icon")}
            .value=${this._dashboardIcon}
            @value-changed=${this._onDashboardIconChanged}
          ></ha-icon-picker>
          <div class="setup-again">
            <span><strong>${this._t("setup.again")}</strong><small>${this._t("setup.again_description")}</small></span>
            <button class="home-custom-card-add" type="button" @click=${this._openSetup}>
              <ha-icon icon="mdi:home-heart"></ha-icon>
              ${this._t("setup.start")}
            </button>
          </div>
        </div>
      `):this._renderSettingsPanel("mdi:view-dashboard",this._t("settings.dashboard"),this._t("settings.default_dashboard_locked"),rt`<div class="empty-settings-card">${this._t("settings.open_instance")}</div>`)}_homeSectionDetail(t){return"devices"===t?"house_information":"cameras"===t?"cameras":"custom_cards"===t?"custom_cards":"scenes"===t?"scenes":"today"===t?"today":void 0}_openHomeSectionDetail(t){const e=this._homeSectionDetail(t);e&&(this._homeSettingsDetail=e,this._closeInlinePickers())}_renderHomeLayoutSettingsPanel(){if("climate"===this._homeSettingsDetail)return this._renderSettingsPanel("mdi:home-thermometer-outline",this._t("home.indoor_climate"),this._t("settings.home_climate_areas_description"),this._renderHomeClimateAreaSettings());if("outdoor_climate"===this._homeSettingsDetail)return this._renderSettingsPanel("mdi:sun-thermometer-outline",this._t("home.outdoor_climate"),this._t("settings.home_outdoor_climate_areas_description"),this._renderHomeOutdoorClimateAreaSettings());if("house_information"===this._homeSettingsDetail)return this._renderSettingsPanel("mdi:home-edit-outline",this._t("settings.house_information_cards"),this._t("settings.house_information_cards_description"),this._renderHomeInformationCardSettings());if("cameras"===this._homeSettingsDetail){const t=ee.cameras;return this._renderSettingsPanel(t.icon,this._t(t.labelKey),this._t(t.descriptionKey),this._renderHomeCameraSettings())}if("custom_cards"===this._homeSettingsDetail){const t=ee.custom_cards;return this._renderSettingsPanel(t.icon,this._t(t.labelKey),this._t(t.descriptionKey),this._renderHomeCustomCardsSettings())}if("scenes"===this._homeSettingsDetail){const t=ee.scenes;return this._renderSettingsPanel(t.icon,this._t(t.labelKey),this._t(t.descriptionKey),this._renderHomeScenesSettings())}if("today"===this._homeSettingsDetail){const t=ee.today;return this._renderSettingsPanel(t.icon,this._t(t.labelKey),this._t(t.descriptionKey),this._renderHomeTodaySettings())}return this._renderSettingsPanel("mdi:home-edit-outline",this._t("settings.home_layout"),this._t("settings.home_layout_description"),this._renderHomeSectionOrder())}_renderReplacementsSettingsPanel(){const t=this._replacementEntries();return this._renderSettingsPanel("mdi:puzzle-edit-outline",this._t("settings.blueprint_replacements"),this._t("settings.replace_description"),rt`
        <div class="replacement-section">
          <div class="replacement-summary">
            <div>
              <div class="replacement-count">${this._tp("common.active",this._replacementCount())}</div>
              <div class="replacement-help">${this._t("replacement.views_description")}</div>
            </div>
            <ha-button appearance="accent" @click=${()=>this._openReplacementManager()}>
              <ha-icon icon="mdi:plus"></ha-icon>
              ${this._t("replacement.assign")}
            </ha-button>
          </div>
          ${t.length?rt`
            <div class="home-info-card-list replacement-list">
              ${ht(t,t=>t.domain,({domain:t,assignment:e})=>{const i=!1!==e.enabled,s=lt(this.hass,t);return rt`
                    <div class="home-info-card-item ${i?"":"disabled"}">
                      <div class="home-section-icon"><ha-icon .icon=${St(t)}></ha-icon></div>
                      <div class="home-section-copy">
                        <div class="home-section-title">${s}</div>
                        <div class="home-section-description">
                          ${e.name}${e.version?` (v${e.version})`:""}
                        </div>
                      </div>
                      <div class="home-section-actions">
                        <ha-switch
                          .checked=${i}
                          aria-label=${this._t("replacement.enabled_label",{domain:s})}
                          title=${this._t("replacement.enabled_label",{domain:s})}
                          @change=${e=>this._setReplacementEnabled(t,e.target.checked)}
                        ></ha-switch>
                        <ha-icon-button
                          .label=${this._t("common.edit")}
                          .path=${q}
                          @click=${()=>this._openReplacementManager(t)}
                        ></ha-icon-button>
                        <ha-icon-button
                          .label=${this._t("common.delete")}
                          .path=${Z}
                          @click=${()=>this._removeReplacement(t)}
                        ></ha-icon-button>
                      </div>
                    </div>
                  `})}
            </div>
          `:rt`<div class="home-camera-settings-empty">${this._t("replacement.empty")}</div>`}
        </div>
      `)}_replacementEntries(){return pt(this._config?.blueprint_replacements).sort((t,e)=>lt(this.hass,t.domain).localeCompare(lt(this.hass,e.domain)))}_setReplacementEnabled(t,e){if(!this._config)return;const i=pt(this._config.blueprint_replacements).find(e=>e.domain===t)?.assignment;i&&this._fireConfigChanged({...this._config,blueprint_replacements:ct(this._config.blueprint_replacements,t,{...i,enabled:e})})}async _removeReplacement(t){const e=lt(this.hass,t);await Nt(this,{hass:this.hass,title:this._t("replacement.remove_confirm",{domain:e}),message:this._t("replacement.remove_message",{domain:e}),confirmLabel:this._t("common.delete"),destructive:!0})&&this._config&&this._fireConfigChanged({...this._config,blueprint_replacements:ct(this._config.blueprint_replacements,t,void 0)})}_renderFavoritesSettingsPanel(){return this._renderSettingsPanel("mdi:star",this._t("favorites.title"),this._t("settings.favorites_page_description"),rt`
        <div class="favorites-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:star-outline",this._t("settings.show_suggested_favorites"),this._t("settings.suggested_favorites_description"),!1!==this._config?.settings?.show_suggested_favorites,this._toggleSuggestedFavorites)}
          </div>
          <div class="entity-picker">
            <div class="entity-picker-header">
              <h4>${this._t("settings.selected_entities")}</h4>
              <ha-button appearance="outlined" size="s" @click=${this._addFavoriteEntity}>
                <svg slot="start" viewBox="0 0 24 24" width="20" height="20">
                  <path fill="currentColor" d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
                </svg>
                ${this._t("settings.add_entity")}
              </ha-button>
            </div>

            ${this._renderSelectedEntities()}

            ${this._showEntityPicker?this._renderEntityPicker():""}
          </div>
        </div>
      `)}_renderTimeSettingsPanel(){return this._renderSettingsPanel("mdi:clock-outline",this._t("settings.time_date"),this._t("settings.time_date_description"),rt`
        <div class="time-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:clock-outline",this._t("settings.show_time"),"",!1!==this._config?.settings?.show_time,this._toggleTimeDisplay)}
          </div>
        </div>
      `)}_renderNotificationSettingsPanel(){return this._renderSettingsPanel("mdi:bell-outline",this._t("home.notifications"),this._t("settings.notifications_description"),rt`
        <div class="notifications-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:bell-outline",this._t("settings.show_notifications"),"",!1!==this._config?.settings?.show_notifications,this._toggleNotificationsDisplay)}
          </div>
        </div>
      `)}_renderWeatherSettingsPanel(){return this._renderSettingsPanel("mdi:weather-cloudy",this._t("domain.weather"),this._t("settings.weather_description"),rt`
        <div class="weather-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:weather-cloudy",this._t("settings.show_weather"),"",!1!==this._config?.settings?.show_weather,this._toggleWeatherDisplay)}
          </div>

          ${!1!==this._config?.settings?.show_weather?rt`
            <div class="weather-picker">
              <div class="weather-picker-header">
                <h4>${this._t("settings.selected_weather")}</h4>
                <ha-button appearance="outlined" size="s" @click=${this._addWeatherEntity}>
                  <svg slot="start" viewBox="0 0 24 24" width="20" height="20">
                    <path fill="currentColor" d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
                  </svg>
                  ${this._t("settings.select_weather")}
                </ha-button>
              </div>

              ${this._renderSelectedWeatherEntity()}

              ${this._showWeatherPicker?this._renderWeatherPicker():""}
            </div>
          `:""}
        </div>
      `)}_renderAlarmSettingsPanel(){return this._renderSettingsPanel("mdi:shield-home-outline",this._t("domain.alarm_control_panel"),this._t("settings.alarm_description"),rt`
        <div class="alarm-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:shield-home-outline",this._t("settings.show_alarm"),this._t("settings.show_alarm_description"),Boolean(this._config?.settings?.alarm_entity_id)&&!1!==this._config?.settings?.show_alarm,this._toggleAlarmDisplay,nt,!this._config?.settings?.alarm_entity_id)}
          </div>
          <div class="alarm-picker">
            <div class="alarm-picker-header">
              <h4>${this._t("settings.selected_alarm")}</h4>
              <ha-button appearance="outlined" size="s" @click=${this._addAlarmEntity}>
                <svg slot="start" viewBox="0 0 24 24" width="20" height="20">
                  <path fill="currentColor" d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
                </svg>
                ${this._t("settings.select_alarm")}
              </ha-button>
            </div>

            ${this._renderSelectedAlarmEntity()}

            ${this._showAlarmPicker?this._renderAlarmPicker():""}
          </div>
        </div>
      `)}_renderToggleSetting(t,e,i,s,a,o=nt,n=!1){return rt`
      <div class="dd-setting-row">
        <span class="dd-setting-row-icon" aria-hidden="true"><ha-icon icon=${t}></ha-icon></span>
        <span class="dd-setting-row-copy">
          <strong>${e}</strong>
          ${i?rt`<small>${i}${o}</small>`:o}
        </span>
        <ha-switch .checked=${s} .disabled=${n} aria-label=${e} @change=${a}></ha-switch>
      </div>
    `}_renderEntityDisplaySettingsPanel(){return this._renderSettingsPanel("mdi:eye-off",this._t("settings.devices_page"),this._t("settings.devices_description"),rt`
        <div class="entity-display-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:eye-off-outline",this._t("settings.hide_unavailable_devices"),this._t("settings.hide_unavailable_devices_description"),!1!==this._config?.settings?.hide_unavailable_entities_on_devices,this._toggleHideUnavailableEntities)}
            ${this._renderToggleSetting("mdi:history",this._t("settings.show_new_devices"),this._t("settings.show_new_devices_description"),!1!==this._config?.settings?.show_recent_devices_panel,this._toggleRecentDevicesPanel)}
          </div>
          ${this._renderDeviceVisibilityTree()}
        </div>
      `)}_renderPermissionsSettingsPanel(){return this._renderSettingsPanel("mdi:shield-account",this._t("settings.user_permissions"),this._t("settings.permissions_description"),rt`
        <div class="entity-display-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:menu",this._t("settings.restrict_ha_menu"),this._t("settings.restrict_ha_menu_description"),!0===this._config?.settings?.restrict_non_admin_ha_sidebar,this._toggleRestrictNonAdminHaSidebar)}
            ${this._renderToggleSetting("mdi:pencil-off-outline",this._t("settings.restrict_editing"),this._t("settings.restrict_editing_description"),!0===this._config?.settings?.restrict_non_admin_dashboard_settings,this._toggleRestrictNonAdminDashboardSettings)}
          </div>
        </div>
      `)}_renderPersonsSettingsPanel(){return this._renderSettingsPanel("mdi:account-multiple",this._t("settings.people"),this._t("settings.people_page_description"),rt`
        <div class="persons-section">
          ${this._renderPersonsConfiguration()}
        </div>
      `)}_renderAreasSettingsPanel(){return this._renderSettingsPanel("mdi:floor-plan",this._t("settings.areas"),this._t("settings.areas_page_description"),rt`
        <div class="entity-display-section">
          <div class="dd-settings-list dd-settings-list-spaced">
            ${this._renderToggleSetting("mdi:eye-off-outline",this._t("settings.hide_unavailable_areas"),this._t("settings.hide_unavailable_areas_description"),!1!==this._config?.settings?.hide_unavailable_entities,this._toggleHideUnavailableAreaEntities)}
            ${this._renderToggleSetting("mdi:form-textbox",this._t("settings.use_entity_name_only"),this._t("settings.use_entity_name_only_description"),!0===this._config?.settings?.use_entity_name_only,this._toggleUseEntityNameOnly)}
            ${this._renderToggleSetting("mdi:format-text",this._t("settings.hide_area_name"),this._t("settings.hide_area_name_description"),Ct(this._config?.settings),this._toggleHideAreaName)}
            ${this._renderToggleSetting("mdi:flash-off",this._t("settings.hide_energy_sensors"),this._t("settings.hide_energy_sensors_description"),!0===this._config?.settings?.hide_energy_sensors_on_area_pages,this._toggleHideEnergySensors)}
            ${this._renderToggleSetting("mdi:thermostat",this._t("thermostat.setting_label"),this._t("thermostat.setting_description"),!1!==this._config?.settings?.show_area_thermostat,this._toggleAreaThermostat)}
            ${this._renderToggleSetting("mdi:star-outline",this._t("settings.show_area_favorites"),this._t("settings.show_area_favorites_description"),!1!==this._config?.settings?.show_area_favorites,this._toggleAreaFavorites,this._renderManageFavoritesLink("areas"))}
            ${this._renderToggleSetting("mdi:music-circle-outline",this._t("settings.show_area_now_playing"),this._t("settings.show_area_now_playing_description"),se(this._config?.settings),this._toggleAreaNowPlaying)}
          </div>
          ${this._renderAreasConfiguration()}
        </div>
      `)}_renderAreasConfiguration(){if(!this.hass||!this._config)return nt;const t=Object.values(this.hass.areas||{}),e=new Set(this._config.areas_display?.hidden||[]),i=bt(this._config.areas_display),s=ft(t,{...this._config.areas_display,hidden:[]},Gt(this.hass)),a=new Map(s.map(t=>[t.area_id,t])),o=this._previewOrder("areas",s.map(t=>t.area_id)).map(t=>a.get(t));return rt`
      <section class="area-order-settings" aria-labelledby="area-order-title">
        <div class="area-order-heading">
          <strong id="area-order-title">${this._t("settings.area_order_title")}</strong>
          <span>${this._t("settings.area_order_description")}</span>
        </div>
        <div class="area-order-modes" role="radiogroup" aria-label=${this._t("settings.area_order_title")}>
          ${[{mode:"home_assistant",icon:"mdi:home-assistant"},{mode:"custom",icon:"mdi:drag-vertical"},{mode:"alphabetical",icon:"mdi:sort-alphabetical-ascending"}].map(({mode:t,icon:e})=>rt`
            <button
              type="button"
              class="area-order-mode ${i===t?"selected":""}"
              role="radio"
              aria-checked=${i===t?"true":"false"}
              @click=${()=>this._setAreaSortMode(t)}
            >
              <ha-icon .icon=${e}></ha-icon>
              <span>
                <strong>${this._t(`settings.area_order_${t}`)}</strong>
                <small>${this._t(`settings.area_order_${t}_description`)}</small>
              </span>
            </button>
          `)}
        </div>
        ${"custom"===i?rt`
          <p class="area-order-hint">${this._t("settings.area_order_drag_hint")}</p>
        `:nt}
      </section>

      <div class="sortable-container ${"custom"===i?"is-custom-order":""} ${this._draggedAreaId?"dragging":""}">
        ${ht(o,t=>t.area_id,(t,s)=>{const a=e.has(t.area_id),n=this._draggedAreaId===t.area_id,r=this._dragOverIndex===s&&this._draggedAreaId&&this._draggedAreaId!==t.area_id;return rt`
              <div
                class="sortable-item ${a?"hidden":""} ${n?"dragging":""} ${r?"drag-over":""}"
                data-area-id="${t.area_id}"
                data-index="${s}"
                .draggable=${"custom"===i}
                @dragstart=${e=>"custom"===i&&this._handleAreaDragStart(e,t.area_id)}
                @dragend=${this._handleAreaDragEnd}
                @dragover=${t=>"custom"===i&&this._handleAreaDragOver(t,s)}
                @dragleave=${this._handleAreaDragLeave}
                @drop=${t=>"custom"===i&&this._handleAreaDrop(t,s)}
              >
                <div class="area-item">
                  <div class="handle ${"custom"!==i?"disabled":""}" aria-hidden="true">
                    <ha-svg-icon .path=${X}></ha-svg-icon>
                  </div>
                  ${t.icon?rt`
                    <ha-icon
                      .icon=${t.icon}
                      class="area-icon"
                    ></ha-icon>
                  `:nt}
                  <button
                    type="button"
                    class="area-name clickable"
                    aria-label=${`${this._t("common.edit")}: ${t.name}`}
                    @click=${()=>this._editArea(t.area_id)}
                  >
                    <span class="area-name-text">${t.name}</span>
                    <ha-icon icon="mdi:chevron-right" class="chevron" aria-hidden="true"></ha-icon>
                  </button>
                  <div class="area-actions">
                    ${"custom"===i?rt`
                      <ha-icon-button
                        .label=${this._t("settings.move_up")}
                        .path=${J}
                        .disabled=${0===s}
                        @click=${()=>this._moveArea(t.area_id,-1)}
                      ></ha-icon-button>
                      <ha-icon-button
                        .label=${this._t("settings.move_down")}
                        .path=${tt}
                        .disabled=${s===o.length-1}
                        @click=${()=>this._moveArea(t.area_id,1)}
                      ></ha-icon-button>
                    `:nt}
                    <ha-icon-button
                      .label=${this._t(a?"common.show":"common.hide")}
                      .path=${a?Y:Q}
                      @click=${()=>this._toggleAreaVisibility(t.area_id)}
                    ></ha-icon-button>
                  </div>
                </div>
              </div>
            `})}
      </div>
      <div class="settings-reset-row">
        <button
          class="home-layout-reset"
          type="button"
          ?disabled=${Ie(this._config.areas_display)}
          @click=${this._resetAreasConfiguration}
        >
          ${this._t("settings.reset_area_list")}
        </button>
      </div>
    `}_getAreaEditorCustomCards(){if(!this._config||!this._area)return[];const t=this._config.areas_options?.[this._area]?.custom_cards;return Array.isArray(t)?t.filter(t=>t?.id&&t?.card&&"object"==typeof t.card):[]}_areaCustomCardTitle(t){const e=t.card,i="string"==typeof e?.entity?e.entity:"",s=i?this.hass?.states?.[i]?.attributes?.friendly_name:void 0,a=String(e?.type||"card").replace(/^custom:/,"").replace(/-/g," ");return String(e?.title||e?.name||s||a)}_areaCustomCardSubtitle(t){return String(t.card?.type||"card").replace(/^custom:/,"")}_areaCustomCardPlacementIndex(t,e){const i=t.findIndex(t=>t.id===e.id);return i<0?0:t.slice(0,i).filter(t=>t.placement===e.placement).length}_domainCustomCardPlacementIndex(t,e){const i=`domain:${e}:`;if(!t.startsWith(i))return;const s=Number(t.slice(i.length));return Number.isFinite(s)&&s>=0?s:void 0}_getAreaEditorDomainCardsForSlot(t,e,i,s){const a=`domain:${e}:${i}`;return t.filter(t=>{if(t.placement===a)return!0;const o=this._domainCustomCardPlacementIndex(t.placement,e);return i===s&&void 0!==o&&o>s||i===s&&t.placement===`after:${e}`})}_areaEditorFreeSlotForCard(t,e,i){const s=/^ungrouped:(\d+)$/.exec(t.placement);if(s)return Math.min(e.length,Number(s[1]));const a=/^domain:([^:]+):(\d+)$/.exec(t.placement),o=/^after:(.+)$/.exec(t.placement),n=a?.[1]||o?.[1];if(!n||!yt.includes(n))return;const r=e.map((t,e)=>i.get(t)===n?e:-1).filter(t=>t>=0);if(!r.length)return e.length;if(o)return Math.min(e.length,r[r.length-1]+1);const d=Number(a?.[2]||0);return d<=0?r[0]:d>=r.length?Math.min(e.length,r[r.length-1]+1):r[d]}_getAreaEditorFreeCardsForSlot(t,e,i,s){return t.filter(t=>"top"!==t.placement&&"bottom"!==t.placement&&this._areaEditorFreeSlotForCard(t,i,s)===e)}_renderAreaCustomCardEditorRow(t){const e=this._getAreaEditorCustomCards(),i=this._areaCustomCardPlacementIndex(e,t),s=this._draggedAreaCustomCardId===t.id,a=this._dragOverAreaCustomCardTarget?.placement===t.placement&&this._dragOverAreaCustomCardTarget.index===i;return rt`
      <div
        class="sortable-item custom-card-item ${s?"dragging":""} ${a?"drag-over":""}"
        draggable="true"
        @dragstart=${e=>this._handleAreaCustomCardDragStart(e,t.id)}
        @dragend=${this._handleAreaCustomCardDragEnd}
        @dragover=${e=>this._handleAreaCustomCardDragOver(e,t.placement,i)}
        @drop=${e=>this._handleAreaCustomCardDrop(e,t.placement,i)}
      >
        <div class="entity-item">
          <div class="handle"><ha-svg-icon .path=${X}></ha-svg-icon></div>
          <span class="custom-card-icon"><ha-icon icon="mdi:cards-outline"></ha-icon></span>
          <span class="entity-name">
            ${this._areaCustomCardTitle(t)}
            <small>${this._t("layout.custom_cards")} · ${this._areaCustomCardSubtitle(t)}</small>
          </span>
          <span class="custom-card-badge">${this._t("layout.drag_card")}</span>
        </div>
      </div>
    `}_renderAreaCustomCardPlacement(t,e,i){const s=t.filter(t=>t.placement===e);if(!s.length&&!this._draggedAreaCustomCardId)return nt;const a=this._dragOverAreaCustomCardTarget?.placement===e&&this._dragOverAreaCustomCardTarget.index===s.length;return rt`
      <section
        class="area-custom-card-placement ${a?"drag-over":""}"
        @dragover=${t=>this._handleAreaCustomCardDragOver(t,e,s.length)}
        @drop=${t=>this._handleAreaCustomCardDrop(t,e,s.length)}
      >
        <div class="area-custom-card-placement-title">
          <ha-icon icon=${"top"===e?"mdi:format-vertical-align-top":"mdi:format-vertical-align-bottom"}></ha-icon>
          <span>${i}</span>
        </div>
        <div class="sortable-container area-custom-card-list">
          ${s.map(t=>this._renderAreaCustomCardEditorRow(t))}
          ${s.length?nt:rt`<span class="area-custom-card-empty">${this._t("layout.drag_card")}</span>`}
        </div>
      </section>
    `}_renderAreaCustomCardDropZone(t){if(!this._draggedAreaCustomCardId)return nt;const e=this._dragOverAreaCustomCardTarget?.placement===t;return rt`
      <div
        class="area-custom-card-drop-zone ${e?"drag-over":""}"
        @dragover=${e=>this._handleAreaCustomCardDragOver(e,t,Number.POSITIVE_INFINITY)}
        @drop=${e=>this._handleAreaCustomCardDrop(e,t,Number.POSITIVE_INFINITY)}
      >
        <ha-icon icon="mdi:cards-outline"></ha-icon>
        <span>${this._t("layout.drag_card")}</span>
      </div>
    `}_renderAreaEditor(){if(!this.hass||!this._config||!this._area)return nt;const t=this.hass.areas[this._area];if(!t)return nt;const e=this._areaEditorEntities(this._area),i=this._getAreaGroupedEntitiesWithoutFiltering(e,this.hass),s=this._config.areas_options?.[this._area]||{},a="ungrouped"===s.entity_layout?"ungrouped":"grouped",o=new Map;yt.forEach(t=>{(i[t]||[]).forEach(e=>o.set(e,t))});const n=yt.flatMap(t=>i[t]||[]),r=s.entity_order||[],d=this._sortEntityIds(n,r),c=this._previewOrder(this._entityDragList(Ze),d),l=this._getAreaEditorCustomCards(),h=this._sortAreaStrategyGroups(yt.filter(t=>(i[t]||[]).length>0||l.some(e=>e.placement===`after:${t}`||void 0!==this._domainCustomCardPlacementIndex(e.placement,t)))),p=this._previewOrder(`area-groups:${this._area}`,h);return rt`
      <div class="editor-container">
        <div class="toolbar">
          <ha-icon-button
            .path=${et}
            .label=${this._t("strategy.back")}
            @click=${()=>{this._area=void 0}}
          ></ha-icon-button>
          <h2>${t.name}</h2>
        </div>

        <div class="area-help">
          <ha-svg-icon .path=${it} class="area-help-icon"></ha-svg-icon>
          <div class="area-help-text">
            <p>
              ${this._t("settings.area_sensor_help_before")}
              <button class="link" @click=${this._editAreaRegistry}>${this._t("settings.edit_room")}</button>${this._t("settings.area_sensor_help_after")}
            </p>
            <p>
              ${this._t("settings.area_power_help")}
            </p>
          </div>
        </div>

        ${l.length||this._draggedAreaCustomCardId?rt`
          <section class="area-custom-cards-settings">
            <div class="area-entity-layout-copy">
              <strong>${this._t("layout.custom_cards")}</strong>
              <span>${this._t("settings.area_entity_order_hint")}</span>
            </div>
            ${this._renderAreaCustomCardPlacement(l,"top",this._t("layout.custom_cards_top"))}
          </section>
        `:nt}


        ${!0===this._config.settings?.hide_energy_sensors_on_area_pages?rt`
          <section class="area-entity-layout-settings area-energy-sensors-settings">
            <div class="dd-settings-list">
              ${this._renderToggleSetting("mdi:flash-outline",this._t("settings.area_show_energy_sensors"),this._t("settings.area_show_energy_sensors_description"),!0===s.show_energy_sensors,this._toggleAreaShowEnergySensors)}
            </div>
          </section>
        `:nt}

        <section class="area-entity-layout-settings">
          <div class="area-entity-layout-copy">
            <strong>${this._t("settings.area_entity_layout_title")}</strong>
            <span>${this._t("settings.area_entity_layout_description")}</span>
          </div>
          <div class="area-order-modes">
            <button
              class="area-order-mode ${"grouped"===a?"selected":""}"
              type="button"
              @click=${()=>this._setAreaEntityLayout("grouped",d,o)}
            >
              <ha-icon icon="mdi:format-list-group"></ha-icon>
              <span>
                <strong>${this._t("settings.area_entity_layout_grouped")}</strong>
                <small>${this._t("settings.area_entity_layout_grouped_description")}</small>
              </span>
            </button>
            <button
              class="area-order-mode ${"ungrouped"===a?"selected":""}"
              type="button"
              @click=${()=>this._setAreaEntityLayout("ungrouped")}
            >
              <ha-icon icon="mdi:sort-variant"></ha-icon>
              <span>
                <strong>${this._t("settings.area_entity_layout_ungrouped")}</strong>
                <small>${this._t("settings.area_entity_layout_ungrouped_description")}</small>
              </span>
            </button>
          </div>
        </section>

        ${"ungrouped"===a?rt`
          <ha-expansion-panel expanded outlined>
            <div slot="header">
              <ha-icon icon="mdi:sort-variant"></ha-icon>
              ${this._t("settings.area_entity_order")}
            </div>
            <p class="area-order-hint secondary">${this._t("settings.area_entity_order_hint")}</p>
            <div class="sortable-container dragging-enabled ${this._draggedEntityGroup===Ze?"dragging":""}">
              ${this._getAreaEditorFreeCardsForSlot(l,0,c,o).map(t=>this._renderAreaCustomCardEditorRow(t))}
              ${ht(c,t=>t,(e,i)=>{const a=this.hass.states[e],n=o.get(e)||"others",r=new Set(s.groups_options?.[n]?.hidden||[]).has(e),h=this._draggedEntityId===e&&this._draggedEntityGroup===Ze,p=this._dragOverEntityIndex===i&&this._draggedEntityGroup===Ze&&this._draggedEntityId&&this._draggedEntityId!==e;return rt`
                    <div
                      class="sortable-item ${r?"hidden":""} ${h?"dragging":""} ${p?"drag-over":""}"
                      draggable="true"
                      @dragstart=${t=>this._handleEntityDragStart(t,e,Ze)}
                      @dragend=${this._handleEntityDragEnd}
                      @dragover=${t=>this._handleAreaEditorDragOver(t,Ze,i)}
                      @dragleave=${this._handleEntityDragLeave}
                      @drop=${t=>this._handleAreaEditorDrop(t,Ze,i)}
                    >
                      <div class="entity-item">
                        <div class="handle"><ha-svg-icon .path=${X}></ha-svg-icon></div>
                        <ha-state-icon .stateObj=${a} class="entity-icon"></ha-state-icon>
                        <span class="entity-name">
                          ${this._areaEditorEntityName(e,t.name)}
                          <small>${this._getGroupTitle(n)}</small>
                        </span>
                        <div class="entity-order-buttons">
                          <ha-icon-button
                            .label=${this._t("settings.move_up")}
                            .path=${J}
                            .disabled=${0===i}
                            @click=${()=>this._moveUngroupedEntity(d,i,-1)}
                          ></ha-icon-button>
                          <ha-icon-button
                            .label=${this._t("settings.move_down")}
                            .path=${tt}
                            .disabled=${i===d.length-1}
                            @click=${()=>this._moveUngroupedEntity(d,i,1)}
                          ></ha-icon-button>
                        </div>
                        <ha-icon-button
                          .label=${r?this._t("common.show"):this._t("common.hide")}
                          .path=${r?Y:Q}
                          @click=${()=>this._toggleEntityVisibility(e,n)}
                        ></ha-icon-button>
                      </div>
                    </div>
                    ${this._getAreaEditorFreeCardsForSlot(l,i+1,c,o).map(t=>this._renderAreaCustomCardEditorRow(t))}
                  `})}
              ${this._renderAreaCustomCardDropZone(`ungrouped:${d.length}`)}
            </div>
          </ha-expansion-panel>
        `:ht(p,t=>t,(e,s)=>{const a=i[e]||[],o=this._config.areas_options?.[this._area]?.groups_options?.[e],n=new Set(o?.hidden||[]),r=o?.order||[],d=this._previewOrder(this._entityDragList(e),this._sortEntityIds(a,r)),c=ze(a,n),g=Le(a.length,c);return rt`
            <div
              class="area-entity-section ${"hidden"===g?"is-hidden":""} ${this._draggedEntitySection===e?"dragging":""} ${this._dragOverEntitySection===e?"drag-over":""}"
              @dragover=${t=>this._handleEntitySectionDragOver(t,e)}
              @drop=${t=>this._handleEntitySectionDrop(t,e,h)}
            >
              <ha-expansion-panel
                outlined
                .expanded=${!this._collapsedAreaGroups.has(e)}
                @expanded-changed=${t=>this._handleAreaGroupExpandedChanged(t,e)}
              >
                <div slot="header" class="area-entity-section-header">
                  <ha-icon icon=${Et[e]}></ha-icon>
                  <span class="area-entity-section-title">
                    ${this._getGroupTitle(e)}
                    ${"visible"!==g?rt`
                      <small>${this._t("settings.visible_count",{visible:a.length-c,total:a.length})}</small>
                    `:nt}
                  </span>
                  <span class="area-entity-section-actions">
                    ${a.length?this._renderVisibilityButton(g,je(g)?this._t("settings.hide_group"):this._t("settings.show_group"),()=>this._setAreaEntityGroupHidden(e,a,je(g))):nt}
                    <ha-icon-button
                      .label=${this._t("settings.move_up")}
                      .path=${J}
                      .disabled=${0===s}
                      @click=${t=>this._moveEntitySection(t,h,s,-1)}
                    ></ha-icon-button>
                    <ha-icon-button
                      .label=${this._t("settings.move_down")}
                      .path=${tt}
                      .disabled=${s===p.length-1}
                      @click=${t=>this._moveEntitySection(t,h,s,1)}
                    ></ha-icon-button>
                    <button
                      class="area-entity-section-handle"
                      type="button"
                      draggable="true"
                      title=${this._t("layout.drag_group")}
                      aria-label=${this._t("layout.drag_group")}
                      @click=${t=>t.stopPropagation()}
                      @dragstart=${t=>this._handleEntitySectionDragStart(t,e,h)}
                      @dragend=${this._handleEntitySectionDragEnd}
                    >
                      <ha-svg-icon .path=${X}></ha-svg-icon>
                    </button>
                  </span>
                </div>
                <div class="sortable-container ${this._draggedEntityGroup===e?"dragging":""}">
                ${this._getAreaEditorDomainCardsForSlot(l,e,0,d.length).map(t=>this._renderAreaCustomCardEditorRow(t))}
                ${ht(d,t=>t,(i,s)=>{const a=this.hass.states[i],o=n.has(i),r=this._draggedEntityId===i&&this._draggedEntityGroup===e,c=this._dragOverEntityIndex===s&&this._draggedEntityGroup===e&&this._draggedEntityId&&this._draggedEntityId!==i;return rt`
                      <div
                        class="sortable-item ${o?"hidden":""} ${r?"dragging":""} ${c?"drag-over":""}"
                        data-entity-id="${i}"
                        data-index="${s}"
                        draggable="true"
                        @dragstart=${t=>this._handleEntityDragStart(t,i,e)}
                        @dragend=${this._handleEntityDragEnd}
                        @dragover=${t=>this._handleAreaEditorDragOver(t,e,s)}
                        @dragleave=${this._handleEntityDragLeave}
                        @drop=${t=>this._handleAreaEditorDrop(t,e,s)}
                      >
                        <div class="entity-item">
                          <div class="handle">
                            <ha-svg-icon .path=${X}></ha-svg-icon>
                          </div>
                          <ha-state-icon
                            .stateObj=${a}
                            class="entity-icon"
                          ></ha-state-icon>
                          <span class="entity-name">
                            ${this._areaEditorEntityName(i,t.name)}
                          </span>
                          <ha-icon-button
                            .label=${o?this._t("common.show"):this._t("common.hide")}
                            .path=${o?Y:Q}
                            @click=${()=>this._toggleEntityVisibility(i,e)}
                          ></ha-icon-button>
                        </div>
                      </div>
                      ${this._getAreaEditorDomainCardsForSlot(l,e,s+1,d.length).map(t=>this._renderAreaCustomCardEditorRow(t))}
                    `})}
                  ${this._renderAreaCustomCardDropZone(`domain:${e}:${d.length}`)}
                </div>
              </ha-expansion-panel>
            </div>
          `})}
        ${l.length||this._draggedAreaCustomCardId?this._renderAreaCustomCardPlacement(l,"bottom",this._t("layout.custom_cards_bottom")):nt}
        <div class="settings-reset-row area-editor-reset-row">
          ${"grouped"===a?rt`
            <button
              class="home-layout-reset"
              type="button"
              title=${this._t("settings.apply_group_order_all_description")}
              ?disabled=${!this._areaGroupOrderChanged}
              @click=${this._applyAreaGroupOrderToAllAreas}
            >
              ${this._t("settings.apply_group_order_all")}
            </button>
          `:nt}
          <button
            class="home-layout-reset"
            type="button"
            ?disabled=${Ae(s)}
            @click=${this._resetAreaLayout}
          >
            ${this._t("settings.reset_room_layout")}
          </button>
        </div>
      </div>
    `}_areaEditorEntityName(t,e){const i=this.hass?.states?.[t]?.attributes?.friendly_name||t;return Dt(String(i),e,this._config?.settings,ye(this.hass)[t]?.name)}_getHomeSectionsOrder(){return Zt(this._config?.settings?.home_sections_order)}_getHiddenHomeSections(){return new Set(ae(this._config?.settings))}_getHiddenHomeInformationCards(){return new Set(oe(this._config?.settings?.home_information_cards_hidden))}_getHomeCameraSettings(){if(!this._config||!this.hass)return[];const t=ft(this._config.areas||[],this._config.areas_display,Gt(this.hass)),e=new Map(t.map(t=>[t.area_id,t])),i=new Map(t.map((t,e)=>[t.area_id,e])),s=new Map((this._config.devices||[]).map(t=>[t.device_id,t.area_id||""])),a=new Map((this._config.entities||[]).map(t=>[t.entity_id,t])),o=[...new Set([...(this._config.entities||[]).map(t=>t.entity_id),...Object.keys(this.hass.states||{})].filter(t=>t.startsWith("camera.")))].flatMap(t=>{const i=this.hass.states[t],o=ye(this.hass)[t],n=a.get(t);if(!i||o?.hidden_by||"diagnostic"===o?.entity_category||"config"===o?.entity_category)return[];const r=n?.device_id||o?.device_id||"",d=n?.area_id||o?.area_id||s.get(r)||"",c=e.get(d);return c?[{entityId:t,name:i.attributes?.friendly_name||o?.name||t,areaId:d,areaName:c.name,state:this.hass.formatEntityState(i)}]:[]});o.sort((t,e)=>(i.get(t.areaId)??Number.MAX_SAFE_INTEGER)-(i.get(e.areaId)??Number.MAX_SAFE_INTEGER)||t.name.localeCompare(e.name));const n=this._config.settings?.home_camera_order||[],r=new Map(n.map((t,e)=>[t,e]));return o.sort((t,e)=>{const i=r.get(t.entityId),s=r.get(e.entityId);return void 0!==i||void 0!==s?(i??Number.MAX_SAFE_INTEGER)-(s??Number.MAX_SAFE_INTEGER):0})}_setHomeCameraOrder(t){this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,home_camera_order:t}})}_moveHomeCamera(t,e){const i=this._getHomeCameraSettings().map(t=>t.entityId),s=i.indexOf(t),a=s+e;s<0||a<0||a>=i.length||([i[s],i[a]]=[i[a],i[s]],this._setHomeCameraOrder(i))}_toggleHomeCamera(t){if(!this._config)return;const e=new Set(this._config.settings?.home_cameras_hidden||[]);e.has(t)?e.delete(t):e.add(t),this._fireConfigChanged({...this._config,settings:{...this._config.settings,home_cameras_hidden:[...e]}})}_setHomeSectionsOrder(t){if(!this._config)return;const e={...this._config,settings:{...this._config.settings,home_sections_order:Zt(t),home_sections_hidden:[...this._getHiddenHomeSections()]}};this._fireConfigChanged(e)}_toggleHomeSectionEnabled(t){if(!this._config)return;const e=new Set(this._getHiddenHomeSections());e.has(t)?e.delete(t):e.add(t);const i={...this._config,settings:{...this._config.settings,home_sections_order:this._getHomeSectionsOrder(),home_sections_hidden:ne([...e])}};this._fireConfigChanged(i)}_moveHomeSection(t,e){const i=this._getHomeSectionsOrder(),s=i.indexOf(t),a=s+e;if(s<0||a<0||a>=i.length)return;const o=[...i];[o[s],o[a]]=[o[a],o[s]],this._setHomeSectionsOrder(o)}_toggleHomeInformationCardEnabled(t){if(!this._config)return;const e=new Set(this._getHiddenHomeInformationCards());e.has(t)?e.delete(t):e.add(t);const i={...this._config,settings:{...this._config.settings,home_information_cards_hidden:oe([...e])}};this._fireConfigChanged(i)}_renderHomeSectionOrder(){const t=this._previewOrder("home-sections",this._getHomeSectionsOrder()),e=this._getHiddenHomeSections();return rt`
      <div class="home-layout-section">
        <div class="home-section-list ${this._draggedHomeSection?"dragging":""}">
          ${ht(t,t=>t,(i,s)=>{const a=ee[i],o=!e.has(i),n=this._draggedHomeSection===i,r=this._dragOverHomeSectionIndex===s&&this._draggedHomeSection&&this._draggedHomeSection!==i,d=this._homeSectionDetail(i),c="favorites"===i,l=Boolean(d)||c,h=()=>c?this._openFavoritesFrom("home"):this._openHomeSectionDetail(i),p=this._t("action.entity_action",{action:this._t("sidebar.dashboard_settings"),name:this._t(a.labelKey)});return rt`
                <div
                  class="home-section-item ${o?"":"disabled"} ${l?"has-detail":""} ${n?"dragging":""} ${r?"drag-over":""}"
                  draggable="true"
                  data-section=${i}
                  data-index=${s}
                  @click=${()=>{l&&h()}}
                  @dragstart=${t=>this._handleHomeSectionDragStart(t,i)}
                  @dragend=${this._handleHomeSectionDragEnd}
                  @dragover=${t=>this._handleHomeSectionDragOver(t,s)}
                  @dragleave=${this._handleHomeSectionDragLeave}
                  @drop=${t=>this._handleHomeSectionDrop(t,s)}
                >
                  <div class="home-section-handle" @click=${t=>t.stopPropagation()}>
                    <ha-svg-icon .path=${X}></ha-svg-icon>
                  </div>
                  <div class="home-section-icon">
                    <ha-icon icon=${a.icon}></ha-icon>
                  </div>
                  <div class="home-section-copy">
                    <div class="home-section-title">${this._t(a.labelKey)}</div>
                    <div class="home-section-description">
                      ${this._t(a.descriptionKey)}
                      ${c?this._renderManageFavoritesLink("home"):nt}
                    </div>
                  </div>
                  ${l?rt`
                    <button
                      class="home-section-toggle home-section-detail-button"
                      type="button"
                      data-home-settings-detail=${d||"favorites"}
                      aria-label=${p}
                      title=${p}
                      @click=${t=>{t.stopPropagation(),h()}}
                    ><ha-svg-icon class="home-section-detail-chevron" .path=${R}></ha-svg-icon></button>
                  `:nt}
                  <div class="home-section-actions" @click=${t=>t.stopPropagation()}>
                    <button
                      class="home-section-toggle ${o?"enabled":""}"
                      type="button"
                      title=${o?this._t("settings.hide_section"):this._t("settings.show_section")}
                      aria-label=${o?this._t("settings.hide_section"):this._t("settings.show_section")}
                      aria-pressed=${o?"true":"false"}
                      @click=${()=>this._toggleHomeSectionEnabled(i)}
                    >
                      <ha-icon icon=${o?"mdi:eye-outline":"mdi:eye-off-outline"}></ha-icon>
                    </button>
                    <ha-icon-button
                      .label=${this._t("settings.move_up")}
                      .path=${J}
                      .disabled=${0===s}
                      @click=${()=>this._moveHomeSection(i,-1)}
                    ></ha-icon-button>
                    <ha-icon-button
                      .label=${this._t("settings.move_down")}
                      .path=${tt}
                      .disabled=${s===t.length-1}
                      @click=${()=>this._moveHomeSection(i,1)}
                    ></ha-icon-button>
                  </div>
                </div>
              `})}
        </div>
        <button class="home-layout-reset" type="button" @click=${this._resetHomeSectionsOrder}>
          ${this._t("settings.reset_layout")}
        </button>
      </div>
    `}_getHomeCustomCards(){const t=this._config?.home_custom_cards;return Array.isArray(t)?t.filter(t=>Boolean(t?.id)&&Boolean(t?.card)&&"object"==typeof t.card&&"string"==typeof t.card.type):[]}_createHomeCustomCardId(){return`home-card-${Date.now()}-${Math.random().toString(36).slice(2,8)}`}_homeCustomCardTitle(t){const e=t.card,i="string"==typeof e.entity?e.entity:"";return e.title||e.name||this.hass?.states?.[i]?.attributes?.friendly_name||i||e.type.replace(/^custom:/,"")}_homeCustomCardSubtitle(t){return t.card.type.replace(/^custom:/,"")}_updateHomeCustomCards(t){this._config&&this._fireConfigChanged({...this._config,home_custom_cards:t})}_addHomeCustomCard(){re(this,{areaName:this._t("home_section.custom_cards.label"),onSave:t=>{this._updateHomeCustomCards([...this._getHomeCustomCards(),{id:this._createHomeCustomCardId(),card:t}])}})}_editHomeCustomCard(t){const e=this._getHomeCustomCards(),i=e.find(e=>e.id===t);i&&re(this,{card:i.card,areaName:this._t("home_section.custom_cards.label"),onSave:i=>{this._updateHomeCustomCards(e.map(e=>e.id===t?{...e,card:i}:e))}})}async _deleteHomeCustomCard(t){await Nt(this,{hass:this.hass,title:this._t("layout.delete_card_confirm"),message:this._t("layout.delete_card_message"),confirmLabel:this._t("common.delete"),destructive:!0})&&this._updateHomeCustomCards(this._getHomeCustomCards().filter(e=>e.id!==t))}_moveHomeCustomCard(t,e){const i=this._getHomeCustomCards(),s=i.findIndex(e=>e.id===t),a=s+e;if(s<0||a<0||a>=i.length)return;const o=[...i];[o[s],o[a]]=[o[a],o[s]],this._updateHomeCustomCards(o)}_renderHomeCustomCardsSettings(){const t=this._getHomeCustomCards();return rt`
      <div class="home-info-card-section home-custom-card-settings-section">
        <div class="home-info-card-header">
          <div>
            <h4>${this._t("settings.home_custom_cards")}</h4>
            <p>${this._t("settings.home_custom_cards_description")}</p>
          </div>
          <button class="home-custom-card-add" type="button" @click=${this._addHomeCustomCard}>
            <ha-icon icon="mdi:plus"></ha-icon>
            ${this._t("settings.add_home_card")}
          </button>
        </div>
        ${t.length?rt`
          <div class="home-custom-card-settings-list">
            ${ht(t,t=>t.id,(e,i)=>rt`
                <div class="home-info-card-item home-custom-card-settings-item">
                  <div class="home-section-icon"><ha-icon icon="mdi:cards-outline"></ha-icon></div>
                  <div class="home-section-copy">
                    <div class="home-section-title">${this._homeCustomCardTitle(e)}</div>
                    <div class="home-section-description">${this._homeCustomCardSubtitle(e)}</div>
                  </div>
                  <div class="home-section-actions">
                    <ha-icon-button
                      .label=${this._t("settings.move_up")}
                      .path=${J}
                      .disabled=${0===i}
                      @click=${()=>this._moveHomeCustomCard(e.id,-1)}
                    ></ha-icon-button>
                    <ha-icon-button
                      .label=${this._t("settings.move_down")}
                      .path=${tt}
                      .disabled=${i===t.length-1}
                      @click=${()=>this._moveHomeCustomCard(e.id,1)}
                    ></ha-icon-button>
                    <ha-icon-button
                      .label=${this._t("common.edit")}
                      .path=${q}
                      @click=${()=>this._editHomeCustomCard(e.id)}
                    ></ha-icon-button>
                    <ha-icon-button
                      .label=${this._t("common.delete")}
                      .path=${Z}
                      @click=${()=>this._deleteHomeCustomCard(e.id)}
                    ></ha-icon-button>
                  </div>
                </div>
              `)}
          </div>
        `:rt`
          <div class="home-camera-settings-empty">${this._t("settings.no_home_custom_cards")}</div>
        `}
      </div>
    `}_getExcludedHomeClimateAreas(){return new Set(this._config?.settings?.home_climate_excluded_areas||[])}_toggleHomeClimateArea(t,e){if(!this._config)return;const i=this._getExcludedHomeClimateAreas();e?i.delete(t):i.add(t),this._fireConfigChanged({...this._config,settings:{...this._config.settings,home_climate_excluded_areas:[...i]}})}_renderHomeClimateAreaSettings(){if(!this._config||!this.hass)return nt;const t=this._getExcludedHomeClimateAreas(),e=this._getHomeOutdoorClimateAreas(),i=new Set(this._config.areas_display?.hidden||[]),s=ft(this._config.areas||[],{...this._config.areas_display,hidden:[]},Gt(this.hass)).filter(t=>!i.has(t.area_id));return rt`
      <div class="home-info-card-section home-climate-area-settings">
        <div class="home-info-card-header"><div><h4>${this._t("settings.home_climate_areas_title")}</h4><p>${this._t("settings.home_climate_areas_description")}</p></div></div>
        <div class="home-info-card-list">
          ${s.map(i=>{const s=e.has(i.area_id),a=!s&&!t.has(i.area_id);return rt`
              <div class="home-info-card-item ${a?"enabled":"disabled"}">
                <div class="home-section-icon"><ha-icon icon=${i.icon||"mdi:floor-plan"}></ha-icon></div>
                <div class="home-section-copy">
                  <div class="home-section-title">${i.name}</div>
                  ${s?rt`<div class="home-section-description">${this._t("settings.home_climate_area_outdoor")}</div>`:nt}
                </div>
                <ha-switch
                  .checked=${a}
                  ?disabled=${s}
                  @change=${t=>this._toggleHomeClimateArea(i.area_id,t.target.checked)}
                ></ha-switch>
              </div>
            `})}
        </div>
      </div>
    `}_getHomeOutdoorClimateAreas(){return new Set(this._config?.settings?.home_outdoor_climate_areas||[])}_toggleHomeOutdoorClimateArea(t,e){if(!this._config)return;const i=this._getHomeOutdoorClimateAreas();e?i.add(t):i.delete(t),this._fireConfigChanged({...this._config,settings:{...this._config.settings,home_outdoor_climate_areas:[...i]}})}_renderHomeOutdoorClimateAreaSettings(){if(!this._config||!this.hass)return nt;const t=this._getHomeOutdoorClimateAreas(),e=ft(this._config.areas||[],{...this._config.areas_display,hidden:[]},Gt(this.hass));return rt`
      <div class="home-info-card-section home-climate-area-settings">
        <div class="home-info-card-header"><div><h4>${this._t("settings.home_outdoor_climate_areas_title")}</h4><p>${this._t("settings.home_outdoor_climate_areas_description")}</p></div></div>
        <div class="home-info-card-list">
          ${e.map(e=>{const i=t.has(e.area_id);return rt`
            <div class="home-info-card-item ${i?"enabled":"disabled"}">
              <div class="home-section-icon"><ha-icon icon=${e.icon||"mdi:floor-plan"}></ha-icon></div>
              <div class="home-section-copy"><div class="home-section-title">${e.name}</div></div>
              <ha-switch .checked=${i} @change=${t=>this._toggleHomeOutdoorClimateArea(e.area_id,t.target.checked)}></ha-switch>
            </div>
          `})}
        </div>
      </div>
    `}_renderHomeInformationCardSettings(){const t=this._getHiddenHomeInformationCards(),e=Jt.filter(e=>!t.has(e)).length;return rt`
      <div class="home-info-card-section home-information-card-settings">
        <div class="home-info-card-header">
          <div>
            <h4>${this._t("settings.house_information_cards")}</h4>
            <p>${this._t("settings.house_information_cards_description")}</p>
          </div>
          <span>${this._t("settings.visible_count",{visible:e,total:Jt.length})}</span>
        </div>
        <div class="home-info-card-list">
          ${Jt.map(e=>{const i=de[e],s=!t.has(e),a="climate"===e||"outdoor_climate"===e?e:void 0,o=Boolean(a),n=this._t("action.entity_action",{action:this._t("sidebar.dashboard_settings"),name:this._t(i.labelKey)});return rt`
              <div
                class="home-info-card-item ${s?"enabled":"disabled"} ${o?"has-detail":""}"
                @click=${()=>{a&&(this._homeSettingsDetail=a)}}
              >
                <div class="home-section-icon"><ha-icon icon=${i.icon}></ha-icon></div>
                <div class="home-section-copy">
                  <div class="home-section-title">${this._t(i.labelKey)}</div>
                  <div class="home-section-description">${this._t(i.descriptionKey)}</div>
                </div>
                <div class="home-info-card-actions" @click=${t=>t.stopPropagation()}>
                  ${a?rt`
                    <button
                      class="home-section-toggle home-section-detail-button"
                      type="button"
                      data-home-settings-detail=${a}
                      aria-label=${n}
                      title=${n}
                      @click=${()=>{this._homeSettingsDetail=a}}
                    ><ha-svg-icon class="home-section-detail-chevron" .path=${R}></ha-svg-icon></button>
                  `:nt}
                  <button
                    class="home-section-toggle ${s?"enabled":""}"
                    type="button"
                    title=${s?this._t("settings.hide_section"):this._t("settings.show_section")}
                    aria-label=${s?this._t("settings.hide_section"):this._t("settings.show_section")}
                    aria-pressed=${s?"true":"false"}
                    @click=${()=>this._toggleHomeInformationCardEnabled(e)}
                  >
                    <ha-icon icon=${s?"mdi:eye-outline":"mdi:eye-off-outline"}></ha-icon>
                  </button>
                </div>
              </div>
            `})}
        </div>
      </div>
    `}_renderHomeCameraSettings(){const t=this._getHomeCameraSettings(),e=new Map(t.map(t=>[t.entityId,t])),i=this._previewOrder("home-cameras",t.map(t=>t.entityId)).map(t=>e.get(t)),s=new Set(this._config?.settings?.home_cameras_hidden||[]),a=i.filter(t=>!s.has(t.entityId)).length;return rt`
      <div class="home-info-card-section home-camera-settings-section">
        <div class="home-info-card-header">
          <div>
            <h4>${this._t("settings.home_camera_cards")}</h4>
            <p>${this._t("settings.home_camera_cards_description")}</p>
          </div>
          ${i.length?rt`<span>${this._t("settings.visible_count",{visible:a,total:i.length})}</span>`:nt}
        </div>
        ${i.length?rt`
          <div class="home-camera-settings-list ${this._draggedHomeCamera?"dragging":""}">
            ${ht(i,t=>t.entityId,(t,e)=>{const a=!s.has(t.entityId),o=["unavailable","unknown"].includes(String(this.hass?.states[t.entityId]?.state||"").toLowerCase()),n=this._draggedHomeCamera===t.entityId,r=this._dragOverHomeCameraIndex===e&&!1===n&&Boolean(this._draggedHomeCamera);return rt`
                  <div
                    class="home-section-item home-camera-settings-item ${a?"":"disabled"} ${n?"dragging":""} ${r?"drag-over":""}"
                    draggable="true"
                    @dragstart=${e=>this._handleHomeCameraDragStart(e,t.entityId)}
                    @dragend=${this._handleHomeCameraDragEnd}
                    @dragover=${t=>this._handleHomeCameraDragOver(t,e)}
                    @dragleave=${this._handleHomeCameraDragLeave}
                    @drop=${t=>this._handleHomeCameraDrop(t,e)}
                  >
                    <div class="home-section-handle"><ha-svg-icon .path=${X}></ha-svg-icon></div>
                    <div class="home-section-icon"><ha-icon icon="mdi:cctv"></ha-icon></div>
                    <div class="home-section-copy">
                      <div class="home-section-title">${t.name}</div>
                      <div class="home-section-description">
                        ${t.areaName} · ${o?this._t("common.unavailable"):t.state}
                      </div>
                    </div>
                    <div class="home-section-actions">
                      <button
                        class="home-section-toggle ${a?"enabled":""}"
                        type="button"
                        title=${a?this._t("settings.hide_section"):this._t("settings.show_section")}
                        aria-label=${a?this._t("settings.hide_section"):this._t("settings.show_section")}
                        aria-pressed=${a?"true":"false"}
                        @click=${()=>this._toggleHomeCamera(t.entityId)}
                      >
                        <ha-icon icon=${a?"mdi:eye-outline":"mdi:eye-off-outline"}></ha-icon>
                      </button>
                      <ha-icon-button
                        .label=${this._t("settings.move_up")}
                        .path=${J}
                        .disabled=${0===e}
                        @click=${()=>this._moveHomeCamera(t.entityId,-1)}
                      ></ha-icon-button>
                      <ha-icon-button
                        .label=${this._t("settings.move_down")}
                        .path=${tt}
                        .disabled=${e===i.length-1}
                        @click=${()=>this._moveHomeCamera(t.entityId,1)}
                      ></ha-icon-button>
                    </div>
                  </div>
                `})}
          </div>
          <button class="home-layout-reset" type="button" @click=${this._resetHomeCameraSettings}>
            ${this._t("settings.reset_camera_cards")}
          </button>
        `:rt`<div class="home-camera-settings-empty">${this._t("settings.home_camera_cards_empty")}</div>`}
      </div>
    `}_getHomeScenes(){return ce(this._config?.settings?.home_scenes)}_setHomeScenes(t){this._config&&this._fireConfigChanged({...this._config,settings:{...this._config.settings,home_scenes:t}})}_homeSceneAreaName(t){if(!this.hass||!this._config)return;const e=Pt(this.hass,this._config,t);return e&&((this._config.areas||[]).find(t=>t.area_id===e)?.name||this.hass.areas?.[e]?.name)||void 0}_homeSceneName(t){return this.hass?.states[t]?.attributes?.friendly_name||ye(this.hass)[t]?.name||t}_homeSceneIcon(t){const e=le(t)||"scene";return ye(this.hass)[t]?.icon||this.hass?.states[t]?.attributes?.icon||St(e)}_homeSceneTypeLabel(t){return this._t("script"===le(t)?"scenes.type_script":"scenes.type_scene")}_addHomeScene(t){this._setHomeScenes(he(this._getHomeScenes(),t)),this._showHomeScenePicker=!1}_removeHomeScene(t){this._setHomeScenes(pe(this._getHomeScenes(),t))}_moveHomeScene(t,e){this._setHomeScenes(ge(this._getHomeScenes(),t,e))}_renderHomeScenesSettings(){const t=this._previewOrder("home-scenes",this._getHomeScenes());return rt`
      <div class="home-info-card-section home-scene-settings-section">
        <div class="home-info-card-header">
          <div>
            <h4>${this._t("scenes.settings_title")}</h4>
            ${t.length?rt`<p>${this._t("scenes.settings_help")}</p>`:nt}
          </div>
          <button class="home-custom-card-add" type="button" @click=${this._openHomeScenePicker}>
            <ha-icon icon="mdi:plus"></ha-icon>
            ${this._t("scenes.add")}
          </button>
        </div>
        ${t.length?rt`
          <div class="home-camera-settings-list ${this._draggedHomeScene?"dragging":""}">
            ${ht(t,t=>t,(e,i)=>{const s=this.hass?.states[e],a=this._homeSceneName(e),o=this._homeSceneAreaName(e),n=Boolean(s&&vt(s)),r=s?[this._homeSceneTypeLabel(e),o,n?this._t("common.unavailable"):""].filter(Boolean).join(" · "):`${this._t("scenes.missing")} · ${e}`,d=this._draggedHomeScene===e,c=this._dragOverHomeSceneIndex===i&&!d&&Boolean(this._draggedHomeScene);return rt`
                  <div
                    class="home-section-item home-scene-settings-item ${s&&!n?"":"disabled"} ${d?"dragging":""} ${c?"drag-over":""}"
                    draggable="true"
                    data-entity-id=${e}
                    @dragstart=${t=>this._handleHomeSceneDragStart(t,e)}
                    @dragend=${this._handleHomeSceneDragEnd}
                    @dragover=${t=>this._handleHomeSceneDragOver(t,i)}
                    @dragleave=${this._handleHomeSceneDragLeave}
                    @drop=${t=>this._handleHomeSceneDrop(t,i)}
                  >
                    <div class="home-section-handle"><ha-svg-icon .path=${X}></ha-svg-icon></div>
                    <div class="home-section-icon">
                      <ha-icon icon=${s?this._homeSceneIcon(e):"mdi:help-circle-outline"}></ha-icon>
                    </div>
                    <div class="home-section-copy">
                      <div class="home-section-title">${a}</div>
                      <div class="home-section-description">${r}</div>
                    </div>
                    <div class="home-section-actions">
                      <ha-icon-button
                        .label=${this._t("settings.move_up")}
                        .path=${J}
                        .disabled=${0===i}
                        @click=${()=>this._moveHomeScene(e,-1)}
                      ></ha-icon-button>
                      <ha-icon-button
                        .label=${this._t("settings.move_down")}
                        .path=${tt}
                        .disabled=${i===t.length-1}
                        @click=${()=>this._moveHomeScene(e,1)}
                      ></ha-icon-button>
                      <ha-icon-button
                        .label=${this._t("scenes.remove_named",{name:a})}
                        .path=${Z}
                        @click=${()=>this._removeHomeScene(e)}
                      ></ha-icon-button>
                    </div>
                  </div>
                `})}
          </div>
        `:rt`
          <div class="home-camera-settings-empty">${this._t("scenes.settings_empty")}</div>
        `}
        ${this._showHomeScenePicker?this._renderHomeScenePicker(t):nt}
      </div>
    `}_renderHomeScenePicker(t){const e=ye(this.hass),i=_e(this.hass?.states||{},e).map(t=>{const e={entityId:t,name:this._homeSceneName(t)},i=this._homeSceneAreaName(t);return i&&(e.areaName=i),e}),s=me(i,t,this._homeSceneSearch,Gt(this.hass));return rt`
      <div class="entity-picker-modal" @click=${t=>{t.target===t.currentTarget&&(this._showHomeScenePicker=!1)}}>
        <div class="entity-picker-content" role="dialog" aria-modal="true" aria-label=${this._t("scenes.picker_title")}>
          <div class="entity-picker-header">
            <h4>${this._t("scenes.picker_title")}</h4>
            <button
              class="close-button"
              type="button"
              title=${this._t("common.close")}
              aria-label=${this._t("common.close")}
              @click=${()=>this._showHomeScenePicker=!1}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
              </svg>
            </button>
          </div>

          <div class="entity-search">
            <input
              class="entity-search-input"
              type="search"
              placeholder=${this._t("scenes.search")}
              aria-label=${this._t("scenes.search")}
              .value=${this._homeSceneSearch}
              @input=${t=>this._homeSceneSearch=t.target.value}
            />
          </div>

          <div class="entity-list">
            ${ht(s,t=>t.entityId,t=>rt`
                <button type="button" class="entity-option home-scene-option" @click=${()=>this._addHomeScene(t.entityId)}>
                  <ha-icon class="entity-icon" icon=${this._homeSceneIcon(t.entityId)}></ha-icon>
                  <span class="entity-name">
                    <span class="home-scene-option-name">${t.name}</span>
                    <span class="home-scene-option-meta">
                      ${[this._homeSceneTypeLabel(t.entityId),t.areaName].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span class="entity-id">${t.entityId}</span>
                </button>
              `)}
            ${0===s.length?rt`
              <div class="entity-picker-hint empty">${this._t("scenes.no_results")}</div>
            `:nt}
          </div>
        </div>
      </div>
    `}_handleHomeSceneDragStart(t,e){this._draggedHomeScene=e,this._startDragPreview("home-scenes",this._getHomeScenes()),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e))}_handleHomeSceneDragOver(t,e){this._draggedHomeScene&&(t.preventDefault(),this._dragOverHomeSceneIndex=e,this._moveDragPreview("home-scenes",this._draggedHomeScene,e),t.dataTransfer&&(t.dataTransfer.dropEffect="move"))}_handleHomeSceneDrop(t,e){t.preventDefault();const i=this._draggedHomeScene;if(!i)return;this._moveDragPreview("home-scenes",i,e);const s=this._finishDragPreview("home-scenes",this._getHomeScenes());this._handleHomeSceneDragEnd(),s&&this._setHomeScenes(s)}_renderDeviceVisibilityTree(){const t=this._getDeviceVisibilityTree();if(!t.length)return rt`
        <div class="device-visibility-section">
          <div class="device-types-header">
            <div>
              <h4>${this._t("settings.devices_page_types")}</h4>
              <p>${this._t("settings.no_hidden_devices")}</p>
            </div>
          </div>
        </div>
      `;const e=this._getHiddenDeviceTypes(),i=t.filter(t=>!e.has(t.key)).length;return rt`
      <div class="device-visibility-section">
        <div class="device-types-header">
          <div>
            <h4>${this._t("settings.devices_page_types")}</h4>
            <p>${this._t("settings.devices_visibility_description")}</p>
          </div>
          <span>${this._t("settings.visible_count",{visible:i,total:t.length})}</span>
        </div>
        <div class="device-visibility-tree">
          ${ht(t,t=>t.key,t=>this._renderDeviceVisibilityType(t))}
        </div>
        <div class="settings-reset-row">
          <button
            class="home-layout-reset"
            type="button"
            ?disabled=${Oe(this._config?.settings,this._config?.device_admission)}
            @click=${this._resetDeviceVisibility}
          >
            ${this._t("settings.reset_devices_visibility")}
          </button>
        </div>
      </div>
    `}_renderDeviceVisibilityType(t){const e=this._getHiddenDeviceTypes().has(t.key),i=Fe(t.entityIds,this._getDevicesPageHiddenEntityIds()),s=e?"hidden":i,a=e?0:t.entityIds.length-ze(t.entityIds,this._getDeviceVisibilityHiddenEntities()),o=t.areas.length>0,n=o&&this._expandedDeviceTypes.has(t.key);return rt`
      <section
        class="device-visibility-type is-${s} ${n?"open":""}"
        style=${`--device-type-color: ${t.color};`}
      >
        <div class="device-visibility-type-row">
          <button
            class="device-visibility-type-toggle"
            type="button"
            aria-expanded=${o?n?"true":"false":nt}
            ?disabled=${!o}
            @click=${()=>this._toggleExpandedDeviceType(t.key)}
          >
            <span class="device-type-icon small"><ha-icon icon=${t.icon}></ha-icon></span>
            <span class="device-visibility-copy">
              <strong>${t.label}</strong>
              <small>${this._t("settings.visible_count",{visible:a,total:t.entityIds.length})}</small>
            </span>
            ${o?rt`
              <ha-icon class="device-visibility-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
            `:nt}
          </button>
          ${this._renderVisibilityButton(s,je(s)?this._t("settings.hide_type"):this._t("settings.show_type"),()=>this._toggleDeviceTypeVisibility(t,i))}
        </div>
        ${n?rt`
          <div class="device-visibility-areas">
            ${ht(t.areas,t=>t.areaId,i=>this._renderDeviceVisibilityArea(t,i,e))}
          </div>
        `:nt}
      </section>
    `}_renderDeviceVisibilityArea(t,e,i){const s=ze(e.entityIds,this._getDeviceVisibilityHiddenEntities()),a=Fe(e.entityIds,this._getDevicesPageHiddenEntityIds()),o=je(a);return rt`
      <section class="device-visibility-area ${i?"type-hidden":""}">
        <div class="device-visibility-area-header">
          <span class="device-visibility-copy">
            <strong>${e.areaName}</strong>
            <small>${this._t("settings.visible_count",{visible:e.entityIds.length-s,total:e.entityIds.length})}</small>
          </span>
          ${this._renderVisibilityButton(a,o?this._t("settings.hide_area"):this._t("settings.show_area"),()=>this._setDevicesPageEntitiesHidden(e.entityIds,o))}
        </div>
        ${ht(e.devices,i=>`${t.key}-${e.areaId}-${i.deviceId||""}`,i=>this._renderDeviceVisibilityDevice(t,e,i))}
      </section>
    `}_renderDeviceVisibilityDevice(t,e,i){const s=i.deviceId;return rt`
      <div class="device-visibility-device ${i.hidden?"device-hidden":""}">
        ${s?rt`
          <div class="device-visibility-device-row">
            <ha-icon class="device-visibility-device-icon" icon="mdi:devices" aria-hidden="true"></ha-icon>
            <span class="device-visibility-copy">
              <strong>${i.name}</strong>
              <small>${this._t(i.hidden?"settings.device_hidden_everywhere":"settings.device_visible_everywhere")}</small>
            </span>
            <ha-switch
              .checked=${!i.hidden}
              aria-label=${i.name}
              @change=${t=>this._setDeviceHidden(s,!t.target.checked)}
            ></ha-switch>
          </div>
        `:nt}
        <div class="device-visibility-entities">
          ${ht(i.entityIds,t=>t,s=>this._renderDeviceVisibilityEntity(t,e,s,i.hidden))}
        </div>
      </div>
    `}_renderDeviceVisibilityEntity(t,e,i,s){const a=this._getDevicesPageHiddenEntityIds().has(i),o=a||s?"hidden":"visible",n=this.hass?.states?.[i],r=String(n?.attributes?.friendly_name||i);return rt`
      <div class="device-visibility-entity is-${o}">
        ${n?rt`<ha-state-icon class="device-visibility-entity-icon" .hass=${this.hass} .stateObj=${n}></ha-state-icon>`:rt`<ha-icon class="device-visibility-entity-icon" icon=${t.icon}></ha-icon>`}
        <span class="device-visibility-entity-name" title=${r}>
          ${Dt(r,e.areaName,this._config?.settings,ye(this.hass)[i]?.name)}
        </span>
        ${s?rt`<span class="device-visibility-entity-note">${this._t("settings.hidden_with_device")}</span>`:this._renderVisibilityButton(o,a?this._t("common.show"):this._t("common.hide"),()=>this._setDevicesPageEntitiesHidden([i],!a))}
      </div>
    `}_toggleExpandedDeviceType(t){const e=new Set(this._expandedDeviceTypes);e.has(t)?e.delete(t):e.add(t),this._expandedDeviceTypes=e}_toggleDeviceTypeVisibility(t,e){this._getHiddenDeviceTypes().has(t.key)?this._setDeviceTypeVisible(t.key,!0):"hidden"===e?this._setDevicesPageEntitiesHidden(t.entityIds,!1):this._setDeviceTypeVisible(t.key,!1)}_getDevicesPageHiddenEntityIds(){return It(this._config)}_getDeviceVisibilityHiddenEntities(){return this._deviceVisibilityHiddenEntities(this._getDeviceVisibilityEntries(),this._config?.device_admission)}_setDevicesPageEntitiesHidden(t,e){this._config&&this._fireConfigChanged({...this._config,device_admission:{...this._config.device_admission,hidden_entities:Ne(this._config.device_admission?.hidden_entities,t,e).sort()}})}_getDeviceVisibilityEntries(){return this.hass&&this._config?this._deviceVisibilityEntries(this.hass.states,this._config,ye(this.hass)):[]}_getDeviceVisibilityTree(){return this.hass&&this._config?this._deviceVisibilityTree(this._getDeviceVisibilityEntries(),this._config,Gt(this.hass)):[]}_getAllDevicesById(){const t=new Map;return(this._config?.devices||[]).forEach(e=>{t.set(e.device_id,e)}),Object.values(this.hass?.devices||{}).forEach(e=>{e?.id&&!t.has(e.id)&&t.set(e.id,{device_id:e.id,name:e.name_by_user||e.name||e.id,area_id:e.area_id,created_at:e.created_at})}),t}_getHiddenDeviceIds(){return new Set((this._config?.device_admission?.hidden_devices||[]).filter(t=>"string"==typeof t&&t.length>0))}_setDeviceHidden(t,e){if(!this._config)return;const i=this._getHiddenDeviceIds();e?i.add(t):i.delete(t),this._fireConfigChanged({...this._config,device_admission:{...this._config.device_admission,hidden_devices:[...i].sort()}})}_getDeviceTypeOptions(){return this._getDeviceVisibilityTree().map(t=>({key:t.key,label:t.label,icon:t.icon,color:t.color,count:t.entityIds.length}))}_deviceTypeKeyForEntityId(t){const e=t.split(".")[0];if(e){if("binary_sensor"===e){const e=this.hass?.states?.[t]?.attributes?.device_class;return e?`binary_sensor.${e}`:"binary_sensor"}return e}}_deviceTypeName(t){return t.startsWith("binary_sensor.")?Ht(this.hass,t.slice(14)):lt(this.hass,t)}_deviceTypeIcon(t){return"person"===t?"mdi:account-group":t.startsWith("binary_sensor.")?At("binary_sensor",t.slice(14)):St(t)}_deviceTypeColor(t){return t.startsWith("binary_sensor.")?kt("binary_sensor",t.slice(14)):kt(t)}_getHiddenDeviceTypes(){return new Set((this._config?.settings?.hidden_device_types||[]).filter(t=>"string"==typeof t&&t.length>0))}_setDeviceTypeVisible(t,e){if(!this._config)return;const i=this._getHiddenDeviceTypes();e?i.delete(t):i.add(t);const s={...this._config,settings:{...this._config.settings,hidden_device_types:[...i].sort()}};this._fireConfigChanged(s)}_getGroupTitle(t){return{lights:"Lighting",climate:"Climate",media_players:"Media Players",covers:"Covers",security:"Security",motion:"Motion",actions:"Actions",others:"Sensors"}[t]||t}_sortEntityIds(t,e){const i=new Map(e.map((t,e)=>[t,e]));return[...t].sort((t,e)=>{const s=i.get(t),a=i.get(e);if(void 0!==s&&void 0!==a)return s-a;if(void 0!==s)return-1;if(void 0!==a)return 1;const o=this.hass?.states[t]?.attributes?.friendly_name||t,n=this.hass?.states[e]?.attributes?.friendly_name||e;return o.localeCompare(n,Gt(this.hass))})}_setAreaEntityLayout(t,e=[],i=new Map){if(!this._config||!this._area)return;const s=this._config.areas_options?.[this._area],a=(s?.custom_cards||[]).map(s=>{if("grouped"!==t||!s.placement.startsWith("ungrouped:"))return s;const a=Math.min(e.length,Math.max(0,Number(s.placement.slice(10))||0));if(a>=e.length)return{...s,placement:"bottom"};const o=e[a],n=o?i.get(o):void 0;if(!n)return{...s,placement:"bottom"};const r=e.slice(0,a).filter(t=>i.get(t)===n).length;return{...s,placement:`domain:${n}:${r}`}});this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[this._area]:{...s,entity_layout:t,custom_cards:a}}})}_saveUngroupedEntityOrder(t){this._config&&this._area&&this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[this._area]:{...this._config.areas_options?.[this._area],entity_order:t}}})}_moveUngroupedEntity(t,e,i){const s=e+i;if(s<0||s>=t.length)return;const a=[...t],[o]=a.splice(e,1);o&&(a.splice(s,0,o),this._saveUngroupedEntityOrder(a))}_configAreaEntities(t){const e=this._config;return(e?.entities||[]).filter(i=>Tt(e,i,t)).map(t=>({entity_id:t.entity_id}))}_getAreaGroupedEntitiesWithoutFiltering(t,e){const i={lights:[],climate:[],covers:[],media_players:[],security:[],motion:[],actions:[],others:[]};return t.forEach(t=>{const s=t.entity_id,a=s.split(".")[0],o=e.states[s];if(!o)return;const n=ye(e)[s];n?.hidden_by||"diagnostic"===n?.entity_category||"config"===n?.entity_category||("light"===a?i.lights.push(s):"climate"===a||"humidifier"===a||"water_heater"===a||"fan"===a?i.climate.push(s):"cover"===a||"binary_sensor"===a&&o?.attributes?.device_class&&["door","garage_door","window"].includes(o.attributes.device_class)?i.covers.push(s):"media_player"===a?i.media_players.push(s):"alarm_control_panel"===a||"lock"===a||"camera"===a?i.security.push(s):"binary_sensor"===a&&o?.attributes?.device_class&&["motion","occupancy","presence"].includes(o.attributes.device_class)?i.motion.push(s):"script"===a||"scene"===a||"automation"===a||"todo"===a?i.actions.push(s):"switch"!==a&&"button"!==a&&"input_boolean"!==a&&"vacuum"!==a&&"lawn_mower"!==a&&"valve"!==a&&"select"!==a&&"number"!==a&&"input_select"!==a&&"input_number"!==a&&"counter"!==a&&"timer"!==a&&"sensor"!==a||i.others.push(s))}),i}_previewOrder(t,e){const i=this._dragPreview;return i?.list===t&&ue(i.order,e)?[...i.order]:[...e]}_startDragPreview(t,e){this._dragPreview={list:t,order:[...e]}}_moveDragPreview(t,e,i){const s=this._dragPreview;if(!e||!s||s.list!==t)return;const a=ve(s.order,e,i);a!==s.order&&(this._dragPreview={list:t,order:a})}_finishDragPreview(t,e){const i=this._dragPreview;if(i?.list===t&&(this._dragPreview=void 0,ue(i.order,e)&&!fe(i.order,e)))return[...i.order]}_cancelDragPreview(t){this._dragPreview?.list===t&&(this._dragPreview=void 0)}_handleHomeSectionDragStart(t,e){this._draggedHomeSection=e,this._startDragPreview("home-sections",this._getHomeSectionsOrder()),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e))}_handleHomeSectionDragOver(t,e){t.preventDefault(),this._dragOverHomeSectionIndex=e,this._moveDragPreview("home-sections",this._draggedHomeSection,e),t.dataTransfer&&(t.dataTransfer.dropEffect="move")}_handleHomeSectionDrop(t,e){t.preventDefault();const i=this._draggedHomeSection;if(!i)return;this._moveDragPreview("home-sections",i,e);const s=this._finishDragPreview("home-sections",this._getHomeSectionsOrder());s&&this._setHomeSectionsOrder(s),this._handleHomeSectionDragEnd()}_handleHomeCameraDragStart(t,e){this._draggedHomeCamera=e,this._startDragPreview("home-cameras",this._getHomeCameraSettings().map(t=>t.entityId)),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e))}_handleHomeCameraDragOver(t,e){t.preventDefault(),this._dragOverHomeCameraIndex=e,this._moveDragPreview("home-cameras",this._draggedHomeCamera,e),t.dataTransfer&&(t.dataTransfer.dropEffect="move")}_handleHomeCameraDrop(t,e){t.preventDefault();const i=this._draggedHomeCamera;if(!i)return;this._moveDragPreview("home-cameras",i,e);const s=this._finishDragPreview("home-cameras",this._getHomeCameraSettings().map(t=>t.entityId));s&&this._setHomeCameraOrder(s),this._handleHomeCameraDragEnd()}_confirmReset(t,e){return Nt(this,{hass:this.hass,title:t,message:e,confirmLabel:this._t("settings.reset"),destructive:!0})}_setAreaSortMode(t){if(!this._config||!this.hass)return;const e=this._config.areas_display?.order||[],i=Object.values(this.hass.areas||{}).map(t=>t.area_id),s="custom"===t&&0===e.length?i:e;this._fireConfigChanged({...this._config,areas_display:{...this._config.areas_display,sort_mode:t,order:s}})}_sortedAreaIds(){return ft(Object.values(this.hass?.areas||{}),{...this._config?.areas_display,hidden:[]},Gt(this.hass)).map(t=>t.area_id)}_handleAreaDragStart(t,e){this._draggedAreaId=e,this._startDragPreview("areas",this._sortedAreaIds()),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e))}_handleAreaDragEnd(){this._draggedAreaId=void 0,this._dragOverIndex=void 0,this._cancelDragPreview("areas")}_handleAreaDragOver(t,e){t.preventDefault(),t.dataTransfer&&(t.dataTransfer.dropEffect="move"),this._dragOverIndex=e,this._moveDragPreview("areas",this._draggedAreaId,e)}_handleAreaDragLeave(t){t.target.classList.contains("sortable-item")&&(this._dragOverIndex=void 0)}_handleAreaDrop(t,e){if(t.preventDefault(),!this._draggedAreaId||!this._config||"custom"!==bt(this._config.areas_display))return;this._moveDragPreview("areas",this._draggedAreaId,e);const i=this._finishDragPreview("areas",this._sortedAreaIds());this._handleAreaDragEnd(),i&&this._fireConfigChanged({...this._config,areas_display:{...this._config.areas_display,order:i}})}_moveArea(t,e){if(!this._config||!this.hass||"custom"!==bt(this._config.areas_display))return;const i=ft(Object.values(this.hass.areas||{}),{...this._config.areas_display,hidden:[]},Gt(this.hass)),s=i.findIndex(e=>e.area_id===t),a=s+e;if(s<0||a<0||a>=i.length)return;const o=[...i],[n]=o.splice(s,1);n&&(o.splice(a,0,n),this._fireConfigChanged({...this._config,areas_display:{...this._config.areas_display,order:o.map(t=>t.area_id)}}))}_handleAreaCustomCardDragStart(t,e){this._draggedAreaCustomCardId=e,this._dragOverAreaCustomCardTarget=void 0,this._handleEntityDragEnd(),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",`custom-card:${e}`))}_handleAreaCustomCardDragOver(t,e,i){this._draggedAreaCustomCardId&&(t.preventDefault(),t.stopPropagation(),t.dataTransfer&&(t.dataTransfer.dropEffect="move"),this._dragOverAreaCustomCardTarget={placement:e,index:i})}_handleAreaCustomCardDrop(t,e,i){this._draggedAreaCustomCardId&&(t.preventDefault(),t.stopPropagation(),this._moveAreaEditorCustomCard(this._draggedAreaCustomCardId,e,i),this._handleAreaCustomCardDragEnd())}_moveAreaEditorCustomCard(t,e,i){if(!this._config||!this._area)return;const s=[...this._getAreaEditorCustomCards()],a=s.findIndex(e=>e.id===t);if(a<0)return;const o=s[a];if(!o)return;const n=s.slice(0,a).filter(t=>t.placement===o.placement).length,[r]=s.splice(a,1);if(!r)return;let d=i;r.placement===e&&n<i&&(d=Math.max(0,i-1)),r.placement=e;let c=0,l=s.length;for(let t=0;t<s.length;t+=1)if(s[t]?.placement===e){if(c>=d){l=t;break}c+=1}s.splice(l,0,r),this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[this._area]:{...this._config.areas_options?.[this._area],custom_cards:s}}})}_strategyGroupForOrderKey(t){return Ot(t)}_sortAreaStrategyGroups(t){const e=this._config?.areas_options?.[this._area||""]?.group_order||[];if(!e.length)return[...t];const i=[];e.forEach(t=>{const e=this._strategyGroupForOrderKey(t);i.includes(e)||i.push(e)});const s=new Map(i.map((t,e)=>[t,e]));return t.map((t,e)=>({group:t,fallbackIndex:e})).sort((t,e)=>{const i=s.get(t.group),a=s.get(e.group);return void 0!==i&&void 0!==a?i-a:void 0!==i?-1:void 0!==a?1:t.fallbackIndex-e.fallbackIndex}).map(({group:t})=>t)}_saveEntitySectionOrder(t){if(!this._config||!this._area)return;const e=[...t,...yt.filter(e=>!t.includes(e))],i=this._config.areas_options?.[this._area]?.group_order||[],s=new Map;i.forEach(t=>{const e=this._strategyGroupForOrderKey(t),i=s.get(e)||[];i.includes(t)||i.push(t),s.set(e,i)});const a=e.flatMap(t=>s.get(t)||[t]);this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[this._area]:{...this._config.areas_options?.[this._area],group_order:a}}}),this._areaGroupOrderChanged=!0}_handleEntitySectionDragStart(t,e,i){t.stopPropagation(),this._handleEntityDragEnd(),this._handleAreaCustomCardDragEnd(),this._draggedEntitySection=e,this._dragOverEntitySection=void 0,this._startDragPreview(`area-groups:${this._area}`,i),t.dataTransfer?.setData("text/plain",e),t.dataTransfer&&(t.dataTransfer.effectAllowed="move")}_handleEntitySectionDragOver(t,e){const i=this._draggedEntitySection;if(!i)return;t.preventDefault(),t.stopPropagation(),t.dataTransfer&&(t.dataTransfer.dropEffect="move"),this._dragOverEntitySection=e;const s=`area-groups:${this._area}`,a=this._dragPreview?.list===s?this._dragPreview.order.indexOf(e):-1;a>=0&&this._moveDragPreview(s,i,a)}_handleEntitySectionDrop(t,e,i){if(!this._draggedEntitySection)return;t.preventDefault(),t.stopPropagation(),this._handleEntitySectionDragOver(t,e);const s=this._finishDragPreview(`area-groups:${this._area}`,i);s&&this._saveEntitySectionOrder(s),this._handleEntitySectionDragEnd()}_moveEntitySection(t,e,i,s){t.preventDefault(),t.stopPropagation();const a=i+s;if(a<0||a>=e.length)return;const o=[...e],[n]=o.splice(i,1);n&&(o.splice(a,0,n),this._saveEntitySectionOrder(o))}_handleAreaEditorDragOver(t,e,i){if(this._draggedAreaCustomCardId){const s=e===Ze?`ungrouped:${i}`:`domain:${e}:${i}`;return void this._handleAreaCustomCardDragOver(t,s,Number.POSITIVE_INFINITY)}this._handleEntityDragOver(t,e,i)}_handleAreaEditorDrop(t,e,i){if(this._draggedAreaCustomCardId){const s=e===Ze?`ungrouped:${i}`:`domain:${e}:${i}`;return void this._handleAreaCustomCardDrop(t,s,Number.POSITIVE_INFINITY)}this._handleEntityDrop(t,e,i)}_entityDragList(t){return`entities:${this._area}:${t}`}_areaEditorEntities(t){const e=this._configAreaEntities(t),i=new Set(e.map(t=>t.entity_id)),s=ye(this.hass);return Object.values(this.hass?.states||{}).forEach(a=>{i.has(a.entity_id)||s[a.entity_id]?.area_id!==t||e.push({entity_id:a.entity_id})}),e}_sortedGroupEntities(t){if(!this._area||!this.hass)return[];const e=this._getAreaGroupedEntitiesWithoutFiltering(this._areaEditorEntities(this._area),this.hass),i=this._config?.areas_options?.[this._area];return t===Ze?this._sortEntityIds(yt.flatMap(t=>e[t]||[]),i?.entity_order||[]):this._sortEntityIds(e[t]||[],i?.groups_options?.[t]?.order||[])}_handleEntityDragStart(t,e,i){this._handleAreaCustomCardDragEnd(),this._draggedEntityId=e,this._draggedEntityGroup=i,this._startDragPreview(this._entityDragList(i),this._sortedGroupEntities(i)),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e))}_handleEntityDragEnd(){this._draggedEntityGroup&&this._cancelDragPreview(this._entityDragList(this._draggedEntityGroup)),this._draggedEntityId=void 0,this._draggedEntityGroup=void 0,this._dragOverEntityIndex=void 0}_handleEntityDragOver(t,e,i){t.preventDefault(),t.dataTransfer&&(t.dataTransfer.dropEffect="move"),this._draggedEntityGroup===e&&(this._dragOverEntityIndex=i,this._moveDragPreview(this._entityDragList(e),this._draggedEntityId,i))}_handleEntityDragLeave(t){t.target.classList.contains("sortable-item")&&(this._dragOverEntityIndex=void 0)}_handleEntityDrop(t,e,i){if(t.preventDefault(),!this._draggedEntityId||!this._config||!this._area||this._draggedEntityGroup!==e)return;const s=this._entityDragList(e);this._moveDragPreview(s,this._draggedEntityId,i);const a=this._finishDragPreview(s,this._sortedGroupEntities(e));if(this._handleEntityDragEnd(),!a)return;if(e===Ze)return void this._saveUngroupedEntityOrder(a);const o=this._config.areas_options?.[this._area];this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[this._area]:{...o,groups_options:{...o?.groups_options,[e]:{...o?.groups_options?.[e],order:a}}}}})}_toggleAreaVisibility(t){const e=[...this._config.areas_display?.hidden||[]],i=e.indexOf(t);-1===i?e.push(t):e.splice(i,1);const s={...this._config,areas_display:{...this._config.areas_display,hidden:e}};this._fireConfigChanged(s)}_toggleEntityVisibility(t,e){const i=[...this._config.areas_options?.[this._area]?.groups_options?.[e]?.hidden||[]],s=i.indexOf(t);-1===s?i.push(t):i.splice(s,1);const a={...this._config,areas_options:{...this._config.areas_options,[this._area]:{...this._config.areas_options?.[this._area],groups_options:{...this._config.areas_options?.[this._area]?.groups_options,[e]:{...this._config.areas_options?.[this._area]?.groups_options?.[e],hidden:i}}}}};this._fireConfigChanged(a)}_editArea(t){this._area=t,this._collapsedAreaGroups=new Set,this._areaGroupOrderChanged=!1}_handleAreaGroupExpandedChanged(t,e){if(t.target!==t.currentTarget)return;const i=!t.detail?.expanded;if(this._collapsedAreaGroups.has(e)===i)return;const s=new Set(this._collapsedAreaGroups);i?s.add(e):s.delete(e),this._collapsedAreaGroups=s}_setAreaEntityGroupHidden(t,e,i){if(!this._config||!this._area)return;const s=this._config.areas_options?.[this._area],a=s?.groups_options?.[t];this._fireConfigChanged({...this._config,areas_options:{...this._config.areas_options,[this._area]:{...s,groups_options:{...s?.groups_options,[t]:{...a,hidden:Me(a?.hidden,e,i)}}}}})}_visibilityIcon(t){return"hidden"===t?"mdi:eye-off-outline":"partial"===t?"mdi:eye-minus-outline":"mdi:eye-outline"}_renderVisibilityButton(t,e,i){return rt`
      <button
        class="visibility-button is-${t}"
        type="button"
        title=${e}
        aria-label=${e}
        aria-pressed=${"hidden"===t?"false":"true"}
        @click=${t=>{t.stopPropagation(),i()}}
        @keydown=${t=>t.stopPropagation()}
      >
        <ha-icon icon=${this._visibilityIcon(t)}></ha-icon>
      </button>
    `}_addFavoriteEntity(){this._showEntityPicker=!0,this._entitySearchFilter=""}_addWeatherEntity(){this._showWeatherPicker=!0,this._weatherSearchFilter=""}_addAlarmEntity(){this._showAlarmPicker=!0,this._alarmSearchFilter=""}_renderSelectedWeatherEntity(){const t=this._config?.settings?.weather_entity_id;if(!t)return rt`
        <div class="no-weather">
          <p>${this._t("settings.no_weather_fallback")}</p>
        </div>
      `;const e=this.hass?.states[t];return rt`
      <div class="selected-weather-entity" data-entity-id="${t}">
        <ha-state-icon
          .stateObj=${e}
          class="entity-icon"
        ></ha-state-icon>
        <span class="entity-name">${e?.attributes?.friendly_name||t}</span>
        <button
          class="remove-button"
          title=${this._t("common.remove")}
          @click=${()=>this._removeWeatherEntity()}
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
          </svg>
        </button>
      </div>
    `}_renderSelectedAlarmEntity(){const t=this._config?.settings?.alarm_entity_id;if(!t)return rt`
        <div class="no-alarm">
          <p>${this._t("settings.no_alarm")}</p>
        </div>
      `;const e=this.hass?.states[t];return rt`
      <div class="selected-alarm-entity" data-entity-id="${t}">
        <ha-state-icon
          .stateObj=${e}
          class="entity-icon"
        ></ha-state-icon>
        <span class="entity-name">${e?.attributes?.friendly_name||t}</span>
        <button
          class="remove-button"
          title=${this._t("common.remove")}
          @click=${()=>this._removeAlarmEntity()}
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
          </svg>
        </button>
      </div>
    `}_moveFavorite(t,e){if(!this._config)return;const i=[...this._config.favorites||[]],s=i.indexOf(t),a=s+e;s<0||a<0||a>=i.length||([i[s],i[a]]=[i[a],i[s]],this._fireConfigChanged({...this._config,favorites:i}))}_handleFavoriteDragStart(t,e){this._draggedFavoriteId=e,this._startDragPreview("favorites",this._config?.favorites||[]),t.dataTransfer&&(t.dataTransfer.effectAllowed="move",t.dataTransfer.setData("text/plain",e))}_handleFavoriteDragOver(t,e){this._draggedFavoriteId&&(t.preventDefault(),this._dragOverFavoriteIndex=e,this._moveDragPreview("favorites",this._draggedFavoriteId,e),t.dataTransfer&&(t.dataTransfer.dropEffect="move"))}_handleFavoriteDrop(t,e){if(t.preventDefault(),!this._draggedFavoriteId||!this._config)return;this._moveDragPreview("favorites",this._draggedFavoriteId,e);const i=this._finishDragPreview("favorites",this._config.favorites||[]);i&&this._fireConfigChanged({...this._config,favorites:i}),this._handleFavoriteDragEnd()}_renderSelectedEntities(){const t=this._previewOrder("favorites",this._config?.favorites||[]);return 0===t.length?rt`<div class="no-favorites"><p>${this._t("favorites.empty")}</p></div>`:rt`
      <div class="selected-entities">
        ${ht(t,t=>t,(e,i)=>{const s=this.hass?.states[e],a=s?.attributes?.friendly_name||e,o=this._draggedFavoriteId===e,n=this._dragOverFavoriteIndex===i&&Boolean(this._draggedFavoriteId)&&!o;return rt`
            <div
              class="selected-entity sortable-item ${o?"dragging":""} ${n?"drag-over":""}"
              data-entity-id=${e}
              draggable="true"
              @dragstart=${t=>this._handleFavoriteDragStart(t,e)}
              @dragend=${this._handleFavoriteDragEnd}
              @dragover=${t=>this._handleFavoriteDragOver(t,i)}
              @dragleave=${this._handleFavoriteDragLeave}
              @drop=${t=>this._handleFavoriteDrop(t,i)}
            >
              <span class="handle" aria-hidden="true"><ha-svg-icon .path=${X}></ha-svg-icon></span>
              <ha-state-icon .stateObj=${s} class="entity-icon"></ha-state-icon>
              <span class="entity-name">${a}</span>
              <span class="entity-order-buttons">
                <ha-icon-button
                  .label=${this._t("settings.move_up")}
                  .path=${J}
                  .disabled=${0===i}
                  @click=${()=>this._moveFavorite(e,-1)}
                ></ha-icon-button>
                <ha-icon-button
                  .label=${this._t("settings.move_down")}
                  .path=${tt}
                  .disabled=${i===t.length-1}
                  @click=${()=>this._moveFavorite(e,1)}
                ></ha-icon-button>
              </span>
              <ha-icon-button
                .label=${this._t("common.remove")}
                .path=${Z}
                @click=${()=>this._removeFavoriteEntity(e)}
              ></ha-icon-button>
            </div>
          `})}
      </div>
    `}_renderWeatherPicker(){const t=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("weather.")&&"unavailable"!==this.hass?.states[t]?.state).filter(t=>{if(!this._weatherSearchFilter)return!0;const e=this.hass?.states[t];return(e?.attributes?.friendly_name||t).toLowerCase().includes(this._weatherSearchFilter.toLowerCase())||t.toLowerCase().includes(this._weatherSearchFilter.toLowerCase())});return rt`
      <div class="entity-picker-modal">
        <div class="entity-picker-content">
          <div class="entity-picker-header">
            <h4>${this._t("settings.select_weather_title")}</h4>
            <button
              class="close-button"
              title=${this._t("common.close")}
              @click=${()=>this._showWeatherPicker=!1}
            >
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
              </svg>
            </button>
          </div>

          <div class="entity-search">
            <input
              class="entity-search-input"
              type="search"
              placeholder=${this._t("settings.search_weather")}
              aria-label=${this._t("settings.search_weather")}
              .value=${this._weatherSearchFilter}
              @input=${t=>this._weatherSearchFilter=t.target.value}
            />
          </div>

          <div class="entity-list">
            ${ht(t.slice(0,20),t=>t,t=>{const e=this.hass?.states[t];return rt`
                  <button type="button" class="entity-option" @click=${()=>this._selectWeatherEntity(t)}>
                    <ha-state-icon
                      .stateObj=${e}
                      class="entity-icon"
                    ></ha-state-icon>
                    <span class="entity-name">${e?.attributes?.friendly_name||t}</span>
                    <span class="entity-id">${t}</span>
                  </button>
                `})}
          </div>
        </div>
      </div>
    `}_renderAlarmPicker(){const t=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("alarm_control_panel.")&&!ye(this.hass)[t]?.hidden_by).filter(t=>{if(!this._alarmSearchFilter)return!0;const e=this.hass?.states[t];return(e?.attributes?.friendly_name||t).toLowerCase().includes(this._alarmSearchFilter.toLowerCase())||t.toLowerCase().includes(this._alarmSearchFilter.toLowerCase())});return rt`
      <div class="entity-picker-modal">
        <div class="entity-picker-content">
          <div class="entity-picker-header">
            <h4>${this._t("settings.select_alarm_title")}</h4>
            <button
              class="close-button"
              title=${this._t("common.close")}
              @click=${()=>this._showAlarmPicker=!1}
            >
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
              </svg>
            </button>
          </div>

          <div class="entity-search">
            <input
              class="entity-search-input"
              type="search"
              placeholder=${this._t("settings.search_alarm")}
              aria-label=${this._t("settings.search_alarm")}
              .value=${this._alarmSearchFilter}
              @input=${t=>this._alarmSearchFilter=t.target.value}
            />
          </div>

          <div class="entity-list">
            ${ht(t.slice(0,20),t=>t,t=>{const e=this.hass?.states[t];return rt`
                  <button type="button" class="entity-option" @click=${()=>this._selectAlarmEntity(t)}>
                    <ha-state-icon
                      .stateObj=${e}
                      class="entity-icon"
                    ></ha-state-icon>
                    <span class="entity-name">${e?.attributes?.friendly_name||t}</span>
                    <span class="entity-id">${t}</span>
                  </button>
                `})}
          </div>
        </div>
      </div>
    `}_renderEntityPicker(){const t=Object.keys(this.hass?.states||{}),e=this._entitySearchFilter.trim().toLocaleLowerCase(Gt(this.hass)),i=t.filter(t=>{if(!e)return!0;const i=this.hass?.states[t];return(i?.attributes?.friendly_name||t).toLocaleLowerCase(Gt(this.hass)).includes(e)||t.toLocaleLowerCase(Gt(this.hass)).includes(e)}).sort((t,e)=>{const i=this.hass?.states[t]?.attributes?.friendly_name||t,s=this.hass?.states[e]?.attributes?.friendly_name||e;return i.localeCompare(s,Gt(this.hass))}),s=this._config?.favorites||[],a=i.filter(t=>!s.includes(t)),o=e?a:a.slice(0,50);return rt`
      <div class="entity-picker-modal">
        <div class="entity-picker-content">
          <div class="entity-picker-header">
            <h4>${this._t("settings.select_entity_title")}</h4>
            <button
              class="close-button"
              title=${this._t("common.close")}
              @click=${()=>this._showEntityPicker=!1}
            >
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
              </svg>
            </button>
          </div>

          <div class="entity-search">
            <input
              class="entity-search-input"
              type="search"
              placeholder=${this._t("settings.search")}
              aria-label=${this._t("settings.search")}
              .value=${this._entitySearchFilter}
              @input=${t=>this._entitySearchFilter=t.target.value}
            />
          </div>

          <div class="entity-list">
            ${ht(o,t=>t,t=>{const e=this.hass?.states[t];return rt`
                  <button type="button" class="entity-option" @click=${()=>this._selectEntity(t)}>
                    <ha-state-icon
                      .stateObj=${e}
                      class="entity-icon"
                    ></ha-state-icon>
                    <span class="entity-name">${e?.attributes?.friendly_name||t}</span>
                    <span class="entity-id">${t}</span>
                  </button>
                `})}
            ${0===o.length?rt`
              <div class="entity-picker-hint empty">${this._t("settings.no_entities_found")}</div>
            `:nt}
            ${!e&&a.length>o.length?rt`
              <div class="entity-picker-hint">
                ${this._t("settings.entity_picker_limited",{count:o.length,total:a.length})}
              </div>
            `:nt}
          </div>
        </div>
      </div>
    `}_selectWeatherEntity(t){const e={...this._config,settings:{...this._config.settings,weather_entity_id:t}};this._fireConfigChanged(e),this._showWeatherPicker=!1}_selectAlarmEntity(t){const e=this._config.settings,i={...this._config,settings:{...e,alarm_entity_id:t,show_alarm:!e?.alarm_entity_id||e.show_alarm}};this._fireConfigChanged(i),this._showAlarmPicker=!1}_removeWeatherEntity(){const t={...this._config,settings:{...this._config.settings,weather_entity_id:void 0}};this._fireConfigChanged(t)}_removeAlarmEntity(){const t={...this._config,settings:{...this._config.settings,alarm_entity_id:void 0,show_alarm:!1}};this._fireConfigChanged(t)}_toggleTimeDisplay(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,show_time:e}};this._fireConfigChanged(i)}_toggleWeatherDisplay(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,show_weather:e}};this._fireConfigChanged(i)}_toggleNotificationsDisplay(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,show_notifications:e}};this._fireConfigChanged(i)}_toggleMasterActionConfirmation(t,e){const i=e.target,s={...this._config,settings:{...this._config.settings,master_action_confirmations:{...this._config.settings?.master_action_confirmations,[t]:Boolean(i.checked)}}};this._fireConfigChanged(s)}_toggleSuggestedFavorites(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,show_suggested_favorites:e}};this._fireConfigChanged(i)}_toggleHideUnavailableEntities(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,hide_unavailable_entities_on_devices:e}};this._fireConfigChanged(i)}_toggleHideUnavailableAreaEntities(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,hide_unavailable_entities:e}};this._fireConfigChanged(i)}_toggleAreaThermostat(t){const e=t.target,i={...this._config,settings:{...this._config.settings,show_area_thermostat:Boolean(e.checked)}};this._fireConfigChanged(i)}_toggleRecentDevicesPanel(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,show_recent_devices_panel:e}};this._fireConfigChanged(i)}_toggleRestrictNonAdminHaSidebar(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,restrict_non_admin_ha_sidebar:e}};this._fireConfigChanged(i)}_toggleRestrictNonAdminDashboardSettings(t){const e=t.target.checked,i={...this._config,settings:{...this._config.settings,restrict_non_admin_dashboard_settings:e}};this._fireConfigChanged(i)}_selectEntity(t){const e=[...this._config?.favorites||[]];if(!e.includes(t)){e.push(t);const i={...this._config,favorites:e};this._fireConfigChanged(i)}this._showEntityPicker=!1}_removeFavoriteEntity(t){const e=[...this._config?.favorites||[]],i=e.indexOf(t);if(i>-1){e.splice(i,1);const t={...this._config,favorites:e};this._fireConfigChanged(t)}}_renderPersonsConfiguration(){if(!this.hass?.states)return rt`<p>${this._t("settings.no_persons")}</p>`;const t=Object.keys(this.hass.states).filter(t=>t.startsWith("person.")).map(t=>{const e=this.hass.states[t];return{entity_id:t,state:e,friendly_name:e?.attributes?.friendly_name||t}}).sort((t,e)=>t.friendly_name.localeCompare(e.friendly_name));if(0===t.length)return rt`
        <div class="no-persons">
          <p>${this._t("settings.no_person_entities")}</p>
          <p style="font-size: 12px; color: var(--secondary-text-color);">
            ${this._t("settings.add_person_entities_hint")}
          </p>
        </div>
      `;const e=new Set(this._config?.settings?.hidden_persons||[]);return rt`
      <div class="persons-list">
        ${ht(t,t=>t.entity_id,t=>{const i=e.has(t.entity_id);return rt`
              <div class="person-item ${i?"hidden":""}">
                <ha-state-icon
                  .stateObj=${t.state}
                  class="person-icon"
                ></ha-state-icon>
                <span class="person-name">${t.friendly_name}</span>
                <span class="person-state ${"home"===t.state?.state?"home":"away"}">
                  ${"home"===t.state?.state?this._t("person.home"):this._t("person.away")}
                </span>
                <ha-icon-button
                  .label=${i?"Show":"Hide"}
                  .path=${i?Y:Q}
                  @click=${()=>this._togglePersonVisibility(t.entity_id)}
                ></ha-icon-button>
              </div>
            `})}
      </div>
    `}_togglePersonVisibility(t){const e=[...this._config?.settings?.hidden_persons||[]],i=e.indexOf(t);-1===i?e.push(t):e.splice(i,1);const s={...this._config,settings:{...this._config.settings,hidden_persons:e}};this._fireConfigChanged(s)}_editAreaRegistry(t){t.stopPropagation(),this._showToast(this._t("strategy.edit_area_alert"))}_showToast(t){st(this,"hass-notification",{message:t})}_openReplacementManager(t){this.hass&&this._config&&function(t,e,i,s){const a=document.querySelector("home-assistant")?.shadowRoot||document.body;let o=a.querySelector("dwains-dashboard-next-replacement-manager-dialog");o||(o=document.createElement("dwains-dashboard-next-replacement-manager-dialog"),a.appendChild(o)),o.hass=t,o.showDialog({config:e,onSave:i,initialDomain:s})}(this.hass,this._config,t=>{this._config&&(this._fireConfigChanged({...this._config,blueprint_replacements:t.blueprint_replacements||{}}),this.requestUpdate())},t)}_replacementCount(){return zt(this._config?.blueprint_replacements)}_fireConfigChanged(t){Xe(this._settingsPage),this._config={...this._config,...t};const e=Qt(this._config),i=new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0});this.dispatchEvent(i)}static get styles(){return at`:host{display:block;--dd-settings-content-width:940px}.tile-style-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.tile-style-option{padding:14px;display:flex;flex-direction:column;gap:12px;border:1px solid var(--divider-color);border-radius:14px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;text-align:start;cursor:pointer}.tile-style-option.selected{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color)}.tile-style-option:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.tile-style-copy{display:flex;flex-direction:column;gap:3px}.tile-style-copy strong{font-size:14px;font-weight:600}.tile-style-copy small{color:var(--secondary-text-color);font-size:13px;line-height:1.4}.tile-style-sample{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px;border-radius:10px;background:var(--primary-background-color)}.sample-tile{--sample:var(--secondary-text-color);height:64px;padding:9px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;border-radius:9px;background:var(--card-background-color)}.sample-tile.light{--sample:#e1a129}.sample-tile.cover{--sample:#1494aa}.sample-tile i{width:18px;height:18px;border-radius:6px;background:color-mix(in srgb,var(--sample) 45%,transparent)}.sample-tile b{width:74%;height:6px;border-radius:999px;background:color-mix(in srgb,var(--primary-text-color) 24%,transparent)}.sample-tinted .is-on{background:color-mix(in srgb,var(--sample) 15%,var(--card-background-color));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sample) 30%,transparent)}.sample-tinted .is-on i{background:var(--sample)}.sample-bold .is-on{background:color-mix(in srgb,var(--sample) 60%,#ffffff)}.sample-bold .is-on i{background:rgba(255,255,255,0.75)}.sample-bold .is-on b{background:rgba(20,23,29,0.6)}.holiday-preview{display:inline;margin-inline-start:6px;padding:0;border:0;background:transparent;color:var(--primary-color);font:inherit;cursor:pointer}.today-settings-list{margin-top:16px}.setup-again{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:18px;padding-top:18px;border-top:1px solid var(--divider-color)}.setup-again span{display:flex;flex-direction:column;gap:3px;flex:1 1 260px}.setup-again strong{font-size:14px;font-weight:500}.setup-again small{color:var(--secondary-text-color);font-size:13px;line-height:1.4}.editor-container{padding:16px}.dd-settings-section{min-width:0;margin-bottom:14px}.dd-settings-section-content{min-width:0}.dd-settings-section-head{display:grid;gap:4px;margin:0 16px 10px}.dd-settings-section-title{display:flex;align-items:center;gap:8px;margin:0;font-size:14px;font-weight:650;line-height:1.3;color:var(--primary-text-color)}.dd-settings-section-title ha-icon{--mdc-icon-size:18px;color:var(--dd-settings-accent,var(--primary-color))}.dd-settings-section-description{margin:0;color:var(--secondary-text-color);font-size:12px;line-height:1.4}.settings-page-header .dd-settings-section-head{margin:0;padding:12px 12px 0}.settings-page-header{overflow:hidden;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color)}.settings-page-header .dd-settings-section{margin:0}.settings-page-header .dd-settings-section + .dd-settings-section{border-top:1px solid var(--divider-color)}.settings-page-header .dd-settings-list{border:0;border-radius:0}.settings-page-header .dd-settings-list-spaced{margin-bottom:0}.settings-page-header .time-section,.settings-page-header .weather-section,.settings-page-header .alarm-section{padding:0}.settings-page-header .weather-picker,.settings-page-header .alarm-picker{box-sizing:border-box;width:100%;margin:0;padding:0 12px 12px}.settings-detail-editor .dd-setting-row-icon,.settings-detail-editor .home-section-icon,.settings-detail-editor .area-order-mode>ha-icon{color:var(--dd-settings-accent)}.settings-detail-editor .dd-setting-row-icon,.settings-detail-editor .home-section-icon{background:color-mix(in srgb,var(--dd-settings-accent) 10%,transparent)}.dd-settings-list{border:1px solid var(--divider-color);border-radius:10px;overflow:hidden;background:var(--card-background-color)}.dd-settings-list-spaced{margin-bottom:16px}.dd-setting-row{display:grid;grid-template-columns:36px minmax(0,1fr) auto;align-items:center;gap:10px;padding:12px;min-height:62px}.dd-setting-row + .dd-setting-row{border-top:1px solid var(--divider-color)}.dd-setting-row-icon{display:grid;place-items:center;width:36px;height:36px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);border-radius:9px}.dd-setting-row-icon ha-icon{--mdc-icon-size:20px}.dd-setting-row-copy{display:grid;min-width:0;gap:3px}.dd-setting-row-copy strong{font-size:14px;font-weight:650;line-height:1.3}.dd-setting-row-copy small{color:var(--secondary-text-color);font-size:12px;line-height:1.4}.dd-setting-row ha-switch{justify-self:end}.settings-detail-content .sortable-container{display:grid;gap:8px}.settings-detail-content .sortable-container>.sortable-item{border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color);box-shadow:0 4px 12px rgba(15,23,42,0.04);transition:border-color .16s ease,box-shadow .16s ease,opacity .16s ease,transform .16s ease}.settings-detail-content .sortable-container>.sortable-item.dragging{opacity:.5;transform:scale(.99)}.settings-detail-content .sortable-container>.sortable-item.drag-over{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color),0 8px 18px rgba(15,23,42,.08)}.settings-detail-content .sortable-container>.sortable-item.drag-over::before{content:none}.settings-detail-content ha-expansion-panel{display:block;margin-bottom:14px;border-radius:14px;overflow:hidden}.settings-nav-section{max-width:var(--dd-settings-content-width);margin:0 auto 22px}.settings-nav-section h3{margin:0 0 8px;padding:0 14px;color:var(--secondary-text-color);font-size:13px;font-weight:650;letter-spacing:0.01em}.settings-nav-list{overflow:hidden;border:1px solid var(--divider-color);border-radius:14px;background:var(--card-background-color)}.settings-nav-item{width:100%;min-height:72px;display:grid;grid-template-columns:44px minmax(0,1fr) 24px;align-items:center;gap:14px;padding:12px 16px;border:0;border-bottom:1px solid var(--divider-color);color:var(--primary-text-color);background:transparent;text-align:left;cursor:pointer;font:inherit}.settings-nav-item:last-child{border-bottom:0}.settings-nav-item:hover{background:color-mix(in srgb,var(--settings-item-color) 5%,transparent)}.settings-nav-item:focus-visible{outline:2px solid var(--primary-color);outline-offset:-3px}.settings-nav-icon{width:44px;height:44px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:var(--settings-item-color);background:color-mix(in srgb,var(--settings-item-color) 13%,var(--card-background-color))}.settings-nav-icon ha-icon,.settings-nav-icon svg{width:24px;height:24px;fill:currentColor;--mdc-icon-size:24px}.settings-nav-copy{min-width:0}.settings-nav-title{color:var(--primary-text-color);font-size:15px;font-weight:700;line-height:1.2}.settings-nav-description{margin-top:3px;color:var(--secondary-text-color);font-size:12px;line-height:1.35}.settings-nav-summary{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.settings-nav-summary span{max-width:100%;padding:4px 9px;border-radius:999px;color:var(--settings-item-color);background:color-mix(in srgb,var(--settings-item-color) 10%,transparent);font-size:12px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}.settings-version-footer{max-width:var(--dd-settings-content-width);margin:4px auto 0;padding:0 14px;color:var(--secondary-text-color);font-size:12px;line-height:1.4}.settings-version-footer strong{font-weight:700}.settings-nav-chevron{color:var(--secondary-text-color);width:22px;height:22px;fill:currentColor;--mdc-icon-size:22px}.settings-loading-shell{min-height:420px}.settings-nav-item-skeleton{pointer-events:none;cursor:default}.skeleton-block,.settings-skeleton-copy span,.settings-skeleton-copy small{position:relative;overflow:hidden;background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}.skeleton-block::after,.settings-skeleton-copy span::after,.settings-skeleton-copy small::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--card-background-color) 70%,transparent),transparent);animation:settings-skeleton-shimmer 1.2s ease-in-out infinite}.settings-skeleton-copy{display:flex;flex-direction:column;gap:8px}.settings-skeleton-copy span,.settings-skeleton-copy small{display:block;border-radius:999px}.settings-skeleton-copy span{width:180px;height:14px}.settings-skeleton-copy small{width:260px;max-width:100%;height:10px}@keyframes settings-skeleton-shimmer{to{transform:translateX(100%)}}.settings-detail-toolbar{max-width:var(--dd-settings-content-width);margin:0 auto 14px;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:12px;padding:12px 14px;border:1px solid color-mix(in srgb,var(--divider-color) 72%,transparent);border-radius:16px;background:color-mix(in srgb,var(--card-background-color) 96%,var(--primary-color));box-shadow:0 8px 22px rgba(15,23,42,0.05)}.settings-back-button{width:auto;min-width:0;height:36px;padding:0 12px 0 10px;border:0;border-radius:999px;display:inline-flex;align-items:center;gap:6px;justify-content:center;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 9%,transparent);box-shadow:none;cursor:pointer;font-size:13px;font-weight:800;line-height:1}.settings-back-button ha-icon{--mdc-icon-size:18px}.settings-back-button span{white-space:nowrap}.settings-detail-title{min-width:0;display:flex;flex-direction:column}.settings-detail-title span{color:var(--primary-text-color);font-size:18px;font-weight:700;line-height:1.2}.settings-detail-title small{margin-top:2px;color:var(--secondary-text-color);font-size:12px;line-height:1.35}.settings-detail-content{max-width:var(--dd-settings-content-width);margin:0 auto}.empty-settings-card{margin:0 16px 16px;padding:18px;border:1px dashed var(--divider-color);border-radius:10px;color:var(--secondary-text-color);background:var(--secondary-background-color);text-align:center}.dashboard-settings{display:flex;flex-direction:column;gap:16px;padding:4px 0 8px}.dashboard-settings ha-icon-picker{width:100%}@media (max-width:700px){.settings-nav-section,.settings-version-footer,.settings-detail-content,.settings-detail-toolbar{max-width:none}.settings-nav-item{grid-template-columns:40px minmax(0,1fr) 22px;gap:12px;min-height:72px;padding:12px}.settings-nav-icon{width:40px;height:40px}.settings-nav-summary{margin-top:6px}.settings-detail-toolbar{margin:0 0 12px;padding:10px 12px;border-radius:14px}.settings-detail-title span{font-size:17px}.settings-detail-title small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}.home-layout-section{display:grid;gap:18px;padding:0 16px 16px}.home-section-list,.home-info-card-list{display:grid;gap:8px}.home-section-item,.home-info-card-item{display:grid;grid-template-columns:32px 42px minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color);box-shadow:0 4px 12px rgba(15,23,42,0.04);transition:border-color 0.16s ease,box-shadow 0.16s ease,opacity 0.16s ease,transform 0.16s ease}.home-info-card-item{grid-template-columns:42px minmax(0,1fr) auto}.home-section-item.has-detail,.home-info-card-item.has-detail{cursor:pointer}.home-section-item.has-detail:hover,.home-info-card-item.has-detail:hover{border-color:color-mix(in srgb,var(--primary-color) 48%,var(--divider-color));background:color-mix(in srgb,var(--primary-color) 4%,var(--card-background-color))}.home-section-detail-chevron{width:20px;height:20px;flex:0 0 auto;color:var(--secondary-text-color)}.home-info-card-actions{display:inline-flex;align-items:center;gap:4px}.home-info-card-section{display:grid;gap:10px}.home-information-card-settings,.home-climate-area-settings{padding:0 16px 16px}.home-camera-settings-section{padding:0 16px 16px}.home-custom-card-settings-section{padding:0 16px 16px}.home-custom-card-settings-list{display:grid;gap:8px}.home-custom-card-add{min-height:36px;padding:8px 12px;border:0;border-radius:999px;display:inline-flex;align-items:center;gap:6px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);font:inherit;font-weight:800;cursor:pointer}.home-custom-card-add ha-icon{--mdc-icon-size:18px}.home-custom-card-settings-item .home-section-actions{align-items:center}.home-camera-settings-list{display:grid;gap:8px}.home-scene-settings-section{padding:0 16px 16px}.home-scene-settings-section .home-custom-card-add{flex:0 0 auto;white-space:nowrap}.home-scene-option .entity-name{min-width:0;display:flex;flex-direction:column;gap:2px}.home-scene-option-meta{color:var(--secondary-text-color);font-size:12px}.home-camera-settings-empty{padding:18px;border:1px dashed var(--divider-color);border-radius:10px;color:var(--secondary-text-color);background:var(--secondary-background-color);text-align:center}.home-info-card-header{display:flex;justify-content:space-between;align-items:end;gap:16px;padding:0 2px}.home-info-card-header h4{margin:0;font-size:15px;font-weight:800;color:var(--primary-text-color)}.home-info-card-header p{margin:4px 0 0;font-size:13px;line-height:1.35;color:var(--secondary-text-color)}.home-info-card-header span{flex:0 0 auto;font-size:12px;font-weight:800;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);border-radius:999px;padding:6px 10px}.home-section-item.dragging{opacity:0.5;transform:scale(0.99)}.home-section-item.drag-over{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color),0 8px 18px rgba(15,23,42,0.08)}.home-section-item.disabled,.home-info-card-item.disabled{opacity:0.58;background:color-mix(in srgb,var(--card-background-color) 78%,var(--secondary-background-color))}.home-section-handle{display:flex;color:var(--secondary-text-color);cursor:grab}.home-section-handle:active{cursor:grabbing}.home-section-icon{width:42px;height:42px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 12%,transparent)}.home-section-icon ha-icon{--mdc-icon-size:22px}.home-section-item.disabled .home-section-icon,.home-info-card-item.disabled .home-section-icon{color:var(--secondary-text-color);background:var(--secondary-background-color)}.home-section-copy{min-width:0;display:block}.home-section-copy .home-section-title,.home-section-copy .home-section-description{display:block}.home-section-title{font-weight:700;color:var(--primary-text-color)}.home-section-description{margin-top:2px;font-size:12px;line-height:1.35;color:var(--secondary-text-color)}.home-section-item.has-detail{grid-template-columns:32px 42px minmax(0,1fr) 40px auto}.home-section-actions{display:inline-flex;gap:2px}.home-section-toggle{width:40px;height:40px;border:0;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;color:var(--secondary-text-color);background:transparent;cursor:pointer}.home-section-toggle.enabled{color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent)}.home-section-toggle ha-icon{--mdc-icon-size:20px}.home-section-detail-button:hover{background:var(--secondary-background-color)}.home-section-detail-button:focus-visible{outline:2px solid var(--primary-color)}.home-layout-reset{justify-self:start;border:0;border-radius:999px;padding:8px 12px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);font:inherit;font-weight:700;cursor:pointer}.home-layout-reset:disabled{opacity:0.42;cursor:default}.home-layout-reset:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.settings-reset-row{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0}.area-editor-reset-row{margin:16px}@media (max-width:600px){.home-section-item{grid-template-columns:28px 36px minmax(0,1fr)}.home-section-item.has-detail{grid-template-columns:28px 36px minmax(0,1fr) 40px}.home-info-card-item{grid-template-columns:36px minmax(0,1fr) auto}.home-section-icon{width:36px;height:36px}.home-section-actions{grid-column:2 / -1;justify-self:start}.home-info-card-header{align-items:start;flex-direction:column;gap:8px}.home-camera-settings-section,.home-custom-card-settings-section,.home-scene-settings-section{padding-inline:10px}}.dd-field{display:flex;flex-direction:column;gap:6px}.dd-field label{font-size:0.8rem;color:var(--secondary-text-color)}.dd-input{width:100%;box-sizing:border-box;padding:12px 14px;font-size:1rem;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;outline:none;transition:border-color .2s ease}.dd-input:focus{border-color:var(--primary-color)}.sponsoring-section{background:linear-gradient(135deg,var(--primary-color),var(--accent-color,var(--primary-color)));color:white;border-radius:12px;padding:24px;margin-bottom:24px;box-shadow:0 4px 16px rgba(0,0,0,0.15);position:relative;overflow:hidden}.sponsoring-section::before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;pointer-events:none}.sponsoring-header{display:flex;align-items:center;gap:12px;margin-bottom:16px;position:relative;z-index:1}.sponsoring-header ha-icon{--mdc-icon-size:28px;color:#ffeb3b;animation:heartbeat 2s infinite}@keyframes heartbeat{0%,50%,100%{transform:scale(1)}25%{transform:scale(1.1)}}.sponsoring-header h3{margin:0;font-size:21px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.2)}.sponsoring-text{position:relative;z-index:1;margin:0 0 16px 0;line-height:1.6;font-size:13px;opacity:0.95}.sponsoring-text strong{font-weight:700}.sponsor-label{position:relative;z-index:1;font-size:13px;font-weight:600;margin-bottom:10px;opacity:0.95}.sponsor-chips{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:10px}.sponsor-chip{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;text-decoration:none;font-size:13px;font-weight:600;color:#fff;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);transition:transform 0.15s ease,background-color 0.2s ease,box-shadow 0.2s ease}.sponsor-chip ha-icon{--mdc-icon-size:18px}.sponsor-chip:hover{background:rgba(255,255,255,0.28);transform:translateY(-1px);box-shadow:0 4px 12px rgba(0,0,0,0.18)}.sponsor-chip.primary{background:#fff;color:var(--primary-color);border-color:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.18)}.sponsor-chip.primary:hover{filter:brightness(0.97)}.sponsor-divider{position:relative;z-index:1;height:1px;background:rgba(255,255,255,0.25);margin:18px 0}@media (max-width:600px){.sponsoring-section{padding:20px;margin-bottom:20px}.sponsoring-header h3{font-size:20px}.sponsor-chips{flex-direction:column}.sponsor-chip{justify-content:center}}.toolbar{display:flex;align-items:center;gap:4px;margin:-16px -16px 16px -16px;padding:8px;background:var(--primary-background-color);border-bottom:1px solid var(--divider-color)}.toolbar ha-icon-button{color:var(--primary-text-color);--mdc-icon-button-size:40px;--mdc-icon-size:24px;flex:0 0 auto}.toolbar h2{margin:0;font-size:20px;font-weight:500;flex:1;padding:0 4px}ha-expansion-panel{margin-bottom:8px;--expansion-panel-summary-padding:0 16px}ha-expansion-panel [slot="header"]{display:flex;align-items:center;gap:16px}.area-entity-section{position:relative;border-radius:8px;transition:opacity 0.16s ease,outline-color 0.16s ease,background-color 0.16s ease}.area-entity-section.dragging{opacity:0.46}.area-entity-section.drag-over{outline:2px solid var(--primary-color);outline-offset:3px;background:color-mix(in srgb,var(--primary-color) 5%,transparent)}.area-entity-section-header{width:100%;min-width:0}.area-entity-section-header>span:not(.area-entity-section-actions){min-width:0;flex:1}.area-entity-section-title small{margin-left:8px;color:var(--secondary-text-color);font-size:12px;font-weight:500}.area-entity-section.is-hidden ha-expansion-panel{opacity:0.62}.visibility-button{width:36px;height:36px;padding:0;display:inline-grid;place-items:center;flex:0 0 auto;border:0;border-radius:999px;color:var(--secondary-text-color);background:transparent;cursor:pointer}.visibility-button:hover{background:color-mix(in srgb,var(--primary-text-color) 7%,transparent);color:var(--primary-text-color)}.visibility-button:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}.visibility-button.is-partial{color:var(--primary-color)}.visibility-button.is-hidden{color:var(--disabled-text-color,var(--secondary-text-color))}.visibility-button ha-icon{--mdc-icon-size:20px}.area-entity-section-actions{margin-left:auto;display:inline-flex;align-items:center;gap:2px;flex:0 0 auto}.area-entity-section-actions ha-icon-button{width:36px;height:36px}.area-entity-section-handle{width:36px;height:36px;padding:0;display:inline-grid;place-items:center;border:0;border-radius:999px;color:var(--secondary-text-color);background:transparent;cursor:grab;touch-action:none}.area-entity-section-handle:active{cursor:grabbing}.area-entity-section-handle ha-svg-icon{width:20px;height:20px}.description{margin:16px;color:var(--secondary-text-color)}.area-help{display:flex;gap:12px;align-items:flex-start;margin:0 0px 16px 0px;padding:12px;background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px}.area-help-icon{--mdc-icon-size:24px}.area-help-text p{margin:0 0 6px 0;font-size:13px;color:var(--secondary-text-color)}.area-order-settings{margin:0 16px 16px;padding:16px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.area-order-heading{display:grid;gap:4px;margin-bottom:12px}.area-order-heading strong{font-size:15px}.area-order-heading span,.area-order-mode small,.area-order-hint{color:var(--secondary-text-color);font-size:12px;line-height:1.4}.area-order-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.area-order-mode{min-width:0;min-height:72px;display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid var(--divider-color);border-radius:8px;background:var(--secondary-background-color);color:var(--primary-text-color);font:inherit;text-align:left;cursor:pointer}.area-order-mode:hover{border-color:var(--primary-color)}.area-order-mode.selected{border-color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 9%,var(--card-background-color));box-shadow:inset 3px 0 0 var(--primary-color)}.area-order-mode ha-icon{flex:0 0 auto;color:var(--primary-color)}.area-order-mode span{min-width:0;display:grid;gap:3px}.area-order-mode strong{font-size:13px}.area-order-hint{margin:12px 0 0}.area-entity-layout-settings{margin:0 16px 16px;padding:16px;display:grid;gap:12px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.area-entity-layout-copy{display:grid;gap:4px}.area-entity-layout-copy strong{font-size:15px}.area-energy-sensors-settings{gap:4px}.area-entity-layout-copy span,.entity-name small{color:var(--secondary-text-color);font-size:12px;line-height:1.4}.area-entity-layout-settings .area-order-modes,.tile-tap-modes{grid-template-columns:repeat(2,minmax(0,1fr))}.tile-tap-section{padding:0 16px 16px}.entity-name small{display:block;font-weight:400}.entity-order-buttons{display:inline-flex;align-items:center;flex:0 0 auto}@media (max-width:700px){.area-order-modes{grid-template-columns:1fr}.area-entity-layout-settings .area-order-modes,.tile-tap-modes{grid-template-columns:1fr}.area-order-mode{min-height:0}.entity-order-buttons ha-icon-button{width:36px;height:36px}}.sortable-container{position:relative;display:flex;flex-direction:column;gap:4px;padding:0 16px 16px 16px}.area-custom-cards-settings{margin:0 16px 16px;padding:14px;display:grid;gap:12px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.area-custom-card-placement{overflow:hidden;border:1px dashed color-mix(in srgb,var(--primary-color) 35%,var(--divider-color));border-radius:8px;background:color-mix(in srgb,var(--primary-color) 4%,var(--card-background-color))}.area-custom-card-placement.drag-over,.area-custom-card-drop-zone.drag-over{border-color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,var(--card-background-color))}.area-custom-card-placement-title{display:flex;align-items:center;gap:8px;padding:10px 12px;color:var(--primary-text-color);font-size:13px;font-weight:600}.area-custom-card-placement-title ha-icon{--mdc-icon-size:18px;color:var(--primary-color)}.area-custom-card-list{padding:0 8px 8px}.area-custom-card-empty{padding:10px 12px;color:var(--secondary-text-color);font-size:12px}.custom-card-item{border:1px solid color-mix(in srgb,var(--primary-color) 24%,var(--divider-color));background:color-mix(in srgb,var(--primary-color) 6%,var(--card-background-color));cursor:grab}.custom-card-item:active{cursor:grabbing}.custom-card-icon{width:36px;height:36px;margin-right:12px;display:grid;place-items:center;flex:0 0 36px;border-radius:6px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 12%,var(--card-background-color))}.custom-card-icon ha-icon{--mdc-icon-size:20px}.custom-card-badge{flex:0 0 auto;padding:4px 8px;border-radius:999px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);font-size:11px;font-weight:600}.area-custom-card-drop-zone{min-height:38px;margin:4px 0;display:flex;align-items:center;justify-content:center;gap:8px;border:1px dashed var(--divider-color);border-radius:6px;color:var(--secondary-text-color);font-size:12px}.area-custom-card-drop-zone ha-icon{--mdc-icon-size:18px}.sortable-item{min-width:0;box-sizing:border-box;position:relative;background:var(--card-background-color);border-radius:4px;box-shadow:var(--card-box-shadow,none);transition:all 0.2s ease;user-select:none;cursor:default}.sortable-container.is-custom-order .sortable-item{cursor:grab}.sortable-container.is-custom-order .sortable-item:active{cursor:grabbing}.handle.disabled{opacity:0.25}.sortable-item.hidden{opacity:0.5}.sortable-item:hover{background:var(--secondary-background-color)}.sortable-item.dragging{opacity:0.4;transform:scale(0.95);transition:none}.sortable-container.dragging .sortable-item{transition:transform 0.2s ease}.sortable-container.dragging .sortable-item:not(.dragging):hover{transform:translateY(2px)}.sortable-item.drag-over{position:relative}.sortable-item.drag-over::before{content:'';position:absolute;top:-2px;left:0;right:0;height:4px;background:var(--primary-color);border-radius:2px;animation:pulse 1s infinite}@keyframes pulse{0%{opacity:1}50%{opacity:0.5}100%{opacity:1}}.area-item,.entity-item{display:flex;align-items:center;box-sizing:border-box;min-width:0;width:100%;padding:12px 16px;min-height:48px}.sortable-item:hover{background:var(--secondary-background-color)}.handle{flex:0 0 auto;cursor:grab;margin-right:8px;display:flex;align-items:center;padding:8px 4px;color:var(--secondary-text-color);transition:all 0.2s ease}.handle:hover{background:var(--primary-background-color);border-radius:4px;color:var(--primary-color)}.handle:active{cursor:grabbing}.handle ha-svg-icon{--mdc-icon-size:20px}.area-icon,.entity-icon{flex:0 0 auto;margin-right:16px}.area-name,.entity-name{flex:1}.area-name.clickable{cursor:pointer;display:flex;align-items:center;align-self:stretch;gap:4px;min-width:0;min-height:40px;margin:0;padding:0;border:0;border-radius:6px;background:none;color:inherit;font:inherit;text-align:left}.area-name.clickable:hover{color:var(--primary-color)}.area-name.clickable:focus-visible,.entity-option:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.area-name-text{min-width:0;overflow:hidden;text-overflow:ellipsis}.area-name .chevron{--mdc-icon-size:20px;opacity:0.6}.area-actions{flex:0 0 auto;display:flex;align-items:center;gap:4px}button.link{color:var(--primary-color);text-decoration:none;background:none;border:none;cursor:pointer;font-size:inherit;padding:0}.manage-favorites-link{display:inline;margin-left:4px;font-weight:600;line-height:inherit}.manage-favorites-link:hover,.manage-favorites-link:focus-visible{text-decoration:underline}ha-icon-button[disabled]{opacity:0.5;pointer-events:none}ha-icon-button{--mdc-icon-button-size:40px;--mdc-icon-size:20px}.favorites-section,.time-section,.weather-section,.alarm-section,.master-confirmation-section,.entity-display-section,.replacement-section{padding:0 16px 16px 16px}.master-confirmation-section{display:grid;gap:12px}.master-confirmation-note{display:flex;align-items:flex-start;gap:10px;padding:12px;border-radius:8px;color:var(--secondary-text-color);background:color-mix(in srgb,var(--primary-color) 8%,var(--secondary-background-color));font-size:13px;line-height:1.45}.master-confirmation-note ha-icon{flex:0 0 auto;color:var(--primary-color);--mdc-icon-size:20px}.master-confirmation-list{overflow:hidden;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.master-confirmation-row{display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:12px;min-height:62px;padding:10px 12px;cursor:pointer}.master-confirmation-row + .master-confirmation-row{border-top:1px solid var(--divider-color)}.master-confirmation-row:hover{background:color-mix(in srgb,var(--primary-color) 4%,transparent)}.master-confirmation-icon{width:42px;height:42px;display:flex;align-items:center;justify-content:center;border-radius:8px;color:var(--master-confirmation-color);background:color-mix(in srgb,var(--master-confirmation-color) 12%,transparent)}.master-confirmation-icon ha-icon{--mdc-icon-size:22px}.master-confirmation-copy{min-width:0;display:grid;gap:3px}.master-confirmation-copy strong{color:var(--primary-text-color);font-size:14px;line-height:1.3}.master-confirmation-copy small{color:var(--secondary-text-color);font-size:12px;line-height:1.4}.master-confirmation-control{display:flex;align-items:center;gap:12px}.master-confirmation-control>span{max-width:130px;color:var(--secondary-text-color);font-size:12px;font-weight:600;text-align:right}@media (max-width:600px){.master-confirmation-section{padding-inline:10px}.master-confirmation-row{grid-template-columns:38px minmax(0,1fr) auto;gap:10px;padding-inline:10px}.master-confirmation-icon{width:38px;height:38px}.master-confirmation-control>span{display:none}}.replacement-summary{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.replacement-count{font-size:14px;font-weight:600;color:var(--primary-text-color)}.replacement-help{margin-top:4px;font-size:12px;color:var(--secondary-text-color);line-height:1.4}.replacement-list{margin-top:12px}.replacement-section .home-camera-settings-empty{margin-top:12px}.replacement-summary ha-button ha-icon{--mdc-icon-size:18px;margin-right:6px}@media (max-width:600px){.replacement-summary{align-items:stretch;flex-direction:column}}.device-visibility-section{margin-top:20px;display:grid;gap:12px}.device-types-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px}.device-types-header h4{margin:0;color:var(--primary-text-color);font-size:15px;font-weight:700}.device-types-header p{margin:4px 0 0;color:var(--secondary-text-color);font-size:12px;line-height:1.35}.device-types-header>span{flex:0 0 auto;padding:6px 10px;border-radius:999px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);font-size:12px;font-weight:800}.device-type-icon{width:42px;height:42px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:var(--device-type-color);background:color-mix(in srgb,var(--device-type-color) 13%,transparent)}.device-type-icon ha-icon{--mdc-icon-size:22px}.device-type-icon.small{width:34px;height:34px;border-radius:9px}.device-type-icon.small ha-icon{--mdc-icon-size:19px}.device-visibility-tree{display:grid;gap:8px}.device-visibility-type{border:1px solid var(--divider-color);border-radius:12px;background:var(--card-background-color);content-visibility:auto;contain-intrinsic-size:auto 58px}.device-visibility-type.open{border-color:color-mix(in srgb,var(--device-type-color) 30%,var(--divider-color))}.device-visibility-type-row{display:flex;align-items:center;gap:4px;padding:6px 8px 6px 6px}.device-visibility-type-toggle{flex:1;min-width:0;min-height:44px;display:flex;align-items:center;gap:10px;padding:0 6px;border:0;border-radius:10px;color:inherit;background:transparent;font:inherit;text-align:left;cursor:pointer}.device-visibility-type-toggle:disabled{cursor:default}.device-visibility-type-toggle:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}.device-visibility-type.is-hidden .device-visibility-type-toggle{opacity:0.58}.device-visibility-copy{flex:1;min-width:0;display:grid;gap:2px}.device-visibility-copy strong{overflow:hidden;color:var(--primary-text-color);font-size:14px;font-weight:700;line-height:1.2;text-overflow:ellipsis;white-space:nowrap}.device-visibility-copy small{color:var(--secondary-text-color);font-size:12px;line-height:1.2}.device-visibility-chevron{flex:0 0 auto;color:var(--secondary-text-color);transition:transform 0.18s ease;--mdc-icon-size:20px}.device-visibility-type.open .device-visibility-chevron{transform:rotate(180deg)}.device-visibility-areas{display:grid;gap:10px;padding:0 12px 12px}.device-visibility-area{display:grid;gap:6px;padding:8px 8px 10px 12px;border-radius:10px;background:color-mix(in srgb,var(--card-background-color) 82%,var(--secondary-background-color))}.device-visibility-area.type-hidden{opacity:0.58}.device-visibility-area-header,.device-visibility-device-row,.device-visibility-entity{display:flex;align-items:center;gap:10px;min-width:0}.device-visibility-device-row{min-height:40px;padding-right:2px}.device-visibility-device-icon{flex:0 0 auto;color:var(--secondary-text-color);--mdc-icon-size:20px}.device-visibility-device.device-hidden .device-visibility-device-row .device-visibility-copy{opacity:0.62}.device-visibility-entities{display:grid;gap:2px}.device-visibility-device-row + .device-visibility-entities{margin-left:15px;padding-left:15px;border-left:2px solid var(--divider-color)}.device-visibility-entity{min-height:36px}.device-visibility-entity.is-hidden .device-visibility-entity-icon,.device-visibility-entity.is-hidden .device-visibility-entity-name{opacity:0.5}.device-visibility-entity-icon{flex:0 0 auto;color:var(--device-type-color);--mdc-icon-size:20px}.device-visibility-entity-name{flex:1;min-width:0;overflow:hidden;color:var(--primary-text-color);font-size:13px;text-overflow:ellipsis;white-space:nowrap}.device-visibility-entity-note{flex:0 0 auto;padding-right:8px;color:var(--secondary-text-color);font-size:12px}@media (max-width:600px){.device-types-header{align-items:flex-start;flex-direction:column;gap:8px}.device-visibility-areas{padding:0 8px 10px}.device-visibility-device-row + .device-visibility-entities{margin-left:8px;padding-left:10px}}@media (prefers-reduced-motion:reduce){.device-visibility-chevron{transition:none}}.entity-picker,.weather-picker,.alarm-picker{width:100%}.weather-picker-header,.alarm-picker-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.weather-picker-header h4,.alarm-picker-header h4{margin:0;font-size:16px;font-weight:500}.no-weather,.no-alarm{text-align:center;padding:24px;color:var(--secondary-text-color)}.selected-weather-entity,.selected-alarm-entity{display:flex;align-items:center;gap:12px;padding:12px;background:var(--card-background-color);border-radius:8px;border:1px solid var(--divider-color)}.selected-weather-entity .entity-icon,.selected-alarm-entity .entity-icon{--mdc-icon-size:24px}.selected-weather-entity .entity-name,.selected-alarm-entity .entity-name{flex:1;font-size:14px}.entity-picker-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.entity-picker-header h4{margin:0;font-size:16px;font-weight:500}.no-favorites{text-align:center;padding:24px;color:var(--secondary-text-color)}.selected-entities{display:flex;flex-direction:column;gap:8px;margin-bottom:16px}.selected-entity{display:flex;align-items:center;min-width:0;box-sizing:border-box;gap:8px;padding:10px 12px;background:var(--card-background-color);border-radius:10px;border:1px solid var(--divider-color)}.selected-entity .handle{flex:0 0 auto}.selected-entity .entity-name{min-width:0;overflow-wrap:anywhere}.selected-entity .entity-order-buttons{margin-left:auto}.selected-entity.dragging{opacity:.5;transform:scale(.99)}.selected-entity.drag-over{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color)}.selected-entity .entity-icon{--mdc-icon-size:24px}.selected-entity .entity-name{flex:1;font-size:14px}.remove-button{background:none;border:none;cursor:pointer;padding:8px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--error-color,#f44336);transition:all 0.2s ease;width:36px;height:36px}.remove-button:hover{background:var(--error-color,#f44336);color:white;transform:scale(1.1)}.close-button{background:none;border:none;cursor:pointer;padding:8px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--secondary-text-color);transition:all 0.2s ease;width:36px;height:36px}.close-button:hover{background:var(--secondary-background-color);color:var(--primary-text-color);transform:scale(1.1)}.entity-picker-modal{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000}.entity-picker-content{background:var(--card-background-color);border-radius:12px;padding:24px;width:90%;max-width:600px;max-height:80vh;overflow-y:auto}.entity-picker-content .entity-picker-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.entity-search{margin-bottom:16px}.entity-search-input{width:100%;min-height:44px;box-sizing:border-box;padding:0 14px;border:1px solid var(--divider-color);border-radius:8px;outline:none;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}.entity-search-input:focus{border-color:var(--primary-color)}.entity-list{display:flex;flex-direction:column;gap:8px;max-height:400px;overflow-y:auto}.entity-picker-hint{padding:10px 14px;color:var(--secondary-text-color);font-size:12px;line-height:1.4}.entity-picker-hint.empty{text-align:center}.entity-option{display:flex;align-items:center;gap:12px;width:100%;margin:0;padding:12px;border:0;background:var(--primary-background-color);color:inherit;font:inherit;text-align:left;border-radius:8px;cursor:pointer;transition:all 0.2s ease}.entity-option:hover{background:var(--secondary-background-color)}.entity-option .entity-icon{--mdc-icon-size:24px}.entity-option .entity-name{flex:1;font-size:14px}.entity-option .entity-id{font-size:12px;color:var(--secondary-text-color);font-family:var(--font-family-code)}.loading{display:flex;align-items:center;justify-content:center;height:100px}.persons-section{padding:0 16px 16px 16px}.persons-list{display:flex;flex-direction:column;gap:8px}.person-item{display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--card-background-color);border-radius:8px;border:1px solid var(--divider-color);transition:all 0.2s ease}.person-item:hover{background:var(--secondary-background-color)}.person-item.hidden{opacity:0.5;background:var(--disabled-background-color,var(--secondary-background-color))}.person-icon{--mdc-icon-size:32px;flex-shrink:0}.person-name{flex:1;font-size:14px;font-weight:500}.person-state{font-size:12px;padding:4px 8px;border-radius:12px;font-weight:500;text-transform:uppercase;letter-spacing:0.5px}.person-state.home{background:var(--success-color,#4caf50);color:white}.person-state.away{background:var(--warning-color,#ff9800);color:white}.no-persons{text-align:center;padding:32px;color:var(--secondary-text-color)}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;transition-delay:0s !important;scroll-behavior:auto !important}.sponsoring-header ha-icon{animation:none}}`}};t([e({attribute:!1})],Qe.prototype,"hass",null),t([i()],Qe.prototype,"_config",void 0),t([i()],Qe.prototype,"_area",void 0),t([i()],Qe.prototype,"_loading",void 0),t([i()],Qe.prototype,"_draggedAreaId",void 0),t([i()],Qe.prototype,"_dragOverIndex",void 0),t([i()],Qe.prototype,"_draggedFavoriteId",void 0),t([i()],Qe.prototype,"_dragOverFavoriteIndex",void 0),t([i()],Qe.prototype,"_draggedHomeSection",void 0),t([i()],Qe.prototype,"_dragOverHomeSectionIndex",void 0),t([i()],Qe.prototype,"_draggedHomeCamera",void 0),t([i()],Qe.prototype,"_dragOverHomeCameraIndex",void 0),t([i()],Qe.prototype,"_draggedHomeScene",void 0),t([i()],Qe.prototype,"_dragOverHomeSceneIndex",void 0),t([i()],Qe.prototype,"_showHomeScenePicker",void 0),t([i()],Qe.prototype,"_homeSceneSearch",void 0),t([i()],Qe.prototype,"_draggedEntityId",void 0),t([i()],Qe.prototype,"_draggedEntityGroup",void 0),t([i()],Qe.prototype,"_dragOverEntityIndex",void 0),t([i()],Qe.prototype,"_draggedEntitySection",void 0),t([i()],Qe.prototype,"_dragOverEntitySection",void 0),t([i()],Qe.prototype,"_draggedAreaCustomCardId",void 0),t([i()],Qe.prototype,"_expandedDeviceTypes",void 0),t([i()],Qe.prototype,"_areaGroupOrderChanged",void 0),t([i()],Qe.prototype,"_dragPreview",void 0),t([i()],Qe.prototype,"_collapsedAreaGroups",void 0),t([i()],Qe.prototype,"_dragOverAreaCustomCardTarget",void 0),t([i()],Qe.prototype,"_showEntityPicker",void 0),t([i()],Qe.prototype,"_entitySearchFilter",void 0),t([i()],Qe.prototype,"_showWeatherPicker",void 0),t([i()],Qe.prototype,"_weatherSearchFilter",void 0),t([i()],Qe.prototype,"_showAlarmPicker",void 0),t([i()],Qe.prototype,"_alarmSearchFilter",void 0),t([i()],Qe.prototype,"_settingsPage",void 0),t([i()],Qe.prototype,"_homeSettingsDetail",void 0),t([i()],Qe.prototype,"_favoritesReturnPage",void 0),t([i()],Qe.prototype,"_dashboardId",void 0),t([i()],Qe.prototype,"_dashboardTitle",void 0),t([i()],Qe.prototype,"_dashboardIcon",void 0),Qe=t([s("dwains-dashboard-next-strategy-editor")],Qe);export{Qe as DwainsDashboardStrategyEditor};
