import{_ as t,n as e,r as a,t as s}from"./state-Ch1yw9_s.js";import{f as i,a4 as o}from"./dwains-holiday-BreLyMo8.js";import{i as l,A as n,b as r,a as h}from"./lit-element-D6iXJla1.js";import{a as d}from"./localize-BQrUnnjc.js";import{S as c,f as p,s as m,a as u}from"./sheet-drag-controller-BawpeGVj.js";import"./dwains-entity-list-DlMuHJPo.js";import{d as g}from"./dialog-sheet-styles-Dn0aDo3L.js";import"./security-MXVRrj2B.js";import"./domain-names-CgO3c00p.js";import"./directive-BcM-F-Rh.js";const _=new Set(["light","switch","cover","climate","media_player","lock","fan","vacuum","scene","script"]);let v=class extends l{constructor(){super(...arguments),this._value=[],this._sheetAnimated=!1,this._sheetDrag=new c(this,{getPanel:()=>p(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()}),this._filter=t=>{const e=this._params?.domains;return!e||e.includes(t.entity_id.split(".")[0])},this._priority=t=>_.has(t.entity_id.split(".")[0])}showDialog(t){this._params=t,this._value=[...t.value],this._sheetAnimated=!1}closeDialog(){const t=this._params;this._params=void 0,t&&(t.value.length!==this._value.length||t.value.some((t,e)=>t!==this._value[e]))&&t.onSave(this._value),i(this,"dialog-closed",{dialog:this.localName})}connectedCallback(){super.connectedCallback(),this._sheetDrag.attach()}disconnectedCallback(){super.disconnectedCallback(),this._sheetDrag.detach()}updated(t){super.updated(t),!this._sheetAnimated&&this._params&&m()&&requestAnimationFrame(()=>{u(p(this.renderRoot.querySelector("ha-dialog")))&&(this._sheetAnimated=!0)})}render(){if(!this._params)return n;const t=d(this.hass,"common.done");return r`
      <ha-dialog
        open
        width="medium"
        @closed=${this.closeDialog}
        @cancel=${()=>this.closeDialog()}
        .heading=${this._params.title}
        .type=${""}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button slot="navigationIcon" .path=${o} .label=${t} @click=${this.closeDialog}></ha-icon-button>
          <span slot="title" class="dialog-title"><span class="dialog-title-text">${this._params.title}</span></span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${this.closeDialog}>
            <span>${t}</span>
          </button>
        </ha-dialog-header>
        <div class="content">
          <dwains-dashboard-next-entity-list
            picker-only
            .hass=${this.hass}
            .value=${this._value}
            .entityFilter=${this._filter}
            .priority=${this._priority}
            @dd-entities-changed=${t=>{t.stopPropagation(),this._value=t.detail.value}}
          ></dwains-dashboard-next-entity-list>
        </div>
      </ha-dialog>
    `}};v.styles=[g,h`:host{--dialog-accent:var(--primary-color);--ha-dialog-width-md:620px}`],t([e({attribute:!1})],v.prototype,"hass",void 0),t([a()],v.prototype,"_params",void 0),t([a()],v.prototype,"_value",void 0),v=t([s("dwains-dashboard-next-picker-dialog")],v);export{v as DwainsPickerDialog};
