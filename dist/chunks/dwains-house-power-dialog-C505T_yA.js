import{_ as e,n as a,r as s,t}from"./state-Ch1yw9_s.js";import{f as i,a4 as o}from"./dwains-holiday-Z8uMZ2s6.js";import{i as n,A as l,b as r,r as h,a as d}from"./lit-element-D6iXJla1.js";import{S as c,f as p,c as m,s as g,a as _}from"./sheet-drag-controller-BiN7rrrb.js";import{w as u}from"./master-action-confirmations-FLtAOYiM.js";import{a as b}from"./localize-CQPK1qM2.js";import{d as y}from"./dialog-sheet-styles-Dn0aDo3L.js";import"./dd-house-power-panel-DtUxMz4z.js";import"./security-MXVRrj2B.js";import"./directive-BcM-F-Rh.js";import"./confirm-dialog-bbnOmYR_.js";import"./energy-prefs-DY5I1NyA.js";import"./card-guard-BEkjRzlA.js";import"./child-lock-BqGiD1Rl.js";let w=class extends n{constructor(){super(...arguments),this._mobileSheetAnimated=!1,this._sheetDrag=new c(this,{getPanel:()=>p(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()}),this._handleViewEnergy=()=>{const e=this._params?.onViewEnergy;e?m(this.localName,()=>this.closeDialog(),e):this.closeDialog()}}_t(e,a){return b(this.hass,e,a)}showDialog(e){this._params=e,this._mobileSheetAnimated=!1}closeDialog(){this._params=void 0,this._mobileSheetAnimated=!1,i(this,"dialog-closed",{dialog:this.localName})}connectedCallback(){super.connectedCallback(),this._sheetDrag.attach()}disconnectedCallback(){super.disconnectedCallback(),this._sheetDrag.detach()}updated(e){super.updated(e),!this._mobileSheetAnimated&&this._params&&g()&&requestAnimationFrame(()=>{_(p(this.renderRoot.querySelector("ha-dialog")))&&(this._mobileSheetAnimated=!0)})}render(){if(!this._params)return l;const e=this._t("home.house_power_usage");return r`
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
          ${this._params.onViewEnergy?r`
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
          `:l}
        </ha-dialog-header>

        <div class="content">
          <dwains-dashboard-next-house-power-panel
            .hass=${this.hass}
            .config=${this._params.config}
          ></dwains-dashboard-next-house-power-panel>
        </div>
      </ha-dialog>
    `}};w.styles=[y,d`
    :host {
      --dialog-accent: ${h(u("energy"))};
      --domain-color: ${h(u("energy"))};
    }
  `],e([a({attribute:!1})],w.prototype,"hass",void 0),e([s()],w.prototype,"_params",void 0),w=e([t("dwains-dashboard-next-house-power-dialog")],w);export{w as DwainsHousePowerDialog};
