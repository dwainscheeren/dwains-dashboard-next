import{_ as e,n as a,r as s,t}from"./state-Ch1yw9_s.js";import{f as i,a4 as o}from"./dwains-holiday-iaGhbsPf.js";import{i as n,A as r,b as l,r as h,a as d}from"./lit-element-D6iXJla1.js";import{c}from"./dialog-history-RMFevPyc.js";import{q as m}from"./master-action-confirmations-BXLAf-8d.js";import{a as p}from"./localize-Bqua9slF.js";import{S as g,f as _,s as u,a as b}from"./sheet-drag-controller-BawpeGVj.js";import{d as y}from"./dialog-sheet-styles-Dn0aDo3L.js";import"./dd-house-power-panel-PZUs54wW.js";import"./security-MXVRrj2B.js";import"./domain-names-Cdnd_Ju6.js";import"./directive-BcM-F-Rh.js";import"./energy-prefs-DY5I1NyA.js";import"./card-guard-CenOfPnq.js";import"./child-lock-BgR6AnX9.js";let f=class extends n{constructor(){super(...arguments),this._mobileSheetAnimated=!1,this._sheetDrag=new g(this,{getPanel:()=>_(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()}),this._handleViewEnergy=()=>{const e=this._params?.onViewEnergy;e?c(this.localName,()=>this.closeDialog(),e):this.closeDialog()}}_t(e,a){return p(this.hass,e,a)}showDialog(e){this._params=e,this._mobileSheetAnimated=!1}closeDialog(){this._params=void 0,this._mobileSheetAnimated=!1,i(this,"dialog-closed",{dialog:this.localName})}connectedCallback(){super.connectedCallback(),this._sheetDrag.attach()}disconnectedCallback(){super.disconnectedCallback(),this._sheetDrag.detach()}updated(e){super.updated(e),!this._mobileSheetAnimated&&this._params&&u()&&requestAnimationFrame(()=>{b(_(this.renderRoot.querySelector("ha-dialog")))&&(this._mobileSheetAnimated=!0)})}render(){if(!this._params)return r;const e=this._t("home.house_power_usage");return l`
      <ha-dialog
        open
        width="large"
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
            <span class="dialog-title-icon" aria-hidden="true">
              <ha-icon icon="mdi:flash"></ha-icon>
            </span>
            <span class="dialog-title-text">${e}</span>
          </span>
          ${this._params.onViewEnergy?l`
            <button
              slot="actionItems"
              class="dialog-header-link"
              type="button"
              aria-label=${this._t("navigation.view_energy_sensors")}
              @click=${this._handleViewEnergy}
            >
              <span class="label-long">${this._t("navigation.view_energy_sensors")}</span>
              <span class="label-short">${this._t("devices.energy")}</span>
              <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
            </button>
          `:r}
        </ha-dialog-header>

        <div class="content">
          <dwains-dashboard-next-house-power-panel
            .hass=${this.hass}
            .config=${this._params.config}
          ></dwains-dashboard-next-house-power-panel>
        </div>
      </ha-dialog>
    `}};f.styles=[y,d`
    :host {
      --dialog-accent: ${h(m("energy"))};
      --domain-color: ${h(m("energy"))};
    }
  `],e([a({attribute:!1})],f.prototype,"hass",void 0),e([s()],f.prototype,"_params",void 0),f=e([t("dwains-dashboard-next-house-power-dialog")],f);export{f as DwainsHousePowerDialog};
