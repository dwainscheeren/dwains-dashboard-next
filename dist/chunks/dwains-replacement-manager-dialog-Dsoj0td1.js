import{_ as e,n as t,r as i,t as r}from"./state-Ch1yw9_s.js";import{i as s,A as a,b as o,a as n}from"./lit-element-D6iXJla1.js";import{a as l,c as d}from"./domain-names-CgO3c00p.js";import{a4 as c}from"./dwains-holiday-BreLyMo8.js";import{a as p,p as h,e as m,i as _,g as u,h as g,d as v}from"./confirm-dialog-JAaSnzlH.js";import{f as b,B as y}from"./blueprint-source-Ls_GEzht.js";import{a as x,d as f}from"./localize-BQrUnnjc.js";import"./directive-BcM-F-Rh.js";import"./security-MXVRrj2B.js";const $=[["alarm_control_panel",["alarm-control-panel","alarm card","alarm_control_panel","alarm"]],["media_player",["media-player","media player","mediaplayer"]],["binary_sensor",["binary_sensor","binary sensor","motion sensor","window sensor","door sensor","motion/window/door"]],["cover",["mushroom-cover","slider-button-cover","replace_slider_button_cover","cover card","cover"]],["climate",["mushroom-climate","climate card","climate"]],["switch",["slider-button-switch","replace_slider_button_switch","switch card","switch"]],["light",["mushroom-light","slider-button-light","replace_slider_button_light","light card","light"]],["fan",["mushroom-fan","slider-button-fan","replace_slider_button_fan","fan card","fan"]],["lock",["mushroom-lock","lock card","lock"]],["person",["mushroom-person","person card","person"]],["update",["mushroom-update","update card","update"]],["vacuum",["mushroom-vacuum","vacuum card","vacuum"]],["sensor",["sensor card","sensor"]]],w=new Set(["replace_with_input_entity","replace_with_input_entity_id","replace_with_input_name","replace_with_input_domain","replace_with_input_device_class","replace_with_input_area"]),k=new Set(["zone","sun","automation","persistent_notification","conversation","tts","stt","wake_word","ai_task","weather","calendar","event","image","notify","tag","todo","update","timer","schedule","counter"]);let D=class extends s{constructor(){super(...arguments),this._open=!1,this._domain="",this._gallery=[],this._galleryLoading=!1,this._galleryError="",this._search="",this._mode="gallery",this._url="",this._yamlText="",this._loadingUrl=!1,this._inputs={},this._loadingBlueprint=!1,this._error="",this._loadFromUrl=async()=>{const e=this._url.trim();this._error="",this._loadingUrl=!0;try{const{text:t}=await b(e);this._url.trim()===e&&this._useBlueprint(t,e)}catch(t){this._error=t instanceof y&&"invalid_url"===t.code?this._t("blueprint.invalid_url"):this._t("replacement.load_failed",{name:e,error:String(t?.message||t)})}finally{this._loadingUrl=!1}},this._applyAssignment=()=>{if(!this._selected||!this._parsed||!this._canApply())return;const e=this._domain,t={id:this._slug(`${this._selected.name}-${e}`),name:this._selected.name,source:this._selected.url||void 0,version:this._parsed.meta.version,blueprint:this._parsed.raw,inputs:this._stripSyntheticInputs(this._inputs),custom_cards:this._parsed.meta.custom_cards||this._selected.custom_cards||[],enabled:this._assignment(e)?.enabled??!0},i=p(this._config.blueprint_replacements,e,t);this._params?.onSave({...this._config,blueprint_replacements:i},e,t),this.closeDialog()}}_t(e,t){return x(this.hass,e,t)}get _editDomain(){return this._params?.initialDomain||void 0}showDialog(e){this._params=e,this._config=e.config,this._domain=e.initialDomain||"",this._search="",this._selected=void 0,this._parsed=void 0,this._inputs={},this._error="",this._mode="gallery",this._url="",this._yamlText="",e.blueprint?(this._mode=e.blueprint.source?"url":"paste",this._url=e.blueprint.source,this._yamlText=e.blueprint.text,this._useBlueprint(e.blueprint.text,e.blueprint.source)):e.initialDomain&&this._selectCurrentAssignment(e.initialDomain),this._open=!0,this._loadGallery()}closeDialog(){this._open=!1,this._params=void 0,this.remove()}render(){if(!this._open||!this._config)return a;const e=this._editDomain?this._t("replacement.edit_title",{domain:l(this.hass,this._editDomain)}):this._t("replacement.assign");return o`
      <ha-dialog open @closed=${this.closeDialog} .heading=${e} hideActions>
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            .path=${c}
            .label=${this._t("common.close")}
            @click=${this.closeDialog}
          ></ha-icon-button>
          <span slot="title">${e}</span>
        </ha-dialog-header>

        <div class="content">
          ${this._renderBuilder()}
        </div>
      </ha-dialog>
    `}_renderBuilder(){const e=this._conflict();return o`
      <section class="builder">
        <p class="hint intro">${this._t("replacement.views_description")}</p>
        <div class="builder-controls">
          <label class="control-block">
            <span>${this._t("replacement.domain")}</span>
            ${this._renderDomainControl()}
          </label>
          ${"gallery"===this._mode?o`
            <label class="control-block">
              <span>${this._t("replacement.search")}</span>
              <input
                class="search"
                type="search"
                .value=${this._search}
                @input=${e=>this._search=e.target.value}
              />
            </label>
          `:a}
        </div>
        ${this._renderSourceTabs()}
        ${this._error?o`<div class="error" role="alert">${this._error}</div>`:a}
        ${e?o`<div class="error" role="alert">${e}</div>`:a}
        ${"gallery"===this._mode?this._renderGallery():"url"===this._mode?this._renderUrl():this._renderPaste()}

        ${this._selected?this._renderSelectedBlueprint():a}
      </section>
    `}_renderSourceTabs(){const e=[["gallery","mdi:view-grid-outline",this._t("blueprint.tab_gallery")],["url","mdi:link-variant",this._t("blueprint.tab_url")],["paste","mdi:content-paste",this._t("blueprint.tab_paste")]];return o`
      <div class="tabs" role="group">
        ${e.map(([e,t,i])=>o`
          <button
            type="button"
            class="tab ${this._mode===e?"active":""}"
            aria-pressed=${this._mode===e?"true":"false"}
            @click=${()=>this._setMode(e)}
          ><ha-icon icon=${t}></ha-icon>${i}</button>
        `)}
      </div>
    `}_setMode(e){this._mode=e,this._error=""}_renderUrl(){return o`
      <p class="hint">${this._t("replacement.url_hint")}</p>
      <div class="source-row">
        <input
          class="search"
          type="url"
          aria-label=${this._t("blueprint.tab_url")}
          placeholder="https://github.com/..."
          .value=${this._url}
          @input=${e=>this._url=e.target.value}
          @keydown=${e=>{"Enter"===e.key&&this._url.trim()&&this._loadFromUrl()}}
        />
        <ha-button appearance="accent" ?disabled=${!this._url.trim()||this._loadingUrl} @click=${this._loadFromUrl}>
          ${this._t(this._loadingUrl?"blueprint.loading":"blueprint.fetch")}
        </ha-button>
      </div>
    `}_renderPaste(){return o`
      <p class="hint">${this._t("replacement.paste_hint")}</p>
      <textarea
        class="yaml"
        spellcheck="false"
        aria-label=${this._t("blueprint.tab_paste")}
        placeholder="blueprint:&#10;  name: ...&#10;  type: replace-card&#10;card:&#10;  type: ...&#10;  entity: $replace_with_input_entity$"
        .value=${this._yamlText}
        @input=${e=>this._yamlText=e.target.value}
      ></textarea>
      <div class="source-actions">
        <ha-button appearance="accent" ?disabled=${!this._yamlText.trim()} @click=${()=>this._useBlueprint(this._yamlText,"")}>
          ${this._t("common.next")}
        </ha-button>
      </div>
    `}_useBlueprint(e,t){this._error="",this._selected=void 0,this._parsed=void 0,this._inputs={};try{const i=h(e),r=m(i.meta,"name",f(this.hass))||i.meta.name;if(!_(i))return void(this._error=this._t("replacement.wrong_type",{name:r}));this._selected={name:r,url:t,version:i.meta.version,custom_cards:i.meta.custom_cards},this._parsed=i;const s=this._editDomain?this._assignment(this._editDomain):void 0;this._inputs={...u(i.meta),...s?.inputs||{}},this._domain||(this._domain=this._suggestedDomain(i)),this.updateComplete.then(()=>this.renderRoot.querySelector(".selected-blueprint")?.scrollIntoView({block:"nearest"}))}catch(e){const i=String(e?.message||e);this._error=t?this._t("replacement.load_failed",{name:t,error:i}):i}}_suggestedDomain(e){const t=S({name:e.meta.name,url:""},e);return this._houseDomains().has(t)&&!this._assignment(t)?t:""}_houseDomains(){const e=new Set;for(const t of Object.keys(this.hass?.states||{})){const i=t.split(".")[0];k.has(i)||e.add(i)}return e}_missingCards(){if(!this._parsed)return[];return[...new Set([...this._parsed.meta.custom_cards||[],...g(this._parsed.card)])].map(e=>e.replace(/^custom:/,"")).filter(e=>"dwains-flexbox-card"!==e&&e.includes("-")&&!customElements.get(e))}_renderGallery(){return o`
        ${this._galleryLoading?o`<div class="loading">${this._t("common.loading")}</div>`:a}
        ${this._galleryError?o`<div class="error">${this._galleryError}</div>`:a}

        <div class="gallery">
          ${d(this._filteredGallery(),e=>e.url,e=>o`
              <button
                type="button"
                class="blueprint-choice ${this._selected?.url===e.url?"selected":""}"
                aria-pressed=${this._selected?.url===e.url?"true":"false"}
                @click=${()=>this._selectBlueprint(e)}
              >
                <span class="choice-name">${e.name}</span>
                ${e.description?o`<span class="choice-desc">${e.description}</span>`:a}
                <span class="choice-tags">
                  ${e.version?o`<span>v${e.version}</span>`:a}
                  ${(e.custom_cards||[]).slice(0,3).map(e=>o`<span>${e}</span>`)}
                </span>
              </button>
            `)}
        </div>
    `}_renderDomainControl(){return o`
      <select
        .value=${this._domain}
        ?disabled=${!!this._editDomain}
        @change=${e=>this._setDomain(e.target.value)}
      >
        ${this._domainOptions().map(e=>o`<option value=${e.value} ?selected=${e.value===this._domain}>${e.label}</option>`)}
      </select>
    `}_renderSelectedBlueprint(){const e=this._editableInputKeys(),t=this._missingCards();return o`
      <div class="selected-blueprint">
        <div class="selected-header">
          <div>
            <div class="selected-name">${this._selected.name}</div>
            ${this._parsed?.meta.version?o`<div class="selected-version">v${this._parsed.meta.version}</div>`:a}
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

        ${this._loadingBlueprint?o`<div class="loading">${this._t("replacement.loading_blueprint")}</div>`:a}
        ${t.length?o`<div class="warn" role="status">
          <ha-icon icon="mdi:alert"></ha-icon><span>${this._t("blueprint.missing_cards",{cards:t.join(", ")})}</span>
        </div>`:a}
        <div class="hint">
          ${this._domain?this._t("replacement.applies_to",{domain:l(this.hass,this._domain)}):this._t("replacement.choose_domain")}
        </div>
        ${e.length?o`
              <div class="input-grid">
                ${e.map(e=>this._renderInputField(e))}
              </div>
            `:o`<div class="hint">${this._t("replacement.entity_hint")}</div>`}
      </div>
    `}_renderInputField(e){const t=this._parsed?.meta.input?.[e],i=f(this.hass),r=t?m(t,"description",i):void 0;return o`
      <label class="input-field">
        <span>${t&&m(t,"name",i)||e}</span>
        ${r?o`<small>${r}</small>`:a}
        <input
          type=${"number"===t?.type?"number":"text"}
          .value=${this._inputs[e]??""}
          @input=${t=>this._inputs={...this._inputs,[e]:t.target.value}}
        />
      </label>
    `}async _loadGallery(){if(!this._gallery.length&&!this._galleryLoading){this._galleryLoading=!0,this._galleryError="";try{const e=await fetch("https://raw.githubusercontent.com/dwainscheeren/dwains-dashboard-blueprints/main/blueprints.json",{redirect:"follow"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const t=await e.json(),i=Array.isArray(t)?t:t?.blueprints||[];this._gallery=i.filter(e=>e?.url&&e?.name&&"replace-card"===e?.type&&!function(e){const t=`${e?.name||""} ${e?.description||""} ${e?.url||""}`.toLowerCase();return t.includes("popup")}(e)).map(e=>({name:String(e.name),description:e.description?String(e.description):void 0,type:e.type?String(e.type):void 0,version:null!=e.version?String(e.version):void 0,url:String(e.url),custom_cards:Array.isArray(e.custom_cards)?e.custom_cards.map(String):void 0}))}catch(e){this._galleryError=String(e?.message||e)}finally{this._galleryLoading=!1}}}_selectCurrentAssignment(e){const t=this._assignment(e);if(t)try{const e=h(t.blueprint);this._selected={name:t.name,url:t.source||"",version:t.version,custom_cards:t.custom_cards},this._parsed=e,this._inputs={...u(e.meta),...t.inputs||{}}}catch(e){this._error=this._t("replacement.load_failed",{name:t.name,error:String(e?.message||e)})}}_setDomain(e){this._domain=e,this._error="";const t=this._selected&&"gallery"===this._mode?S(this._selected,this._parsed):"";e&&t&&t!==e&&(this._selected=void 0,this._parsed=void 0,this._inputs={})}async _selectBlueprint(e){this._selected=e,this._parsed=void 0,this._inputs={},this._error="",this._loadingBlueprint=!0;try{const t=await fetch(e.url,{redirect:"follow"});if(!t.ok)throw new Error(`HTTP ${t.status}`);const i=await t.text();if(this._selected!==e)return;const r=h(i),s=S(e,r);if(s&&this._domain&&s!==this._domain)return this._error=this._t("replacement.domain_mismatch",{name:e.name,other:l(this.hass,s),domain:l(this.hass,this._domain)}),void(this._selected=void 0);s&&!this._domain&&(this._domain=s);const a=this._editDomain?this._assignment(this._editDomain):void 0;this._parsed=r,this._inputs={...u(r.meta),...a?.source&&a.source===e.url?a.inputs:{}}}catch(t){this._error=this._t("replacement.load_failed",{name:e.name,error:String(t?.message||t)})}finally{this._selected!==e&&this._selected||(this._loadingBlueprint=!1)}}_assignment(e){return v(this._config?.blueprint_replacements).find(t=>t.domain===e)?.assignment}_conflict(){return this._domain&&this._domain!==this._editDomain&&this._assignment(this._domain)?this._t("replacement.already_assigned",{domain:l(this.hass,this._domain)}):""}_domainOptions(){const e=new Set;this._gallery.forEach(t=>{const i=S(t);i&&e.add(i)}),v(this._config?.blueprint_replacements).forEach(t=>e.add(t.domain)),this._domain&&e.add(this._domain),"gallery"!==this._mode&&this._houseDomains().forEach(t=>e.add(t));const t=Array.from(e).map(e=>({value:e,label:l(this.hass,e)})).sort((e,t)=>e.label.localeCompare(t.label));return[{value:"",label:this._t("gallery"===this._mode?"replacement.all_domains":"replacement.select_domain")},...t]}_canApply(){return!(!this._parsed||!this._selected||!this._domain||this._conflict())}_filteredGallery(){const e=this._search.trim().toLowerCase();return this._gallery.filter(e=>{if(!this._domain)return!0;const t=S(e);return!t||t===this._domain}).filter(t=>{if(!e)return!0;return`${t.name} ${t.description||""} ${(t.custom_cards||[]).join(" ")}`.toLowerCase().includes(e)}).sort((e,t)=>e.name.localeCompare(t.name))}_editableInputKeys(){return Object.keys(this._parsed?.meta.input||{}).filter(e=>!w.has(e))}_stripSyntheticInputs(e){const t={};return Object.entries(e).forEach(([e,i])=>{w.has(e)||""===i||(t[e]=i)}),t}_slug(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80)}};function S(e,t){const i=[e.name,e.description,e.url,...e.custom_cards||[],t?.meta.name,t?.meta.description,...t?.meta.custom_cards||[],j(t?.card)].filter(Boolean).join(" ").toLowerCase();return $.find(([,e])=>e.some(e=>i.includes(e)))?.[0]||""}function j(e){if(!e)return"";if("string"==typeof e?.type)return e.type;try{return JSON.stringify(e)}catch{return""}}function B(e,t,i,r,s){const a=document.querySelector("home-assistant")?.shadowRoot||document.body;let o=a.querySelector("dwains-dashboard-next-replacement-manager-dialog");o||(o=document.createElement("dwains-dashboard-next-replacement-manager-dialog"),a.appendChild(o)),o.hass=e,o.showDialog({config:t,onSave:i,initialDomain:r,blueprint:s})}D.styles=n`:host{--mdc-dialog-min-width:min(880px,92vw);--mdc-dialog-max-width:min(960px,96vw)}ha-dialog{--dialog-content-padding:0}.content{padding:0 18px 20px;color:var(--primary-text-color)}.selected-blueprint{border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color)}.selected-name{font-weight:600}.choice-desc,.selected-version,.hint,small{color:var(--secondary-text-color);font-size:12px}.hint.intro{margin:0 0 12px}.choice-tags span{border-radius:999px;padding:2px 8px;background:var(--secondary-background-color);color:var(--secondary-text-color);font-size:12px;white-space:nowrap}.choice-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.builder-controls{display:grid;grid-template-columns:minmax(180px,260px) minmax(220px,1fr);gap:12px;margin-bottom:12px}.control-block{display:flex;flex-direction:column;gap:6px;min-width:0}label{font-size:12px;font-weight:600;color:var(--secondary-text-color)}select,.search,.input-field input{width:100%;box-sizing:border-box;border:1px solid var(--divider-color);border-radius:8px;padding:10px 11px;background:var(--card-background-color);color:var(--primary-text-color);font-size:14px}select:disabled{opacity:0.7}.tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.tab{flex:1 1 120px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 10px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;font-size:14px;cursor:pointer}.tab.active{border-color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 10%,transparent);color:var(--primary-color)}.tab:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.tab ha-icon{--mdc-icon-size:18px}p.hint{margin:0 0 8px}.source-row{display:flex;align-items:center;gap:10px}.source-row .search{flex:1 1 auto;min-width:0}.source-actions{display:flex;justify-content:flex-end;margin-top:8px}.yaml{width:100%;min-height:200px;box-sizing:border-box;resize:vertical;padding:12px;border:1px solid var(--divider-color);border-radius:8px;background:var(--code-editor-background-color,var(--card-background-color));color:var(--primary-text-color);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;line-height:1.5}.warn{display:flex;align-items:flex-start;gap:8px;margin:8px 0;padding:10px 12px;border-radius:8px;background:color-mix(in srgb,var(--warning-color,#ffa600) 16%,transparent);font-size:13px}.warn ha-icon{--mdc-icon-size:18px;flex:0 0 auto;color:var(--warning-color,#ffa600)}.loading{margin-bottom:8px;color:var(--secondary-text-color);font-size:13px}.gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:280px;overflow:auto;padding-right:2px}.blueprint-choice{text-align:left;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:4px}.blueprint-choice:hover,.blueprint-choice.selected{border-color:var(--primary-color);box-shadow:0 0 0 1px var(--primary-color) inset}.choice-name{font-weight:600}.selected-blueprint{margin-top:12px;padding:12px}.selected-header{display:flex;align-items:center;justify-content:space-between;gap:12px}.selected-header ha-icon{--mdc-icon-size:18px;margin-right:5px}.input-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.input-field{display:flex;flex-direction:column;gap:4px}.error{padding:10px 12px;border-radius:8px;background:rgba(var(--rgb-error-color,244,67,54),0.12);color:var(--error-color);margin-bottom:10px}@media (max-width:760px){:host{--mdc-dialog-min-width:96vw}.builder-controls,.gallery,.input-grid{grid-template-columns:1fr}.selected-header{align-items:stretch;flex-direction:column}}`,e([t({attribute:!1})],D.prototype,"hass",void 0),e([i()],D.prototype,"_open",void 0),e([i()],D.prototype,"_params",void 0),e([i()],D.prototype,"_config",void 0),e([i()],D.prototype,"_domain",void 0),e([i()],D.prototype,"_gallery",void 0),e([i()],D.prototype,"_galleryLoading",void 0),e([i()],D.prototype,"_galleryError",void 0),e([i()],D.prototype,"_search",void 0),e([i()],D.prototype,"_mode",void 0),e([i()],D.prototype,"_url",void 0),e([i()],D.prototype,"_yamlText",void 0),e([i()],D.prototype,"_loadingUrl",void 0),e([i()],D.prototype,"_selected",void 0),e([i()],D.prototype,"_parsed",void 0),e([i()],D.prototype,"_inputs",void 0),e([i()],D.prototype,"_loadingBlueprint",void 0),e([i()],D.prototype,"_error",void 0),D=e([r("dwains-dashboard-next-replacement-manager-dialog")],D);export{D as DwainsReplacementManagerDialog,B as openReplacementManager};
