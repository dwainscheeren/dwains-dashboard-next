import{_ as t,n as i,t as e,r as a}from"./state-Ch1yw9_s.js";import{f as o,C as n,ae as s,G as r,t as c}from"./dwains-holiday-DsGBIjUV.js";import{r as d,a as l,i as h,A as m,b as p}from"./lit-element-D6iXJla1.js";import{c as u,g,a as _}from"./domain-names-CdkNesSi.js";import{o as f}from"./if-defined-DdYI9Hka.js";import{m as y}from"./load-later-dg3aNqdP.js";import{z as b,R as v,v as x,E as w,o as $,w as k,W as C,r as E,t as S,b as A,d as j,k as z,N as D,O as I,y as T,D as L,j as O,u as N,h as M}from"./master-action-confirmations-DyNWm54T.js";import{a as B,c as U,b as R}from"./localize-Cb8Hkx7x.js";import{s as V}from"./confirm-dialog-C4ZS82mD.js";import{f as q,a as F}from"./dwains-bottom-nav-C8z-uKOX.js";import{g as G}from"./security-MXVRrj2B.js";import{D as P,t as K,u as W,v as H,w as Y,x as Q,d as X,q as J,c as Z,o as tt,T as it}from"./card-guard-DdNpaQbz.js";import{c as et}from"./dialog-history-RMFevPyc.js";import{A as at,B as ot,C as nt}from"./dwains-layout-card-BmLJAaM8.js";import{t as st,p as rt}from"./now-playing-nJ8Lioa7.js";import{b as ct,i as dt}from"./child-lock-BuNfyZJ1.js";import{S as lt,f as ht,s as mt,a as pt}from"./sheet-drag-controller-BawpeGVj.js";import{d as ut}from"./dialog-sheet-styles-Dn0aDo3L.js";import{r as gt}from"./room-action-styles-B8WKMjFv.js";import"./directive-BcM-F-Rh.js";import"./energy-prefs-DY5I1NyA.js";let _t=class extends h{constructor(){super(...arguments),this.name="",this.stateLabel="",this.picture="",this.icon="mdi:account",this.presence="unknown"}render(){return p`
      <button
        class="tile is-${this.presence}"
        type="button"
        aria-label=${this.stateLabel?`${this.name}: ${this.stateLabel}`:this.name}
      >
        <span class="avatar ${this.picture?"has-picture":""}" aria-hidden="true">
          ${this.picture?p`<img src=${this.picture} alt="" loading="lazy" decoding="async">`:p`<ha-icon icon=${this.icon}></ha-icon>`}
        </span>
        <span class="copy">
          <span class="name">${this.name}</span>
          ${this.stateLabel?p`<span class="state">${this.stateLabel}</span>`:m}
        </span>
        <ha-icon class="chevron" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
      </button>
    `}};_t.styles=l`
    :host {
      --person-color: ${d(b("person"))};
      --person-home-color: #2f9b62;
      display: block;
      min-width: 0;
    }

    .tile {
      width: 100%;
      min-height: 62px;
      padding: 10px 12px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 12px;
      border: 0;
      border-radius: 14px;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      text-align: left;
      cursor: pointer;
      box-shadow:
        0 10px 24px rgba(15, 23, 42, 0.05),
        inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 6%, transparent);
      -webkit-tap-highlight-color: transparent;
      transition:
        transform 0.18s ease,
        box-shadow 0.18s ease;
    }

    .tile:hover {
      box-shadow:
        0 14px 28px rgba(15, 23, 42, 0.08),
        inset 0 0 0 1px color-mix(in srgb, var(--primary-color) 14%, transparent);
    }

    .tile:active {
      transform: scale(0.985);
    }

    .tile:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .avatar {
      width: 40px;
      height: 40px;
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: 999px;
      color: var(--person-color);
      background: color-mix(in srgb, var(--person-color) 13%, transparent);
    }

    .avatar ha-icon {
      --mdc-icon-size: 22px;
    }

    .avatar.has-picture {
      background: var(--secondary-background-color);
    }

    .avatar img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }

    .copy {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .name,
    .state {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .name {
      font-size: 14px;
      font-weight: 850;
      line-height: 1.15;
    }

    .state {
      color: var(--secondary-text-color);
      font-size: 12px;
      font-weight: 750;
      line-height: 1.15;
    }

    .is-home .state {
      color: var(--person-home-color);
    }

    .is-home .avatar {
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--person-home-color) 55%, transparent);
    }

    /* No tracker: neutral, clearly not home, away or in a zone. */
    .is-unknown .avatar {
      opacity: 0.6;
      filter: grayscale(1);
    }

    .is-unknown .state {
      color: var(--disabled-text-color, var(--secondary-text-color));
      font-style: italic;
    }

    .chevron {
      --mdc-icon-size: 18px;
      flex: 0 0 auto;
      color: color-mix(in srgb, var(--primary-text-color) 38%, transparent);
    }

    @media (prefers-reduced-motion: reduce) {
      .tile {
        transition: none;
      }

      .tile:active {
        transform: none;
      }
    }
  `,t([i({attribute:!1})],_t.prototype,"name",void 0),t([i({attribute:!1})],_t.prototype,"stateLabel",void 0),t([i({attribute:!1})],_t.prototype,"picture",void 0),t([i({attribute:!1})],_t.prototype,"icon",void 0),t([i({attribute:!1})],_t.prototype,"presence",void 0),_t=t([e("dwains-dashboard-next-person-tile")],_t);const ft=l`.room-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}.room-card{--room-accent:var(--primary-color);min-width:0;padding:14px;border-radius:16px;background:var(--card-background-color);box-shadow:0 14px 34px rgba(15,23,42,0.06),inset 0 0 0 1px rgba(15,23,42,0.04)}.room-card.is-full{grid-column:1 / -1}.room-head{min-height:40px;margin-bottom:12px;display:flex;align-items:center;gap:10px}.room-icon{width:36px;height:36px;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;border-radius:11px;color:var(--room-accent);background:color-mix(in srgb,var(--room-accent) 13%,transparent)}.room-icon ha-icon{--mdc-icon-size:20px}.room-name{flex:1;min-width:0;margin:0;overflow:hidden;color:var(--primary-text-color);font-size:16px;font-weight:850;line-height:1.15;text-overflow:ellipsis;white-space:nowrap}.room-count{color:var(--secondary-text-color);font-size:13px;font-weight:750;font-variant-numeric:tabular-nums}.room-entities{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}.room-card.is-full .room-entities{grid-template-columns:repeat(3,minmax(0,1fr))}.domain-entity-card:focus-visible,.domain-entity-action:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}.domain-entity-card.is-row{min-height:64px;padding:10px 12px;flex-direction:row;align-items:center;justify-content:flex-start;gap:12px;border-radius:14px;background:var(--primary-background-color);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--primary-text-color) 7%,transparent)}.domain-entity-card.is-row.is-active{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--entity-color) 24%,transparent)}.domain-entity-card.is-row .domain-entity-copy{flex:1}.domain-entity-card.is-row .domain-entity-name{font-size:14px;line-height:1.15}.domain-entity-card.is-row .domain-entity-status{margin-top:3px}.person-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:10px}@media (pointer:coarse){.domain-entity-card.is-row .domain-cover-action{width:34px;height:34px}.domain-entity-toggle,.domain-entity-more,.domain-lock-action{position:relative}.domain-entity-toggle::after,.domain-entity-more::after,.domain-lock-action::after{content:"";position:absolute;top:50%;left:50%;width:44px;height:44px;transform:translate(-50%,-50%)}}@media (min-width:601px) and (max-width:1000px){.room-card.is-full .room-entities{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:2000px){:host{--mdc-dialog-max-width:1280px}.room-card.is-full .room-entities{grid-template-columns:repeat(4,minmax(0,1fr))}}@media (max-width:600px){.room-grid{grid-template-columns:minmax(0,1fr);gap:12px}.room-card{padding:12px;border-radius:14px}.room-card.is-full{grid-column:auto}.room-card .room-entities,.room-card.is-full .room-entities,.person-grid{grid-template-columns:minmax(0,1fr)}}@media (prefers-reduced-motion:reduce){.domain-entity-card,.domain-entity-action,.domain-entity-toggle::before{transition:none}}`,yt="__people__";let bt=class extends h{constructor(){super(...arguments),this._deviceCommands=new P(()=>this.requestUpdate()),this._groupedEntities={},this._loading=!0,this._optimisticEntityStates={},this._entityCards=new Map,this._mobileSheetAnimated=!1,this._sheetDrag=new lt(this,{getPanel:()=>ht(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()}),this._orderGroups=y((t,i,e)=>{const a=Object.entries(t).map(([t,i])=>({areaId:t,...i}));if(!i||a.length<2)return a;const o=v(i.areas||[],x(i),e).map(t=>t.area_id);return K(a,o,e)}),this._handleViewAll=()=>{const t=this._params?.onViewAll;t?et(this.localName,()=>this.closeDialog(),t):this.closeDialog()},this._handleGuardChanged=()=>{this.requestUpdate()}}_t(t,i){return B(this.hass,t,i)}_tp(t,i){return U(this.hass,t,i)}async showDialog(t){this._params=t,this._loading=!0,this._mobileSheetAnimated=!1,await this._loadEntities()}closeDialog(){this._params=void 0,this._groupedEntities={},this._optimisticEntityStates={},this._entityCards.clear(),this._mobileSheetAnimated=!1,this._updateInterval&&(clearInterval(this._updateInterval),this._updateInterval=void 0),void 0!==this._optimisticCleanupTimer&&(window.clearTimeout(this._optimisticCleanupTimer),this._optimisticCleanupTimer=void 0),o(this,"dialog-closed",{dialog:this.localName})}updated(t){super.updated(t),t.has("hass")&&this.hass&&this._params&&!this._loading&&(this._reconcileOptimisticEntityStates(),this._updateEntityCards()),this._animateMobileSheetIn()}connectedCallback(){super.connectedCallback(),window.addEventListener(w,this._handleGuardChanged),window.addEventListener(ct,this._handleGuardChanged),this._sheetDrag.attach()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(w,this._handleGuardChanged),window.removeEventListener(ct,this._handleGuardChanged),this._sheetDrag.detach(),void 0!==this._optimisticCleanupTimer&&(window.clearTimeout(this._optimisticCleanupTimer),this._optimisticCleanupTimer=void 0)}_animateMobileSheetIn(){!this._mobileSheetAnimated&&this._params&&mt()&&requestAnimationFrame(()=>{pt(ht(this.renderRoot.querySelector("ha-dialog")))&&(this._mobileSheetAnimated=!0)})}async _loadEntities(){if(!this._params||!this.hass)return;const{domain:t,areaId:i,config:e,filterByUnitOfMeasurement:a,deviceClass:o,entityIds:s,entityAreas:r}=this._params,c={},d=$(e),l=k(e),h=G(this.hass),m="person"===t,p=s?.length?s.map(t=>this.hass.states[t]).filter(t=>Boolean(t)):[...n(this.hass.states,t)],u=[],g=new Set;p.forEach(n=>{const s=n.entity_id;if(g.has(s))return;if(g.add(s),s.split(".")[0]!==t)return;if(!C(h[s]))return;if(m)return void u.push({entity_id:s,hidden:!1});if("unavailable"===n.state)return;const c=l.get(s),d=r?.[s],p=d||E(this.hass,e,s,c);if(p&&(!i||p===i)&&(d||S(this.hass,e,s,p,c))){if(a){if(n.attributes?.unit_of_measurement!==a)return}else if("binary_sensor"===t&&o){const t=n.attributes?.device_class;if(t!==o)return}u.push({entity_id:s,area_id:p,hidden:!1})}}),m?u.length&&(c[yt]={areaName:this._t("home.people"),entities:u}):u.forEach(t=>{const i=t.area_id,e=d.get(i);e&&(c[i]||(c[i]={areaName:e.name,entities:[]}),c[i].entities.push(t))}),this._groupedEntities=c,this._loading=!1,this._updateInterval||(this._updateInterval=window.setInterval(()=>{this._checkForEntityChanges()},1e3))}_checkForEntityChanges(){if(!this._params||!this.hass||this._loading)return;const{domain:t,filterByUnitOfMeasurement:i,deviceClass:e}=this._params;let a=!1;Object.entries(this._groupedEntities).forEach(([o,n])=>{n.entities.forEach(o=>{const n=this.hass.states[o.entity_id];if(!n)return void(a=!0);this._shouldEntityBeVisible(n,t,i,e)||(a=!0)})}),a&&this._loadEntities()}_shouldEntityBeVisible(t,i,e,a){return"person"===i||"unavailable"!==t.state&&(e?t.attributes?.unit_of_measurement===e:"binary_sensor"!==i||!a||t.attributes?.device_class===a)}_updateEntityCards(){this._entityCards.forEach((t,i)=>{t&&"hass"in t&&(t.hass=this.hass)})}render(){if(!this._params)return m;const{domain:t,filterByUnitOfMeasurement:i,deviceClass:e,customTitle:a}=this._params;let o=a||this._getLocalizedDomainTitle(t);if("W"===i)o=this._t("dialog.power_sensors");else if(e){o={motion:this._t("dialog.motion_sensors"),door:this._t("dialog.door_sensors"),window:this._t("dialog.window_sensors"),smoke:this._t("dialog.smoke_sensors"),gas:this._t("dialog.gas_sensors"),moisture:this._t("dialog.moisture_sensors"),occupancy:this._t("dialog.occupancy_sensors"),opening:this._t("dialog.opening_sensors"),presence:this._t("dialog.presence_sensors"),safety:this._t("dialog.safety_sensors"),tamper:this._t("dialog.tamper_sensors"),vibration:this._t("dialog.vibration_sensors")}[e]||this._getLocalizedDomainTitle(t)}const n=!0===this._params.homeInformation;return p`
      <ha-dialog
        open
        width="large"
        @closed=${this.closeDialog}
        @cancel=${()=>this.closeDialog()}
        .heading=${o}
        .type=${""}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button
            slot="navigationIcon"
            .label=${this._t("common.close")}
            .path=${s}
            @click=${()=>this.closeDialog()}
          ></ha-icon-button>
          ${n?p`
            <span slot="title" class="dialog-title" style=${`--dialog-accent: ${this._headerColor()};`}>
              <span class="dialog-title-icon" aria-hidden="true">
                <ha-icon icon=${this._headerIcon()}></ha-icon>
              </span>
              <span class="dialog-title-text">${o}</span>
            </span>
          `:p`<span slot="title">${o}</span>`}
          ${n&&this._params.onViewAll?p`
            <button
              slot="actionItems"
              class="dialog-header-link"
              type="button"
              aria-label=${this._params.viewAllLabel||this._t("navigation.open_devices")}
              @click=${this._handleViewAll}
            >
              <span class="label-long">${this._params.viewAllLabel||this._t("navigation.open_devices")}</span>
              <span class="label-short">${this._t("devices.title")}</span>
              <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
            </button>
          `:m}
        </ha-dialog-header>

        <div class="content ${st(this._params.config?.settings)} ${n?"home-information":""}">
          ${this._loading?p`<div class="loading">${this._t("common.loading")}</div>`:this._renderContent()}
        </div>
      </ha-dialog>
    `}_headerIcon(){const t=this._params;if(!t)return"mdi:information-outline";const[i,e]=(t.deviceViewKey||"").split("."),a=i||t.domain,o=e||t.deviceClass;return"person"===a?"mdi:account-group":"sensor"!==a||o?o?A(a,o):j(a):"mdi:home-thermometer-outline"}_headerColor(){const t=this._params;if(!t)return b("");const[i,e]=(t.deviceViewKey||"").split(".");return this._entityColor(i||t.domain,e||t.deviceClass)}_renderContent(){if(this._params?.customEntities)return this._renderCustomEntities();const t=this._allDialogEntities();return 0===t.length?p`
        <div class="empty-state">
          <ha-icon icon="mdi:information-outline"></ha-icon>
          <div class="empty-state-text">
            ${this._t("dialog.active_empty")}
          </div>
        </div>
      `:this._params?.homeInformation?this._renderHomeInformation(t):p`
      ${this._renderViewAllAction()}
      ${this._renderDomainActions(t)}
      ${u(this._orderedGroups(),t=>t.areaId,t=>this._renderAreaSection(t.areaId,t))}
    `}_orderedGroups(){return this._orderGroups(this._groupedEntities,this._params?.config,R(this.hass))}_renderHomeInformation(t){return"person"===this._params?.domain?p`
        <div class="person-grid">
          ${u(t,t=>t.entity_id,t=>this._renderPersonTile(t.entity_id))}
        </div>
      `:p`
      ${this._renderDomainActions(t)}
      <div class="room-grid">
        ${u(this._orderedGroups(),t=>t.areaId,t=>this._renderRoomCard(t))}
      </div>
    `}_renderPersonTile(t){const i=this.hass.states[t];if(!i)return m;const e=W(i.state),a=i.attributes?.friendly_name||G(this.hass)[t]?.name||t.split(".")[1]||t,o="unknown"===e?this._t("person.no_location"):"home"===e?this._t("person.home"):"away"===e?this._t("person.away"):q(this.hass,i);return p`
      <dwains-dashboard-next-person-tile
        .name=${a}
        .stateLabel=${o}
        .picture=${i.attributes?.entity_picture||""}
        .icon=${G(this.hass)[t]?.icon||i.attributes?.icon||j("person")}
        .presence=${e}
        @click=${()=>this._showMoreInfo(t)}
      ></dwains-dashboard-next-person-tile>
    `}_renderRoomCard(t){const i=this._params?.domain||"",e=$(this._params?.config).get(t.areaId),a=this._entityColor(i,this._params?.deviceClass),o=`room-${t.areaId}`,n="sensor"===i;return p`
      <section
        class="room-card ${H(t.entities.length)?"is-compact":"is-full"}"
        style=${`--room-accent: ${a};`}
        aria-labelledby=${o}
      >
        <header class="room-head">
          <span class="room-icon" aria-hidden="true">
            <ha-icon icon=${e?z(e):"mdi:home"}></ha-icon>
          </span>
          <h3 class="room-name" id=${o}>${t.areaName}</h3>
          ${this._renderRoomAction(t,i)}
        </header>
        <div class="room-entities">
          ${u(t.entities,t=>t.entity_id,t=>this._renderEntityCard(t,n?this._sensorMeta(t.entity_id):"","row"))}
        </div>
      </section>
    `}_sensorMeta(t){const i=this.hass.states[t]?.attributes?.device_class;return i?g(this.hass,i):""}_renderRoomAction(t,i){const e=t.entities.map(t=>t.entity_id).filter(t=>r(this.hass.states[t])),a=Y(e,t=>{const e=this._getEffectiveEntityState(this.hass.states[t]);return this._isEntityActiveForUi(e,i)}),o=Q(i,a,e.length);if(!o)return p`<span class="room-count">${t.entities.length}</span>`;if("toggle"===o.mode){const i=this._t("turn_off"===o.action?"action.turn_off_all":"action.turn_on_all");return p`
        <button
          class="room-toggle ${o.checked?"is-on":""}"
          type="button"
          role="switch"
          aria-checked=${o.checked?"true":"false"}
          aria-label=${`${t.areaName}: ${this._t("area_header.on_count",{active:o.activeCount,total:o.totalCount})}`}
          title=${i}
          @click=${()=>this._runRoomAction(t,e,o.action,i)}
        >
          <span aria-hidden="true">${o.activeCount}/${o.totalCount}</span>
          <span class="room-toggle-track" aria-hidden="true"></span>
        </button>
      `}return p`
      <div class="room-segmented" role="group" aria-label=${t.areaName}>
        ${o.items.map(i=>{const a=this._t(i.labelKey),o=this._eligibleActionIds(e,i.action);return p`
            <button
              class="room-segment ${i.current?"is-current":""}"
              type="button"
              title=${a}
              aria-label=${this._t("action.entity_action",{action:a,name:t.areaName})}
              aria-disabled=${o.length?m:"true"}
              @click=${()=>this._runRoomAction(t,o,i.action,a)}
            >
              <ha-icon icon=${i.icon} aria-hidden="true"></ha-icon>
            </button>
          `})}
      </div>
    `}async _runRoomAction(t,i,e,a){if(!i.length)return;const o=this._params?.domain||"",n=D(this._params?.config?.settings,o)||I(this._params?.config?.settings,i,this.hass?.states);if(X(e,n)){if(!await V(this,{hass:this.hass,title:a,message:this._t("action.confirm_master_action",{count:i.length,area:t.areaName}),confirmLabel:a,destructive:J(e),container:this.renderRoot.querySelector("ha-dialog")||void 0}))return}await this._executeBulkAction(i,e)}_renderViewAllAction(){return this._params?.onViewAll?p`
      <div class="domain-actions">
        <button
          class="dialog-view-all"
          type="button"
          @click=${this._handleViewAll}
        >
          <span>${this._params.viewAllLabel||this._t("common.view_all")}</span>
          <ha-icon icon="mdi:chevron-right"></ha-icon>
        </button>
      </div>
    `:m}_renderCustomEntities(){const{customEntities:t,customDescription:i}=this._params;return t&&0!==t.length?p`
      ${i?p`
        <div class="custom-description">
          <ha-icon icon="mdi:information-outline"></ha-icon>
          <p>${i}</p>
        </div>
      `:m}

      <div class="entity-section">
        <div class="entities-grid">
          ${u(t,t=>t,t=>this._renderEntityCard({entity_id:t,hidden:!1}))}
        </div>
      </div>
    `:p`
        <div class="empty-state">
          <ha-icon icon="mdi:check-circle-outline"></ha-icon>
          <div class="empty-state-text">
            ${this._t("dialog.problem_empty")}
          </div>
        </div>
      `}_allDialogEntities(){return Object.values(this._groupedEntities).flatMap(t=>t.entities)}_renderDomainActions(t){const i=this._params?.domain||"",e=t.map(t=>t.entity_id).filter(t=>this.hass.states[t]);if(!e.length)return m;const a=this._entityColor(i),o=(t,i,o)=>{const n=this._eligibleActionIds(e,o);return p`
      <button
        class="domain-action-button"
        type="button"
        style=${`--domain-color: ${a};`}
        aria-disabled=${n.length?m:"true"}
        @click=${()=>this._runBulkDomainAction(n,o,t)}
      >
        <ha-icon icon=${i}></ha-icon>
        <span>${t}</span>
      </button>
    `};return["light","switch","fan","input_boolean"].includes(i)?p`
        <div class="domain-actions">
          ${o(this._t("action.turn_on_all"),"mdi:power","turn_on")}
          ${o(this._t("action.turn_off_all"),"mdi:power-off","turn_off")}
        </div>
      `:"cover"===i?p`
        <div class="domain-actions">
          ${o(this._t("action.open_all"),"mdi:arrow-up","open_cover")}
          ${o(this._t("action.close_all"),"mdi:arrow-down","close_cover")}
        </div>
      `:"lock"===i?p`
        <div class="domain-actions">
          ${o(this._t("action.unlock_all"),"mdi:lock-open-variant-outline","unlock")}
          ${o(this._t("action.lock_all"),"mdi:lock-outline","lock")}
        </div>
      `:m}_renderAreaSection(t,i){const e=t===yt?"mdi:account-group":$(this._params?.config).get(t)?.icon||"";return p`
      <div class="area-section">
        <div class="area-header">
          ${e?p`
            <div class="area-icon">
              <ha-icon icon="${e}"></ha-icon>
            </div>
          `:m}
          <div class="area-name">${i.areaName}</div>
          <div class="entity-count">${i.entities.length}</div>
        </div>
        <div class="entities-grid">
          ${u(i.entities,t=>t.entity_id,t=>this._renderEntityCard(t,i.areaName))}
        </div>
      </div>
    `}_renderEntityCard(t,i,e="tile"){const a=this.hass.states[t.entity_id];if(!a)return m;const o=this._getEffectiveEntityState(a),n=t.entity_id.split(".")[0]||"unknown";if("todo"===n)return p`
        <div class="domain-todo-list-card" data-entity=${t.entity_id}>
          <dwains-dashboard-next-card-host
            eager
            .hass=${this.hass}
            .config=${{type:"todo-list",entity:t.entity_id}}
          ></dwains-dashboard-next-card-host>
        </div>
      `;const s=o.attributes?.device_class,r=G(this.hass)[t.entity_id]?.icon||o.attributes?.icon||A(n,s)||j(n),c=o.attributes?.friendly_name||G(this.hass)[t.entity_id]?.name||t.entity_id,d=this._entityAreaName(t),l=T(c,d,this._params?.config?.settings,G(this.hass)[t.entity_id]?.name),h=this._isEntityActiveForUi(o,n),u=this._isUnavailable(o),g=!u&&L(this._params?.config?.settings,t.entity_id),_=this._tileTapOptions(t.entity_id,g),y=this._entityStatusText(o,n),b=this._deviceCommands.isPending(t.entity_id)?`${y} · ${this._t("common.loading")}`:y,v="row"===e?l:c,x=this._t("action.entity_action",{action:this._t("action.more_info"),name:v}),w=p`
      <button
        class="tile-surface"
        type="button"
        role=${f(g?"switch":void 0)}
        aria-checked=${f(g?String(h):void 0)}
        aria-label=${g?v:x}
        aria-description=${b}
        ${at(_)}
      ></button>
    `,$=g?p`
      <button
        class="domain-entity-action domain-entity-more"
        type="button"
        title=${x}
        aria-label=${x}
        @click=${()=>this._showMoreInfo(t.entity_id)}
      ><ha-icon icon="mdi:information-outline"></ha-icon></button>
    `:this._renderEntityActions(o,n,h),k=["domain-entity-card",`domain-entity-${n}`,"row"===e?"is-row":"",h?"is-active":"is-off",u?"is-unavailable":"",g?"tap-toggles":"",rt(n)?"lights-up":"",...this._guardClasses(t.entity_id)].join(" "),C=O.isArmed(t.entity_id)?this._t("guard.tap_again"):b;return"row"===e?p`
        <article
          class=${k}
          style=${`--entity-color: ${this._entityColor(n,s)};`}
        >
          ${w}
          <div class="domain-entity-icon" aria-hidden="true">
            <ha-icon icon=${r}></ha-icon>
          </div>
          <div class="domain-entity-copy" aria-hidden="true">
            ${i?p`<div class="domain-entity-meta">${i}</div>`:m}
            <div class="domain-entity-name">${l}</div>
            <div class="domain-entity-status">${C}</div>
          </div>
          ${$}
        </article>
      `:p`
      <article
        class=${k}
        style=${`--entity-color: ${this._entityColor(n,s)};`}
      >
        ${w}
        <div class="domain-entity-top">
          <div class="domain-entity-icon" aria-hidden="true">
            <ha-icon icon=${r}></ha-icon>
          </div>
          ${$}
        </div>
        <div class="domain-entity-copy" aria-hidden="true">
          <div class="domain-entity-meta">${i||d||this._t("dialog.no_area")}</div>
          <div class="domain-entity-name">${l}</div>
          <div class="domain-entity-status">${C}</div>
        </div>
      </article>
    `}_renderEntityActions(t,i,e){const a=this._entityActionKind(i),o=this._isUnavailable(t),n=this._entityDisplayName(t),s=t=>this._t("action.entity_action",{action:t,name:n});if("toggle"===a)return p`
        <button
          class="domain-entity-action domain-entity-toggle"
          type="button"
          role="switch"
          aria-checked=${e?"true":"false"}
          title=${e?this._t("action.turn_off"):this._t("action.turn_on")}
          aria-label=${n}
          ?disabled=${o}
          @click=${e=>this._handleEntityToggle(e,t,i)}
        ></button>
      `;if("cover"===a)return this._renderCoverActions(t);if("lock"===a){const i=["unlocked","open"].includes(t.state),e="locked"===t.state?"unlock":"lock",a=this._t(`action.${e}`);return p`
        <button
          class="domain-entity-action domain-lock-action ${i?"is-unlocked":""}"
          type="button"
          title=${a}
          aria-label=${s(a)}
          ?disabled=${o}
          aria-disabled=${this._deviceCommands.canSend(t,e)?m:"true"}
          @click=${()=>{this._sendDeviceCommand(t.entity_id,e)}}
        >
          <ha-icon icon=${i?"mdi:lock-open-variant-outline":"mdi:lock-outline"}></ha-icon>
        </button>
      `}return p`
      <span class="domain-entity-action domain-entity-more" aria-hidden="true">
        <ha-icon icon="mdi:chevron-right"></ha-icon>
      </span>
    `}_renderCoverActions(t){const i=String(t?.state||"").toLowerCase(),e=this._isUnavailable(t),a=Z(t,"open_cover"),o=Z(t,"close_cover"),n=Z(t,"stop_cover"),s=this._entityDisplayName(t),r=t=>this._t("action.entity_action",{action:t,name:s});return p`
      <div class="domain-cover-actions" @click=${t=>t.stopPropagation()}>
        ${a?p`
          <button
            class="domain-entity-action domain-cover-action ${"opening"===i?"active":""}"
            type="button"
            title=${this._t("action.open")}
            aria-label=${r(this._t("action.open"))}
            ?disabled=${e}
            aria-disabled=${this._deviceCommands.canSend(t,"open_cover")?m:"true"}
            @click=${()=>{this._sendDeviceCommand(t.entity_id,"open_cover")}}
          >
            <ha-icon icon="mdi:arrow-up"></ha-icon>
          </button>
        `:m}
        ${n?p`
          <button
            class="domain-entity-action domain-cover-action ${"opening"===i||"closing"===i?"active":""}"
            type="button"
            title=${this._t("action.stop")}
            aria-label=${r(this._t("action.stop"))}
            ?disabled=${e}
            aria-disabled=${this._deviceCommands.canSend(t,"stop_cover")?m:"true"}
            @click=${()=>{this._sendDeviceCommand(t.entity_id,"stop_cover")}}
          >
            <ha-icon icon="mdi:stop"></ha-icon>
          </button>
        `:m}
        ${o?p`
          <button
            class="domain-entity-action domain-cover-action ${"closing"===i?"active":""}"
            type="button"
            title=${this._t("action.close")}
            aria-label=${r(this._t("action.close"))}
            ?disabled=${e}
            aria-disabled=${this._deviceCommands.canSend(t,"close_cover")?m:"true"}
            @click=${()=>{this._sendDeviceCommand(t.entity_id,"close_cover")}}
          >
            <ha-icon icon="mdi:arrow-down"></ha-icon>
          </button>
        `:m}
      </div>
    `}async _runBulkDomainAction(t,i,e){const a=t.length;if(!a)return;await V(this,{hass:this.hass,title:this._t("action.confirm_bulk",{action:e,entities:this._tp("common.entity",a)}),confirmLabel:e,destructive:J(i),container:this.renderRoot.querySelector("ha-dialog")||void 0})&&await this._executeBulkAction(t,i)}_eligibleActionIds(t,i){return t.filter(t=>{const e=this.hass.states[t];return tt(i)?this._deviceCommands.canSend(e,i):r(e)})}async _executeBulkAction(t,i){if(!(t=N(this._params?.config?.settings,this._eligibleActionIds(t,i),this._childLocked(),this.hass?.states)).length)return;const e=this._params?.domain||"",a="turn_on"===i?"on":"turn_off"===i?"off":void 0;a&&this._setOptimisticEntityStates(t,a);try{if(it.has(e))return void await this.hass.callService(e,i,{entity_id:t});tt(i)&&await this._deviceCommands.send(this.hass,i,t)&&this._showToast(this._t("action.command_sent"))}catch(o){a&&this._clearOptimisticEntityStates(t),console.warn(`Failed to run ${i} for ${e}:`,o),this._showToast(this._t("entity.group_failed"))}}_childLocked(){return dt(c(window.location.pathname))}_guardClasses(t){const i=M(this._params?.config?.settings,t,this._childLocked(),this.hass?.states);return"none"===i?[]:[`guard-${i}`,...O.isArmed(t)?["guard-armed"]:[]]}_mayControl(t,i){const e=M(this._params?.config?.settings,t,this._childLocked(),this.hass?.states);return"none"===e||("locked"===e?(this._showToast(this._t("child_lock.blocked")),!1):O.request(t,i))}_tileTapOptions(t,i){const e=()=>this._showMoreInfo(t);return i?{tap:()=>{this._tapToggleEntity(t)},hold:e}:{tap:e}}async _tapToggleEntity(t){const i=this.hass?.states[t];if(!i)return;const e=this._getEffectiveEntityState(i);this._isUnavailable(e)?this._showMoreInfo(t):this._mayControl(t,"toggle")&&await this._toggleEntity(e,t.split(".")[0]||"")}async _handleEntityToggle(t,i,e){t.stopPropagation(),this._mayControl(i?.entity_id,"toggle")&&await this._toggleEntity(i,e)}async _toggleEntity(t,i){const e=t?.entity_id;if(e){try{if(["light","switch","fan","input_boolean"].includes(i)){const a=!this._isEntityActiveForUi(t,i);return this._setOptimisticEntityStates([e],a?"on":"off"),void await this.hass.callService(i,a?"turn_on":"turn_off",{entity_id:e})}}catch(t){return this._clearOptimisticEntityStates([e]),console.warn(`Failed to toggle entity ${e}:`,t),void this._showToast(this._t("entity.update_failed"))}this._showMoreInfo(e)}}async _sendDeviceCommand(t,i){if("stop_cover"===i||this._mayControl(t,i))try{await this._deviceCommands.send(this.hass,i,[t])&&this._showToast(this._t("action.command_sent"))}catch(e){console.warn(`Failed to run ${i} for ${t}:`,e),this._showToast(this._t(t.startsWith("lock.")?"entity.lock_failed":"entity.cover_failed"))}}_entityDisplayName(t){const i=String(t?.entity_id||"");return t?.attributes?.friendly_name||G(this.hass)[i]?.name||i}_showToast(t){o(this,"hass-notification",{message:t})}_showMoreInfo(t){if("locked"===M(this._params?.config?.settings,t,this._childLocked(),this.hass?.states))return void this._showToast(this._t("child_lock.blocked"));const i=document.querySelector("home-assistant");o(i||window,"hass-more-info",{entityId:t})}_entityActionKind(t){return["light","switch","fan","input_boolean"].includes(t)?"toggle":"cover"===t?"cover":"lock"===t?"lock":"more"}_entityStatusText(t,i){if(!t)return"";const e=this._getEffectiveEntityState(t),a=q(this.hass,e);if("light"===i&&"on"===e.state&&"number"==typeof e.attributes?.brightness)return this._t("entity.brightness",{value:Math.round(e.attributes.brightness/255*100)});if("cover"===i&&"number"==typeof e.attributes?.current_position)return`${a} · ${F(e.attributes.current_position,"%")}`;if("climate"===i){const t=e.attributes?.current_temperature,i=e.attributes?.temperature,a=this.hass?.config?.unit_system?.temperature||"°C";if(void 0!==t&&void 0!==i)return`${F(t,a)} · ${this._t("entity.climate_set",{value:F(i,a)})}`;if(void 0!==t)return F(t,a)}return"media_player"===i&&e.attributes?.media_title?`${a} · ${e.attributes.media_title}`:a}_getEffectiveEntityState(t){const i=t?.entity_id;if(!i)return t;const e=this._optimisticEntityStates[i];if(!e||e.expiresAt<=Date.now())return t;const a=String(t?.state||"").toLowerCase();return"unavailable"===a||"unknown"===a||a===e.state.toLowerCase()?t:{...t,state:e.state}}_setOptimisticEntityStates(t,i){const e=[...new Set(t.filter(Boolean))];if(!e.length)return;const a=Date.now()+5e3,o={...this._optimisticEntityStates};e.forEach(t=>{o[t]={state:i,expiresAt:a}}),this._optimisticEntityStates=o,this._scheduleOptimisticCleanup()}_clearOptimisticEntityStates(t){const i=[...new Set(t.filter(Boolean))];if(!i.length)return;const e={...this._optimisticEntityStates};let a=!1;i.forEach(t=>{e[t]&&(delete e[t],a=!0)}),a&&(this._optimisticEntityStates=e)}_reconcileOptimisticEntityStates(){const t=Object.entries(this._optimisticEntityStates);if(!t.length)return;const i=Date.now(),e={...this._optimisticEntityStates};let a=!1;t.forEach(([t,o])=>{const n=this.hass?.states?.[t]?.state;(!n||o.expiresAt<=i||String(n).toLowerCase()===o.state.toLowerCase())&&(delete e[t],a=!0)}),a&&(this._optimisticEntityStates=e)}_scheduleOptimisticCleanup(){if(void 0!==this._optimisticCleanupTimer)return;const t=Object.values(this._optimisticEntityStates).map(t=>t.expiresAt);if(!t.length)return;const i=Math.min(...t);if(!Number.isFinite(i))return;const e=Math.max(80,i-Date.now()+50);this._optimisticCleanupTimer=window.setTimeout(()=>{this._optimisticCleanupTimer=void 0,this._reconcileOptimisticEntityStates(),Object.keys(this._optimisticEntityStates).length&&this._scheduleOptimisticCleanup()},e)}_isUnavailable(t){return["unavailable","unknown"].includes(String(t?.state||"").toLowerCase())}_isEntityActiveForUi(t,i){if(!t||this._isUnavailable(t))return!1;const e=String(t.state).toLowerCase();if("cover"===i)return["open","opening"].includes(e);if("lock"===i)return"unlocked"===e;if("climate"===i){const i=t.attributes?.hvac_action;return i&&"idle"!==i&&"off"!==i}return"media_player"===i?["playing","buffering"].includes(e):"vacuum"===i?["cleaning","returning"].includes(e):"alarm_control_panel"===i?e.startsWith("armed")||["arming","pending","triggered"].includes(e):"camera"!==i&&!["off","closed","locked","not_home","idle"].includes(e)}_entityColor(t,i){return b(t,i)}_entityAreaName(t){const i=this._params?.config,e=t.area_id||E(this.hass,i,t.entity_id);return e?$(i).get(e)?.name:void 0}_getLocalizedDomainTitle(t){return _(this.hass,t)}};bt.styles=[ut,ot,nt,l`.area-section{margin-bottom:18px;background:color-mix(in srgb,var(--card-background-color) 98%,#ffffff);border-radius:16px;overflow:hidden;box-shadow:0 14px 34px rgba(15,23,42,0.06),inset 0 0 0 1px rgba(15,23,42,0.04)}.area-header{display:flex;align-items:center;gap:12px;padding:14px 16px 0;background:transparent;border-bottom:0}.area-header:has(.area-icon){gap:12px}.area-header:not(:has(.area-icon)){gap:0}.area-icon{width:34px;height:34px;border-radius:999px;background:color-mix(in srgb,var(--primary-color) 12%,transparent);color:var(--primary-color);display:flex;align-items:center;justify-content:center}.area-icon ha-icon{--mdc-icon-size:19px}.area-name{font-size:18px;font-weight:850;flex:1}.entity-count{color:var(--secondary-text-color);font-size:13px;font-weight:750}.entities-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(164px,1fr));gap:12px;padding:16px}.domain-todo-list-card{grid-column:1 / -1;min-width:0}.domain-todo-list-card dwains-dashboard-next-card-host{display:block;width:100%}.domain-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 16px}.domain-action-button{min-height:40px;padding:0 14px;border:0;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:8px;color:var(--primary-text-color);background:var(--card-background-color);font:inherit;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 10px 22px rgba(15,23,42,0.07),inset 0 0 0 1px rgba(15,23,42,0.05);transition:transform 0.18s ease,box-shadow 0.18s ease}.domain-action-button:hover{transform:translateY(-1px);box-shadow:0 14px 26px rgba(15,23,42,0.1),inset 0 0 0 1px rgba(15,23,42,0.07)}.domain-action-button:active{transform:scale(0.97)}.domain-action-button ha-icon{--mdc-icon-size:18px;color:var(--domain-color,var(--primary-color))}.dialog-view-all{min-height:40px;padding:0 14px;border:0;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:8px;color:var(--primary-color);background:color-mix(in srgb,var(--primary-color) 12%,transparent);font:inherit;font-size:13px;font-weight:850;cursor:pointer;transition:transform 0.18s ease,background 0.18s ease}.dialog-view-all:hover{background:color-mix(in srgb,var(--primary-color) 18%,transparent);transform:translateY(-1px)}.dialog-view-all:active{transform:scale(0.97)}.dialog-view-all ha-icon{--mdc-icon-size:18px}.domain-entity-card{--entity-color:var(--primary-color);position:relative;box-sizing:border-box;min-width:0;min-height:132px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;border:0;border-radius:12px;background:color-mix(in srgb,var(--card-background-color) 98%,#ffffff);color:var(--primary-text-color);font:inherit;text-align:left;cursor:pointer;box-shadow:0 12px 26px rgba(15,23,42,0.06),inset 0 0 0 1px rgba(15,23,42,0.035);transition:transform 0.18s ease,box-shadow 0.18s ease}.domain-entity-card.tap-toggles{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.domain-entity-card:active{transform:scale(0.985)}.domain-entity-card.is-active{box-shadow:0 14px 30px rgba(15,23,42,0.08),inset 0 0 0 1px color-mix(in srgb,var(--entity-color) 18%,transparent)}.domain-entity-card.is-unavailable{opacity:0.62}.domain-entity-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.domain-entity-icon{width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border-radius:11px;color:var(--entity-color);background:color-mix(in srgb,var(--entity-color) 13%,transparent)}.domain-entity-icon ha-icon{--mdc-icon-size:20px}.domain-entity-action{padding:0;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border:0;cursor:pointer;transition:background-color 0.18s ease,color 0.18s ease,transform 0.18s ease,opacity 0.18s ease}.domain-entity-action:active{transform:scale(0.94)}button.domain-entity-action,.domain-cover-actions{position:relative;z-index:3}.domain-entity-action:disabled,.domain-entity-action[aria-disabled="true"],.domain-action-button[aria-disabled="true"]{opacity:0.36;cursor:not-allowed}.domain-entity-toggle{width:38px;height:22px;justify-content:flex-start;border-radius:999px;background:color-mix(in srgb,var(--secondary-background-color) 80%,#ffffff);box-shadow:inset 0 0 0 1px rgba(15,23,42,0.07),0 4px 10px rgba(15,23,42,0.08)}.domain-entity-toggle::before{content:"";width:18px;height:18px;margin-left:2px;border-radius:999px;background:#ffffff;box-shadow:0 2px 7px rgba(15,23,42,0.2);transition:transform 0.18s ease}.domain-entity-card.is-active .domain-entity-toggle{background:var(--entity-color)}.domain-entity-card.is-active .domain-entity-toggle::before{transform:translateX(16px)}.domain-entity-more,.domain-lock-action{width:30px;height:30px;border-radius:999px;color:color-mix(in srgb,var(--primary-text-color) 52%,transparent);background:color-mix(in srgb,var(--secondary-background-color) 70%,#ffffff);box-shadow:inset 0 0 0 1px rgba(15,23,42,0.05)}.domain-lock-action.is-unlocked{color:#ffffff;background:var(--entity-color);box-shadow:0 8px 16px color-mix(in srgb,var(--entity-color) 24%,transparent)}.domain-entity-more ha-icon,.domain-lock-action ha-icon{--mdc-icon-size:17px}.domain-cover-actions{min-height:32px;padding:3px;display:inline-flex;align-items:center;gap:3px;flex:0 0 auto;border-radius:999px;background:color-mix(in srgb,var(--secondary-background-color) 74%,#ffffff);box-shadow:inset 0 0 0 1px rgba(15,23,42,0.055),0 6px 14px rgba(15,23,42,0.08)}.domain-cover-action{width:26px;height:26px;border-radius:999px;color:color-mix(in srgb,var(--primary-text-color) 58%,transparent);background:transparent}.domain-cover-action.active{color:#ffffff;background:var(--entity-color);box-shadow:0 6px 12px color-mix(in srgb,var(--entity-color) 22%,transparent)}.domain-cover-action ha-icon{--mdc-icon-size:16px}.domain-entity-copy{min-width:0}.domain-entity-meta{margin-bottom:3px;color:color-mix(in srgb,var(--secondary-text-color) 78%,transparent);font-size:11px;font-weight:800;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.domain-entity-name{color:var(--primary-text-color);font-size:15px;font-weight:850;line-height:1.05;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.domain-entity-status{margin-top:5px;color:color-mix(in srgb,var(--secondary-text-color) 84%,transparent);font-size:12px;font-weight:760;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.loading{display:flex;align-items:center;justify-content:center;height:200px;font-size:16px;opacity:0.6}.empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 24px;text-align:center}.empty-state ha-icon{--mdc-icon-size:64px;opacity:0.3;margin-bottom:16px}.empty-state-text{font-size:16px;opacity:0.6}.custom-description{display:flex;align-items:flex-start;gap:12px;background:var(--warning-color);color:white;padding:16px;border-radius:8px;margin-bottom:24px}.custom-description ha-icon{--mdc-icon-size:20px;margin-top:2px;flex-shrink:0}.custom-description p{margin:0;line-height:1.5;font-size:14px}@media (max-width:600px){.area-section{margin-bottom:16px;border-radius:14px}.entities-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:12px}.domain-entity-card{min-height:126px}}`,ft,gt],t([i({attribute:!1})],bt.prototype,"hass",void 0),t([a()],bt.prototype,"_params",void 0),t([a()],bt.prototype,"_groupedEntities",void 0),t([a()],bt.prototype,"_loading",void 0),t([a()],bt.prototype,"_optimisticEntityStates",void 0),bt=t([e("dwains-dashboard-next-domain-entities-dialog")],bt);export{bt as DwainsDomainEntitiesDialog};
