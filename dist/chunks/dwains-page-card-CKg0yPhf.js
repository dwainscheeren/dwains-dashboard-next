import{_ as a,r as t,t as e}from"./state-Ch1yw9_s.js";import{i,A as s,b as n,a as o}from"./lit-element-D6iXJla1.js";import{o as r}from"./if-defined-DdYI9Hka.js";import{s as d,m as c,l as h}from"./load-later-CLWlGLgb.js";import{s as l,a as p,l as g,p as m}from"./confirm-dialog-BBjk0ALK.js";import{a as _,d as u}from"./localize-Bqua9slF.js";import{r as b}from"./security-MXVRrj2B.js";import{b as x,i as f,u as v}from"./child-lock-BgR6AnX9.js";import{r as w,f as y}from"./dwains-holiday-iaGhbsPf.js";import{e as k}from"./dwains-bottom-nav-LcoF4yJo.js";const $=()=>import("./dwains-blueprint-dialog-BSmevC2u.js"),z=(a,t)=>{d(a,"dwains-dashboard-next-blueprint-dialog",$,t)};let C=class extends i{constructor(){super(...arguments),this._add=!1,this._handleChildLockChanged=()=>{this.requestUpdate()},this._t=(a,t)=>_(this._hass,a,t),this._localizedCard=c((a,t)=>g(a,t)),this._maxWidth=c(a=>{if(a?.includes("max_width"))try{return m(a).meta.maxWidth}catch{return}}),this._addBlueprint=()=>{this._canManageDashboard()&&z(this,{onSave:async a=>{await this._mutatePages(t=>[...t.filter(t=>t.id!==a.id),a])&&this._go(a.id)},onReplacement:a=>{this._addReplacement(a)}})},this._editPage=()=>{if(!this._canManageDashboard())return;if(!this._page)return;const a=this._page;z(this,{page:a,onSave:async t=>{await this._mutatePages(a=>a.map(a=>a.id===t.id?t:a))&&(t.id===a.id?window.location.reload():this._go(t.id))}})},this._deletePage=async()=>{if(!this._canManageDashboard())return;if(!this._page)return;const a=this._page;if(!await l(this,{hass:this._hass,title:this._t("layout.delete_page_confirm",{name:a.name}),message:this._t("layout.delete_page_message"),confirmLabel:this._t("common.delete"),destructive:!0}))return;await this._mutatePages(t=>t.filter(t=>t.id!==a.id))&&this._go("home")}}set hass(a){this._hass=a,k(a,this._settings);const t=this.renderRoot?.querySelector("dwains-dashboard-next-card-host");t&&(t.hass=a)}get hass(){return this._hass}setConfig(a){this._add=!!a?.add,this._page=a?.page,this._settings=a?.settings||{},this._hass&&k(this._hass,this._settings)}connectedCallback(){super.connectedCallback(),window.addEventListener(x,this._handleChildLockChanged)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(x,this._handleChildLockChanged)}getCardSize(){return 10}_pageStyle(a){const t=this._maxWidth(a.blueprint);return t?`--dd-page-max-width: ${t}`:void 0}_canManageDashboard(){return!b(this._hass,this._settings)&&!f(w(window.location.pathname))}_dashSegment(){const a=window.location.pathname.split("/")[1];return a&&"lovelace"!==a?a:void 0}_go(a){const t=this._dashSegment();window.location.href=`/${t||"lovelace"}/${a}`}async _mutatePages(a){if(!this._canManageDashboard())return!1;try{return null!==await v(this._hass,this._dashSegment(),(t,e)=>{if(!t)return console.warn("⚠️ Geen strategy in lovelace config — opslaan overgeslagen",e),null;const i=a([...t.pages||[]]);return{...t,pages:i}})}catch(a){return console.error("❌ Opslaan pagina mislukt:",a),y(this,"hass-notification",{message:this._t("layout.save_page_failed",{error:String(a)})}),!1}}async _addReplacement(a){let t;if(!await h(this,async()=>t=await import("./dwains-replacement-manager-dialog-gMU_6FXB.js")))return;const e=this._dashSegment(),i=await this._hass.callWS({type:"lovelace/config",...e?{url_path:e}:{}}).catch(()=>{});t.openReplacementManager(this._hass,i?.strategy||{},async(a,t,i)=>{try{await v(this._hass,e,a=>({...a,blueprint_replacements:p(a?.blueprint_replacements,t,i)})),this._go("home")}catch(a){y(this,"hass-notification",{message:this._t("layout.save_page_failed",{error:String(a)})})}},void 0,a)}render(){return this._add?this._renderAdd():this._page?this._renderPage():s}_renderAdd(){return this._canManageDashboard()?n`
      <div class="add-wrap">
        <ha-card>
          <div class="add-inner">
            <ha-icon icon="mdi:puzzle-plus-outline"></ha-icon>
            <div class="add-title">${this._t("page.add_title")}</div>
            <div class="add-desc">${this._t("page.add_desc")}</div>
            <ha-button appearance="accent" @click=${this._addBlueprint}>
              ${this._t("sidebar.add_blueprint")}
            </ha-button>
          </div>
        </ha-card>
      </div>
    `:s}_renderPage(){const a=this._page;return n`
      <div class="page-wrap" style=${r(this._pageStyle(a))}>
        <div class="page-toolbar">
          <div class="page-title">
            <ha-icon icon=${a.icon||"mdi:puzzle"}></ha-icon>
            <span>${a.name}</span>
          </div>
          <div class="page-actions">
            ${this._canManageDashboard()?n`
              <button
                type="button"
                title=${this._t("common.edit")}
                aria-label=${this._t("common.edit")}
                @click=${this._editPage}
              >
                <ha-icon icon="mdi:pencil"></ha-icon>
              </button>
              <button
                class="danger"
                type="button"
                title=${this._t("common.delete")}
                aria-label=${this._t("common.delete")}
                @click=${this._deletePage}
              >
                <ha-icon icon="mdi:delete"></ha-icon>
              </button>
            `:s}
          </div>
        </div>
        <dwains-dashboard-next-card-host
          .hass=${this._hass}
          .config=${this._localizedCard(a.card,u(this._hass))}
        ></dwains-dashboard-next-card-host>
      </div>
    `}};C.styles=o`:host{display:block}.page-wrap{max-width:var(--dd-page-max-width,none);margin:0 auto;box-sizing:border-box;padding:8px 12px 24px;padding-bottom:var(--dd-next-bottom-nav-space,24px)}.page-toolbar{display:flex;align-items:center;gap:8px;margin-bottom:12px}.page-title{display:flex;align-items:center;gap:8px;font-size:20px;font-weight:600}.page-title ha-icon{--mdc-icon-size:24px;color:var(--primary-color)}.page-actions{margin-left:auto;display:flex;gap:6px}.page-actions button{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;border:none;cursor:pointer;background:var(--secondary-background-color);color:var(--primary-text-color);transition:background-color 0.2s ease,color 0.2s ease}.page-actions button:hover{background:rgba(var(--rgb-primary-color,3,169,244),0.14)}.page-actions button.danger:hover{background:rgba(var(--rgb-error-color,244,67,54),0.16);color:var(--error-color,#f44336)}.page-actions ha-icon{--mdc-icon-size:20px}.page-actions button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}@media (pointer:coarse){.page-actions button{width:44px;height:44px}}dwains-dashboard-next-card-host{display:block}.add-wrap{max-width:520px;margin:40px auto;padding:0 16px}.add-inner{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:32px 24px}.add-inner ha-icon{--mdc-icon-size:48px;color:var(--primary-color)}.add-title{font-size:20px;font-weight:600}.add-desc{font-size:14px;color:var(--secondary-text-color);margin-bottom:8px}@media (max-width:768px){.page-wrap{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))}}`,a([t()],C.prototype,"_page",void 0),a([t()],C.prototype,"_add",void 0),C=a([e("dwains-dashboard-next-page-card")],C);export{C as DwainsPageCard};
