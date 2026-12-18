import{_ as e,r as t,t as i}from"./state-Ch1yw9_s.js";import{i as a,b as n,A as r,a as o}from"./lit-element-D6iXJla1.js";import{D as s,A as c,j as d,i as l,k as h,e as p,m,l as v,n as g,o as u,d as _,q as b,a as x,b as f,h as y,g as w}from"./card-guard-DdNpaQbz.js";import{a as k,g as $,c as D}from"./domain-names-CdkNesSi.js";import{a as C,c as E,T as S,b as N}from"./localize-Cb8Hkx7x.js";import{m as M,n as z,E as T,W as j,q as A,X as L,Y as O,R as U,v as I,Z as F,l as P,_ as R,$ as q,d as B,B as V,b as H,z as G,a0 as W,y as K,k as Y,N as X,O as Z,u as J,h as Q,a1 as ee,a2 as te,a3 as ie}from"./master-action-confirmations-DyNWm54T.js";import{A as ae,G as ne,f as re,t as oe}from"./dwains-holiday-DsGBIjUV.js";import{c as se,g as ce,i as de}from"./security-MXVRrj2B.js";import{b as le,i as he,u as pe}from"./child-lock-BuNfyZJ1.js";import{f as me,r as ve,s as ge}from"./confirm-dialog-C4ZS82mD.js";import{e as ue,a as _e,s as be}from"./dwains-bottom-nav-C8z-uKOX.js";import{a as xe}from"./energy-prefs-DY5I1NyA.js";import{s as fe}from"./dd-house-power-panel-D8RDRwhy.js";import{r as ye}from"./room-action-styles-B8WKMjFv.js";import"./directive-BcM-F-Rh.js";const we="__new_devices__",ke="__maintenance__",$e="__maintenance_no_area__",De="energy",Ce="__overview__",Ee="person",Se="__people__",Ne=new Set(["tile","thermostat","picture-entity","sensor"]);let Me=class extends a{constructor(){super(...arguments),this._deviceCommands=new s(()=>this.requestUpdate()),this._areaResolver=new c,this._filter="all",this._search="",this._selectedDomain=null,this._isMobile=!1,this._mobileNavOpen=!1,this._pendingDomainSelection=null,this._resizeHandler=()=>this._checkMobile(),this._locationHandler=()=>this._handleLocationChanged(),this._handleTranslationsLoaded=()=>{this.requestUpdate()},this._t=(e,t)=>C(this._hass,e,t),this._tp=(e,t,i)=>E(this._hass,e,t,i),this._handleOpenOverview=()=>{this._selectDomain(Ce)},this._handleSelectDeviceDomain=e=>{const t=e.detail?.domain;t&&(this._pendingDomainSelection=t,this._applyPendingDomainSelection(),this.requestUpdate())},this._handleDevicesNavToggle=e=>{if(!this._isMobile)return;const t=e.detail;this._mobileNavOpen?t?.open||this._closeMobileNav():(this._mobileNavOpener=t?.opener,this._mobileNavOpen=!0,this.updateComplete.then(()=>{if(!this._mobileNavOpen)return;const e=this.renderRoot.querySelector(".sidebar");(e?.querySelector('[aria-current="page"]')??e)?.focus()}))},this._handleMobileNavKeydown=e=>{"Escape"===e.key&&this._mobileNavOpen&&(e.preventDefault(),e.stopPropagation(),this._closeMobileNav())},this._handleGuardChanged=()=>{this.requestUpdate()}}set hass(e){const t=this._hass;if(this._hass=e,this._applyViewer()||!t||M(t,e))this._data=this._maintenance=void 0,this.requestUpdate();else if(t.states!==e.states){let i=!1;z(t.states,e.states,(e,t,a)=>{if(!t||!a||t.attributes.area_id!==a.attributes.area_id||t.attributes.device_class!==a.attributes.device_class||ae(t)!==ae(a))return this._data=this._maintenance=void 0,!0;t.state!==a.state&&"battery"===a.attributes.device_class&&(this._maintenance=void 0,i=!0);const n=e.split(".")[0];return(d(n)&&t.state!==a.state||t.attributes.hvac_action!==a.attributes.hvac_action||t.attributes.supported_features!==a.attributes.supported_features||t.attributes.friendly_name!==a.attributes.friendly_name)&&(i=!0),!1}),this._data&&!i||this.requestUpdate()}this._syncThemeAttribute(),ue(e,this.config?.settings),this._syncBottomNavDeviceContext();const i=this.renderRoot?.querySelectorAll("dwains-dashboard-next-card-host, dwains-dashboard-next-house-power-panel, dwains-dashboard-next-house-power-total");i&&i.forEach(t=>t.hass=e)}get hass(){return this._hass}_applyViewer(){if(!this.config||!this._hass)return!1;const e=se(this.config,this._hass.user?.id);return e!==this.config&&(this.config=e,!0)}setConfig(e){if(!e)throw new Error(C(this._hass,"devices.invalid_configuration"));this.config={areas:e.areas,devices:e.devices,entities:e.entities,floors:e.floors,areas_display:e.areas_display,areas_options:e.areas_options,settings:e.settings,blueprint_replacements:e.blueprint_replacements,device_admission:e.device_admission},this._applyViewer(),this._data=this._maintenance=void 0,this.requestUpdate(),this._hass&&ue(this._hass,this.config.settings);const t=this._getUrlDomain();if(t&&(this._pendingDomainSelection=t),!this._selectedDomain){const e=this._buildData(),i=this._showEnergyMenu();t===we?this._selectedDomain=we:t===ke?this._selectedDomain=ke:t===De&&i?this._selectedDomain=De:t&&e.has(t)?this._selectedDomain=t:this._selectedDomain=Ce,this._syncBottomNavDeviceContext()}}getCardSize(){return 12}connectedCallback(){super.connectedCallback(),window.addEventListener(T,this._handleGuardChanged),window.addEventListener(le,this._handleGuardChanged),this._syncThemeAttribute(!0),this._checkMobile(),window.addEventListener(S,this._handleTranslationsLoaded),window.addEventListener("resize",this._resizeHandler),window.addEventListener("dwains-dashboard-next-toggle-devices-nav",this._handleDevicesNavToggle),window.addEventListener("dwains-dashboard-next-select-device-domain",this._handleSelectDeviceDomain),window.addEventListener("dwains-dashboard-next-open-devices-overview",this._handleOpenOverview),window.addEventListener("location-changed",this._locationHandler),window.addEventListener("popstate",this._locationHandler),this._energyConfigUnsub=xe(()=>this.requestUpdate()),this._handleLocationChanged(),this._syncBottomNavDeviceContext()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(T,this._handleGuardChanged),window.removeEventListener(le,this._handleGuardChanged),window.removeEventListener(S,this._handleTranslationsLoaded),window.removeEventListener("resize",this._resizeHandler),window.removeEventListener("dwains-dashboard-next-toggle-devices-nav",this._handleDevicesNavToggle),window.removeEventListener("dwains-dashboard-next-select-device-domain",this._handleSelectDeviceDomain),window.removeEventListener("dwains-dashboard-next-open-devices-overview",this._handleOpenOverview),window.removeEventListener("location-changed",this._locationHandler),window.removeEventListener("popstate",this._locationHandler),void 0!==this._deviceTrackingTimer&&(window.clearTimeout(this._deviceTrackingTimer),this._deviceTrackingTimer=void 0),this._energyConfigUnsub?.(),this._energyConfigUnsub=void 0}_checkMobile(){const e=this._isMobile;this._isMobile=window.innerWidth<=768,e!==this._isMobile&&(this._mobileNavOpen=!1)}_getUrlDomain(){try{return new URL(window.location.href).searchParams.get("dd_device")}catch{return null}}_updateUrlDomain(e){try{const t=new URL(window.location.href);e?t.searchParams.set("dd_device",e):t.searchParams.delete("dd_device"),window.history.replaceState(window.history.state,"",t.toString())}catch{}}_handleLocationChanged(){const e=this._getUrlDomain();e&&(e!==this._selectedDomain&&(this._setFilter("all"),this._search=""),this._pendingDomainSelection=e,this._applyPendingDomainSelection(),this.requestUpdate())}_getAreaEntities(e){return this._areaResolver.areaEntities(e,this._hass,this.config)}_getFilteredAreaEntities(e){let t=this._getAreaEntities(e);if(t=t.filter(e=>j(ce(this._hass)[e.entity_id])),this.config?.areas_options){const i=this.config.areas_options[e];if(i?.groups_options){const e=new Set;for(const t of Object.values(i.groups_options))t.hidden&&t.hidden.forEach(t=>e.add(t));t=t.filter(t=>!e.has(t.entity_id))}}!1!==this.config?.settings?.hide_unavailable_entities_on_devices&&"unavailable"!==this._filter&&(t=t.filter(e=>{const t=this._hass.states[e.entity_id];return t&&!ae(t)})),t=A(this._hass,this.config,t);const i=L(this.config);i.size&&(t=t.filter(e=>!i.has(e.entity_id)));const a=O(this.config);return a.size&&(t=t.filter(e=>!a.has(e.entity_id))),t}_getVisibleSortedAreas(){return this.config?.areas?U(this.config.areas,I(this.config),N(this._hass)):[]}_buildData(){const e=new Map;if(!this._hass)return e;const t=this._getVisibleSortedAreas();for(const i of t){const t=this._getFilteredAreaEntities(i.area_id);for(const a of t){const t=this._typeKeyFor(a.entity_id);if(!t)continue;let n=e.get(t);n||(n=new Map,e.set(t,n));let r=n.get(i.area_id);r||(r={area:i,entities:[]},n.set(i.area_id,r)),r.entities.push(a)}}return this._addPersonData(e),this._hiddenDeviceTypes().forEach(t=>e.delete(t)),e}_buildMaintenanceData(){const e=new Map;if(!this._hass||!this.config)return e;const t=F(this.config);return Object.values(this._hass.states).forEach(i=>{const a=i?.entity_id;if(!a)return;if(P(this._hass,this.config,a))return;const n=ce(this._hass)[a];if(n?.hidden_by||!0===n?.hidden||n?.disabled_by)return;const r=this._deviceIdForEntity(a,n);if(r&&t.has(r))return;const o=this._maintenanceKind(i);if(!o)return;const s=this._maintenanceAreaForEntity(a,i,n);if(!s)return;let c=e.get(s.area_id);c||(c={area:s,items:[]},e.set(s.area_id,c)),c.items.push({entityId:a,deviceId:r,areaId:s.area_id,name:i.attributes?.friendly_name||n?.name||a,stateLabel:this._formatMaintenanceState(i,o),icon:this._maintenanceIcon(a,i,o),kind:o})}),e.forEach(e=>{e.items.sort((e,t)=>e.kind!==t.kind?"unavailable"===e.kind?-1:1:e.name.localeCompare(t.name))}),e}_maintenanceSummary(e){let t=0;const i=new Set;let a=0;e.forEach(e=>{e.items.forEach(e=>{"battery"!==e.kind?e.deviceId?i.add(e.deviceId):a+=1:t+=1})});const n=i.size+a;return{lowBatteryCount:t,unavailableDeviceCount:n,totalCount:t+n}}_maintenanceSubtitle(e){const t=this._maintenanceSummary(e),i=[];return t.lowBatteryCount&&i.push(this._tp("devices.low_battery",t.lowBatteryCount)),t.unavailableDeviceCount&&i.push(this._tp("devices.unavailable_device",t.unavailableDeviceCount)),i.length?i.join(", "):this._t("devices.all_good")}_showEnergyMenu(e=this._energySummary()){return e.sensorCount>0}_showNewDevicesMenu(e=this._newDevices()){return!!R(this.config)&&(e.length>0||!0===this.config?.settings?.show_recent_devices_panel)}_energySummary(){return fe(this._hass,this.config)}_maintenanceKind(e){return"unavailable"===e.state?"unavailable":l(e)?"battery":void 0}_deviceIdForEntity(e,t){return t?.device_id||this.config?.entities?.find(t=>t.entity_id===e)?.device_id}_maintenanceAreaForEntity(e,t,i){const a=this.config?.entities?.find(t=>t.entity_id===e),n=this._deviceIdForEntity(e,i),r=n?this.config?.devices?.find(e=>e.device_id===n):void 0,o=n?this._hass?.devices?.[n]:void 0,s=i?.area_id||a?.area_id||t.attributes?.area_id||r?.area_id||o?.area_id;if(!s||q(this.config).has(s))return;const c=s?this.config?.areas?.find(e=>e.area_id===s):void 0;return c||void 0}_maintenanceIcon(e,t,i){if("battery"===i)return"mdi:battery-alert";const a=e.split(".")[0]||"";return t.attributes?.icon||B(a)||"mdi:help-box"}_formatMaintenanceState(e,t){if("unavailable"===t)return"unknown"===e.state?this._t("common.unknown"):this._t("common.unavailable");const i=e.attributes?.unit_of_measurement||"%";return _e(e.state,i)}_addPersonData(e){const t=this._getVisiblePersonEntities();if(!t.length)return;let i=e.get(Ee);i||(i=new Map,e.set(Ee,i));const a=new Set;i.forEach(e=>e.entities.forEach(e=>a.add(e.entity_id)));const n=i.get(Se)??{area:{area_id:Se,name:k(this._hass,Ee),icon:"mdi:account-group"},entities:[]};n.entities=[...n.entities,...t.filter(e=>!a.has(e.entity_id))],n.entities.length&&i.set(Se,n)}_getVisiblePersonEntities(){if(!this._hass||!this.config)return[];const e=V(this.config);return Object.values(this._hass.states).filter(t=>!!t.entity_id?.startsWith(`${Ee}.`)&&(!e.has(t.entity_id)&&j(ce(this._hass)[t.entity_id]))).sort((e,t)=>{const i=e.attributes?.friendly_name||e.entity_id,a=t.attributes?.friendly_name||t.entity_id;return String(i).localeCompare(String(a))}).map(e=>({entity_id:e.entity_id,area_id:Se,hidden:!1}))}_typeKeyFor(e){const t=e.split(".")[0];if(t){if("binary_sensor"===t){const t=this._hass?.states?.[e]?.attributes?.device_class;return t?`binary_sensor.${t}`:"binary_sensor"}return t}}_hiddenDeviceTypes(){return new Set((this.config?.settings?.hidden_device_types||[]).filter(e=>"string"==typeof e&&e.length>0))}_typeName(e){return e===ke?this._t("devices.maintenance"):e===De?this._t("devices.energy"):e===Ce?this._t("navigation.overview"):e.startsWith("binary_sensor.")?$(this._hass,e.slice(14)):k(this._hass,e)}_typeIcon(e){return e===ke?"mdi:wrench":e===De?"mdi:flash":e===Ce?"mdi:view-grid-outline":e===Ee?"mdi:account-group":e.startsWith("binary_sensor.")?H("binary_sensor",e.slice(14)):B(e)}_typeColor(e){return e===ke?"var(--warning-color, #ff9800)":e===De?"#d88e20":e===Ce?"var(--primary-color)":e.startsWith("binary_sensor.")?G("binary_sensor",e.slice(14)):G(e)}_syncBottomNavDeviceContext(){const e=this._selectedDomain;window.dispatchEvent(new CustomEvent("dwains-dashboard-next-device-context-changed",{detail:{domain:e,open:this._mobileNavOpen,icon:e===we?"mdi:new-box":e===ke?"mdi:wrench":e===De?"mdi:flash":e!==Ce&&e&&e?this._typeIcon(e):"mdi:format-list-bulleted-type",label:e===we?this._t("devices.new"):e===ke?this._t("devices.maintenance"):e===De?this._t("devices.energy"):e!==Ce&&e&&e?this._typeName(e):this._t("devices.title"),overview:e===Ce||!e}}))}updated(e){e.has("_hass")&&this._syncThemeAttribute(),(e.has("_selectedDomain")||e.has("_mobileNavOpen"))&&this._syncBottomNavDeviceContext(),this._scheduleDeviceTracking()}_syncThemeAttribute(e=!1){be(this,this._hass,e)}_sortedDomains(e){return[...e.keys()].sort((e,t)=>this._typeName(e).localeCompare(this._typeName(t)))}_domainCount(e){let t=0;return e.forEach(e=>t+=e.entities.length),t}_applyPendingDomainSelection(e,t,i,a){if(!this._hass||!this.config)return!1;const n=this._pendingDomainSelection||this._getUrlDomain();if(!n)return!1;const r=e??this._buildData(),o=t??this._showNewDevicesMenu(),s=i??!0,c=a??this._showEnergyMenu();if(n===Ce);else if(n===we){if(!o)return!1}else if(n===ke){if(!s)return!1}else if(n===De){if(!c)return!1}else if(!r.has(n))return!1;return this._pendingDomainSelection=null,this._selectedDomain!==n&&(this._selectedDomain=n,this._syncBottomNavDeviceContext()),!0}_entityCardConfig(e,t){if(e.startsWith("todo."))return{type:"todo-list",entity:e};const i={hass:this._hass,config:this.config,entity:e,surface:"devices_cards"},a=me(i);if(a&&!1!==a.enabled)return ve(i);const n=W(ve(i),this.config?.settings);if(!t||!Ne.has(n.type)||void 0!==n.name)return n;const r=this._hass.states?.[e]?.attributes?.friendly_name;if("string"!=typeof r||!r)return n;const o=K(r,t,this.config?.settings,ce(this._hass)[e]?.name);return o===r?n:{...n,name:o}}_setFilter(e){"unavailable"===e!=("unavailable"===this._filter)&&(this._data=void 0),this._filter=e}_selectDomain(e){this._search="",this._setFilter("all");const t=this._selectedDomain!==e;this._pendingDomainSelection=null,this._selectedDomain=e,this._updateUrlDomain(e===Ce?null:e),this._syncBottomNavDeviceContext(),this._closeMobileNav(!0),t&&this._scrollToTop()}_scrollToTop(){const e=this.shadowRoot?.querySelector(".content-area");e&&(e.scrollTop=0),this._isMobile&&window.scrollY>0&&window.scrollTo(0,0)}_closeMobileNav(e=!1){if(!this._mobileNavOpen)return;this._mobileNavOpen=!1;const t=this._mobileNavOpener;this._mobileNavOpener=void 0,this.updateComplete.then(()=>{if(this._mobileNavOpen||!this.isConnected)return;if(!e&&t?.isConnected)return void t.focus();const i=this.renderRoot.querySelector(".content-area"),a=i?.querySelector("h1");a&&(a.tabIndex=-1),(a??i)?.focus({preventScroll:!0})})}render(){if(!this._hass||!this.config)return n`<div class="loading">${this._t("common.loading")}</div>`;const e=this._data??(this._data=this._buildData()),t=this._sortedDomains(e),i=this._newDevices(),a=this._showNewDevicesMenu(i),r=this._maintenance??(this._maintenance=this._buildMaintenanceData()),o=this._energySummary(),s=this._showEnergyMenu(o);this._applyPendingDomainSelection(e,a,!0,s);const c=this._deviceGroupCards(e,t,i,a,r,o,s);return c.length?(this._selectedDomain===Ce||(this._selectedDomain===we?a||(this._selectedDomain=Ce):this._selectedDomain===ke||(this._selectedDomain===De?s||(this._selectedDomain=Ce):this._selectedDomain&&e.has(this._selectedDomain)||(this._selectedDomain=Ce))),n`
      <div class="layout-container">
        ${this._renderMobileOverlay()}
        ${this._renderSidebar(c)}
        <div class="main-content" ?inert=${this._isMobile&&this._mobileNavOpen}>
          <div class="content-area" tabindex="-1">
            ${this._selectedDomain===we?this._renderNewDevicesView(i):this._selectedDomain===ke?this._renderMaintenanceView(r):this._selectedDomain===De?this._renderEnergyView():this._selectedDomain===Ce?this._renderDevicesOverview(c):this._renderDeviceView(e)}
          </div>
        </div>
      </div>
    `):n`
        <div class="layout-container">
          <div class="main-content">
            <div class="content-area">
              <div class="device-view">
                <div class="empty">${this._t("devices.empty")}</div>
              </div>
            </div>
          </div>
        </div>
      `}_renderMobileOverlay(){return this._isMobile?n`
      <div
        class="mobile-nav-overlay ${this._mobileNavOpen?"open":""}"
        @click=${()=>this._closeMobileNav()}
      ></div>
    `:r}_deviceGroupCards(e,t,i,a,n,r,o){const s=[];a&&s.push({key:we,icon:"mdi:new-box",title:this._t("devices.new"),subtitle:this._tp("devices.new",i.length),color:"var(--primary-color)",className:"new-devices",badge:String(i.length)});const c=this._maintenanceSummary(n);return s.push({key:ke,icon:"mdi:wrench",title:this._t("devices.maintenance"),subtitle:this._maintenanceSubtitle(n),color:this._typeColor(ke),className:"maintenance",badge:c.totalCount?String(c.totalCount):void 0,alertCount:c.totalCount||void 0}),o&&s.push({key:De,icon:"mdi:flash",title:this._t("devices.energy"),subtitle:r.formattedTotal,color:this._typeColor(De),className:"energy",badge:r.formattedTotal}),t.forEach(t=>{const i=e.get(t);if(!i)return;const a=this._domainCount(i);if(!a)return;const n=d(t);let r=0,o=0;n&&i.forEach(e=>e.entities.forEach(e=>{const i=this._hass.states[e.entity_id];ne(i)&&(o++,h(t,i)&&r++)}));const c=n?o?"unlocked"===n?this._tp("status.lock_unlocked",r):"active"===n?this._tp("common.active",r):this._t("open"===n?"area_header.open_count":"area_header.on_count",{active:r,total:o}):this._t("common.unavailable"):this._tp("common.entity",a);s.push({key:t,icon:this._typeIcon(t),title:this._typeName(t),subtitle:c,color:this._typeColor(t),badge:n?`${r}/${o}`:String(a)})}),s}_renderSidebar(e){const t={sidebar:!0,open:this._isMobile&&this._mobileNavOpen};return n`
      <nav
        class=${p(t)}
        tabindex="-1"
        aria-label=${this._t("devices.title")}
        ?inert=${this._isMobile&&!this._mobileNavOpen}
        @keydown=${this._handleMobileNavKeydown}
      >
        <div class="sidebar-title">${this._t("devices.title")}</div>
        <div class="area-list">
          <button
            class="area-button overview ${this._selectedDomain===Ce?"selected":""}"
            type="button"
            aria-current=${this._selectedDomain===Ce?"page":r}
            style=${`--domain-color: ${this._typeColor(Ce)};`}
            @click=${()=>this._selectDomain(Ce)}
          >
            <div class="area-icon">
              <ha-icon icon="mdi:view-grid-outline"></ha-icon>
            </div>
            <div class="area-info">
              <div class="area-name">${this._t("navigation.overview")}</div>
              <div class="device-menu-subtitle">${this._tp("devices.group",e.length)}</div>
            </div>
            <span class="domain-count">${e.length}</span>
            <ha-icon class="device-menu-chevron" icon="mdi:chevron-right"></ha-icon>
          </button>
          ${D(e,e=>e.key,e=>n`
              <button
                class="area-button ${e.className||""} ${this._selectedDomain===e.key?"selected":""}"
                type="button"
                aria-current=${this._selectedDomain===e.key?"page":r}
                style=${`--domain-color: ${e.color};`}
                @click=${()=>this._selectDomain(e.key)}
              >
                <div class="area-icon">
                  <ha-icon icon=${e.icon}></ha-icon>
                </div>
                <div class="area-info">
                  <div class="area-name">${e.title}</div>
                  <div class="device-menu-subtitle">${e.subtitle}</div>
                </div>
                ${e.badge?n`<span class="domain-count">${e.badge}</span>`:r}
                <ha-icon class="device-menu-chevron" icon="mdi:chevron-right"></ha-icon>
              </button>
            `)}
        </div>
      </nav>
    `}_renderDevicesOverview(e){return n`
      <div class="device-view devices-overview-view">
        ${this._renderDevicePageHeader({icon:"mdi:format-list-bulleted-type",title:this._t("devices.title"),subtitle:this._tp("devices.group",e.length),color:this._typeColor(Ce)})}

        <div class="devices-overview-grid">
          ${D(e,e=>e.key,e=>n`
              <button
                class="devices-overview-card"
                type="button"
                style=${`--domain-color: ${e.color};`}
                @click=${()=>this._selectDomain(e.key)}
              >
                <span class="overview-card-icon">
                  <ha-icon icon=${e.icon}></ha-icon>
                  ${e.alertCount?n`<span class="overview-card-count">${e.alertCount}</span>`:r}
                </span>
                <span class="overview-card-copy">
                  <strong>${e.title}</strong>
                  <small>${e.subtitle}</small>
                </span>
                <ha-icon class="overview-card-chevron" icon="mdi:chevron-right"></ha-icon>
              </button>
            `)}
        </div>
      </div>
    `}_renderDevicePageHeader(e){const t=["dd-page-header","device-page-header"];return e.className&&t.push(e.className),n`
      <header class=${t.join(" ")} style=${`--domain-color: ${e.color};`}>
        <div class="dd-page-header-top">
          ${e.back?n`
            <button
              class="dd-page-header-button dd-page-header-back"
              type="button"
              title=${this._t("navigation.back_devices")}
              aria-label=${this._t("navigation.back_devices")}
              @click=${()=>this._selectDomain(Ce)}
            >
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>
          `:r}
          <div class="dd-page-header-identity">
            <span class="dd-page-header-icon">
              <ha-icon icon=${e.icon}></ha-icon>
            </span>
            <div class="dd-page-header-copy">
              <h1 class="dd-page-header-title">${e.title}</h1>
              ${e.subtitle?n`
                <div class="dd-page-header-subtitle"><span>${e.subtitle}</span></div>
              `:r}
            </div>
          </div>
          ${e.actions?n`
            <div class="dd-page-header-actions ${e.wideActions?"is-content":""}">${e.actions}</div>
          `:r}
        </div>
      </header>
    `}_renderDeviceView(e){const t=this._selectedDomain;if(!t)return r;const i=e.get(t);if(!i)return r;const a=t===Ee?[...i.values()].map(e=>e.area):this._getVisibleSortedAreas().filter(e=>i.has(e.area_id));return n`
      <div class="device-view">
        ${this._renderDevicePageHeader({icon:this._typeIcon(t),title:this._typeName(t),subtitle:this._tp("common.entity",this._domainCount(i)),color:this._typeColor(t),back:!0})}

        ${this._renderFilters(t)}
        ${this._renderFilteredRooms(a,i,t)}
      </div>
    `}_renderFilters(e){const t=d(e)?["all","active","unavailable"]:["all","unavailable"];return n`<div class="device-tools">
      <input type="search" .value=${this._search} placeholder=${this._t("settings.search")}
        aria-label=${this._t("settings.search")} @input=${e=>this._search=e.target.value} />
      ${t.map(e=>n`<button type="button" aria-pressed=${this._filter===e?"true":"false"}
        @click=${()=>this._setFilter(e)}>${this._t("all"===e?"picker.all":"active"===e?"smart.only_active":"common.unavailable")}</button>`)}
    </div>`}_renderFilteredRooms(e,t,i){const a=this._search.trim().toLowerCase(),o=e.map(e=>{const n=t.get(e.area_id),r=n.entities.filter(t=>{const n=this._hass.states[t.entity_id];return m(this._filter,i,n)&&(!a||[e.name,t.entity_id,n?.attributes.friendly_name].join(" ").toLowerCase().includes(a))});return{area:e,shown:r,bucket:n}}).filter(e=>e.shown.length);return o.length?D(o,e=>e.area.area_id,({area:e,shown:t,bucket:o})=>n`
            <div class="domain-group">
              <div class="domain-header" style=${`--room-accent: ${this._typeColor(i)};`}>
                <div class="domain-header-title">
                  <ha-icon icon=${Y(e)}></ha-icon>
                  <span>${e.name}</span>
                </div>
                ${a||"all"!==this._filter?r:this._renderRoomAction(e,i,o.entities)}
              </div>
              <div class=${this._entitiesGridClass(i)}>
                ${D(t,e=>e.entity_id,t=>this._renderEntityCard(t,i===Ee?void 0:e.name))}
              </div>
            </div>
          `):n`<p role="status">${this._t("devices.empty")}</p>`}_renderRoomAction(e,t,i){if(!v(t))return r;const a=i.map(e=>e.entity_id).filter(e=>ne(this._hass.states[e])),o=g(t,a,this._hass.states);if(!o)return r;if("toggle"===o.mode){const i=this._t("turn_off"===o.action?"action.turn_off_all":"action.turn_on_all");return n`
        <button
          class="room-toggle ${o.checked?"is-on":""}"
          type="button"
          role="switch"
          aria-checked=${o.checked?"true":"false"}
          aria-label=${`${e.name}: ${this._t("area_header.on_count",{active:o.activeCount,total:o.totalCount})}`}
          title=${i}
          @click=${()=>{this._runRoomAction(e,t,a,o.action,i)}}
        >
          <span aria-hidden="true">${o.activeCount}/${o.totalCount}</span>
          <span class="room-toggle-track" aria-hidden="true"></span>
        </button>
      `}return n`
      <div class="room-segmented" role="group" aria-label=${e.name}>
        ${o.items.map(i=>{const o=this._t(i.labelKey),s=i.action,c=u(s)?a.filter(e=>this._deviceCommands.canSend(this._hass.states[e],s)):a;return n`
            <button
              class="room-segment ${i.current?"is-current":""}"
              type="button"
              title=${o}
              aria-label=${this._t("action.entity_action",{action:o,name:e.name})}
              aria-disabled=${c.length?r:"true"}
              @click=${()=>{this._runRoomAction(e,t,c,s,o)}}
            >
              <ha-icon icon=${i.icon} aria-hidden="true"></ha-icon>
            </button>
          `})}
      </div>
    `}async _runRoomAction(e,t,i,a,n){if(!i.length)return;const r=()=>{const e=g(t,i,this._hass.states);return e&&("toggle"!==e.mode||e.action===a)};if(!r())return void this.requestUpdate();const o=X(this.config?.settings,t)||Z(this.config?.settings,i,this._hass?.states);if(_(a,o)){if(!await ge(this,{hass:this._hass,title:n,message:this._t("action.confirm_master_action",{count:i.length,area:e.name}),confirmLabel:n,destructive:b(a)})||!r())return}try{const e=J(this.config?.settings,i,this._childLocked(),this._hass?.states).filter(e=>ne(this._hass.states[e]));if(u(a))return void(await this._deviceCommands.send(this._hass,a,e)&&re(this,"hass-notification",{message:this._t("action.command_sent")}));e.length&&await this._hass.callService(t,a,{entity_id:e})}catch(e){console.warn(`Failed to run ${a} for ${t}:`,e),re(this,"hass-notification",{message:this._t("entity.group_failed")})}}_renderEnergyView(){return n`
      <div class="device-view energy-view">
        ${this._renderDevicePageHeader({icon:"mdi:flash",title:this._t("devices.energy"),subtitle:this._t("devices.live_power_usage"),color:this._typeColor(De),back:!0,wideActions:!0,actions:n`
            <dwains-dashboard-next-house-power-total
              .hass=${this._hass}
              .config=${this.config}
            ></dwains-dashboard-next-house-power-total>
          `})}

        <dwains-dashboard-next-house-power-panel
          navigable-areas
          .hass=${this._hass}
          .config=${this.config}
          @dd-power-area-selected=${e=>this._navigateToArea(e.detail.areaId)}
        ></dwains-dashboard-next-house-power-panel>
      </div>
    `}_renderMaintenanceView(e){const t=this._orderedMaintenanceBuckets(e);return n`
      <div class="device-view maintenance-view">
        ${this._renderDevicePageHeader({icon:"mdi:wrench",title:this._t("devices.maintenance"),subtitle:this._maintenanceSubtitle(e),color:this._typeColor(ke),back:!0})}

        ${t.length?t.map(e=>n`
              <div class="maintenance-area-group">
                <button
                  class="maintenance-area-title"
                  type="button"
                  @click=${()=>this._navigateToArea(e.area.area_id)}
                  ?disabled=${e.area.area_id===$e}
                >
                  <span>${e.area.name}</span>
                  <span>${e.items.length}</span>
                  <ha-icon icon="mdi:chevron-right"></ha-icon>
                </button>
                <div class="maintenance-grid">
                  ${D(e.items,e=>e.entityId,e=>this._renderMaintenanceCard(e))}
                </div>
              </div>
            `):n`
              <div class="maintenance-empty">
                <ha-icon icon="mdi:check-circle-outline"></ha-icon>
                <span>${this._t("devices.maintenance_empty")}</span>
              </div>
            `}
      </div>
    `}_orderedMaintenanceBuckets(e){const t=new Map(this._getVisibleSortedAreas().map((e,t)=>[e.area_id,t]));return[...e.values()].sort((e,i)=>{const a=t.get(e.area.area_id)??Number.MAX_SAFE_INTEGER,n=t.get(i.area.area_id)??Number.MAX_SAFE_INTEGER;return a!==n?a-n:e.area.name.localeCompare(i.area.name)})}_renderMaintenanceCard(e){return n`
      <button
        class="maintenance-card ${e.kind}"
        type="button"
        @click=${()=>this._showMoreInfo(e.entityId)}
      >
        <div class="maintenance-card-icon">
          <ha-icon icon=${e.icon}></ha-icon>
          ${"unavailable"===e.kind?n`<span class="maintenance-alert-dot">!</span>`:r}
        </div>
        <div class="maintenance-card-copy">
          <div class="maintenance-card-title">${e.name}</div>
          <div class="maintenance-card-state">${e.stateLabel}</div>
        </div>
      </button>
    `}_showMoreInfo(e){"locked"!==Q(this.config?.settings,e,this._childLocked(),this._hass?.states)?re(this,"hass-more-info",{entityId:e}):re(this,"hass-notification",{message:this._t("child_lock.blocked")})}_navigateToArea(e){if(!e||e===$e)return;const t=window.location.pathname.split("/")[1]||"lovelace",i=new URL(window.location.href);i.pathname=`/${t}/home`,i.searchParams.set("dd_area",e),i.searchParams.delete("dd_device"),window.history.pushState(null,"",i.toString());const a=new Event("location-changed",{bubbles:!0,composed:!0});a.detail={replace:!1},window.dispatchEvent(a)}_renderEntityCard(e,t){return this._hass.states[e.entity_id]?n`
      <div class="${this._entityWrapperClass(e.entity_id)}">
        <dwains-dashboard-next-card-host
          ?inert=${x(this._hass,this.config?.settings,e.entity_id)}
          .hass=${this._hass}
          .config=${this._entityCardConfig(e.entity_id,t)}
        ></dwains-dashboard-next-card-host>
        ${f(this,this._hass,this.config?.settings,e.entity_id)}
      </div>
    `:r}_childLocked(){return he(oe(window.location.pathname))}_entitiesGridClass(e){return["entities-grid","cover"===e?"cover-entities-grid":"","light"===e?"light-entities-grid":"","sensor"===e?"sensor-entities-grid":"","binary_sensor.motion"===e?"motion-entities-grid":"","todo"===e?"todo-entities-grid":""].filter(Boolean).join(" ")}_entityWrapperClass(e){const t=e.split(".")[0]||"",i=this._hass.states?.[e]?.attributes?.device_class;return["entity-card-wrapper",`${t}-entity-card`,"binary_sensor"===t&&["motion","occupancy","presence"].includes(String(i))?"motion-entity-card":""].filter(Boolean).join(" ")}_renderNewDevicesView(e){return n`
      <div class="device-view">
        ${this._renderDevicePageHeader({icon:"mdi:new-box",title:this._t("devices.new"),subtitle:this._t("devices.new_description",{hours:ee}),color:this._typeColor(we),back:!0,actions:n`<span class="device-header-count">${e.length}</span>`})}
        <section class="recent-devices new-devices-view">
          <div class="recent-grid">
            ${e.length?e.map(e=>this._renderRecentDevice(e)):n`
                  <div class="recent-empty">
                    ${this._t("devices.new_empty",{hours:ee})}
                  </div>
                `}
          </div>
        </section>
      </div>
    `}_newDevices(e=999){return this._hass&&R(this.config)?te(this._hass,this.config,e):[]}_canTrackDevices(){return Boolean(this._hass&&this.config&&!de(this._hass))}_scheduleDeviceTracking(){void 0===this._deviceTrackingTimer&&this._canTrackDevices()&&(this._deviceTrackingTimer=window.setTimeout(()=>{this._deviceTrackingTimer=void 0,this._ensureDeviceTracking()},500))}_ensureDeviceTracking(){if(!this._canTrackDevices())return;const e=ie(this._hass,this.config);e&&(this.config={...this.config,device_admission:e},this.requestUpdate(),this._saveDeviceFirstSeen())}_renderRecentDevice(e){return n`
      <div class="recent-device ${e.hidden?"is-hidden":""}">
        <div class="recent-device-main">
          <div class="recent-device-icon">
            <ha-icon icon=${e.hidden?"mdi:eye-off-outline":"mdi:devices"}></ha-icon>
          </div>
          <div class="recent-device-copy">
            <div class="recent-device-name">${e.device.name}</div>
            <div class="recent-device-meta">
              <span>${e.areaName}</span>
              <span>${this._tp("common.entity",e.entityCount)}</span>
              <span>${this._formatAddedAge(e.createdAtMs)}</span>
            </div>
            <div class="recent-domains">
              ${e.domains.slice(0,4).map(e=>n`
                <span>${k(this._hass,e)}</span>
              `)}
            </div>
          </div>
        </div>
      </div>
    `}_getDashboardUrlPath(){const e=window.location.pathname.split("/")[1];if(e&&"lovelace"!==e)return e}_formatAddedAge(e){const t=Math.max(0,Date.now()-e),i=Math.floor(t/36e5);if(i<1)return this._t("devices.added_just_now");const a=new Intl.RelativeTimeFormat(N(this._hass),{numeric:"always"});return i<24?a.format(-i,"hour"):a.format(-Math.floor(i/24),"day")}async _saveDeviceFirstSeen(){const e=this._hass,t=this.config;if(t)try{await pe(e,this._getDashboardUrlPath(),i=>{const a=i||{},n=ie(e,{...t,device_admission:a.device_admission});return n?{...a,device_admission:n}:null})}catch(e){console.error("❌ Device visibility save failed:",e)}}};Me.styles=[y,o`:host{display:block;height:calc(100dvh - var(--header-height,56px));min-height:0;overflow:hidden;-webkit-tap-highlight-color:transparent}button,.area-button,.recent-device,.restore-button{user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.loading,.empty{display:flex;align-items:center;justify-content:center;padding:48px 16px;color:var(--secondary-text-color)}.layout-container{display:flex;height:100%;min-height:0;position:relative;overflow:hidden}.sidebar{width:250px;background:var(--card-background-color);border-right:1px solid var(--divider-color);display:flex;flex-direction:column;transition:transform 0.3s ease;z-index:1;overflow-y:auto}.sidebar-title{padding:16px 16px 4px;font-size:14px;font-weight:600;color:var(--secondary-text-color);text-transform:uppercase;letter-spacing:0.5px}.area-list{padding:8px}.area-button{--domain-color:var(--primary-color);display:flex;align-items:center;gap:12px;padding:16px;margin-bottom:8px;border-radius:16px;cursor:pointer;transition:all 0.3s ease;background:var(--secondary-background-color);border:none;width:100%;text-align:left;color:var(--primary-text-color);position:relative;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.05)}.area-button:hover{transform:translateY(-2px);box-shadow:0 4px 16px rgba(0,0,0,0.1)}.area-button.selected{background:var(--domain-color);color:var(--text-primary-color)}.area-button.new-devices{--domain-color:var(--primary-color);background:rgba(var(--rgb-primary-color,3,169,244),0.08);border:1px solid rgba(var(--rgb-primary-color,3,169,244),0.14)}.area-button.new-devices.selected{background:var(--domain-color);border-color:transparent;color:var(--text-primary-color)}.area-button.new-devices .area-icon{color:var(--primary-color);background:rgba(var(--rgb-primary-color,3,169,244),0.12)}.area-button.new-devices.selected .area-icon{background:rgba(255,255,255,0.2);color:var(--text-primary-color)}.area-icon{width:32px;height:32px;border-radius:50%;background:var(--secondary-background-color);color:var(--domain-color);display:flex;align-items:center;justify-content:center;flex-shrink:0}.area-button.selected .area-icon{background:rgba(255,255,255,0.2)}.area-info{flex:1;min-width:0}.area-name{font-weight:600;font-size:16px;margin-bottom:2px}.device-menu-subtitle{display:none;margin-top:3px;color:var(--secondary-text-color);font-size:12px;font-weight:500;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.device-menu-chevron{display:none;flex-shrink:0;color:var(--secondary-text-color);--mdc-icon-size:22px}.area-button.selected .device-menu-subtitle,.area-button.selected .device-menu-chevron{color:var(--text-primary-color);opacity:0.88}.domain-count{flex-shrink:0;min-width:24px;height:24px;padding:0 8px;border-radius:12px;background:color-mix(in srgb,var(--domain-color) 11%,var(--secondary-background-color));color:var(--domain-color);font-size:12px;font-weight:600;display:inline-flex;align-items:center;justify-content:center}.area-button.selected .domain-count{background:rgba(255,255,255,0.2);color:var(--text-primary-color)}.main-content{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden}.content-area{flex:1;min-height:0;overflow-y:auto;padding:16px;padding-bottom:var(--dd-next-bottom-nav-space,16px)}@media (max-width:768px){:host{height:auto;min-height:100%;overflow:visible}.layout-container{display:block;height:auto;min-height:100dvh;overflow:visible}.main-content{display:block;overflow:visible}.content-area{padding:0 10px calc(104px + env(safe-area-inset-bottom,0px));overflow:visible}.domain-header{flex-wrap:wrap}}.device-view{max-width:1400px;margin:0 auto}.device-header-count{min-width:40px;height:40px;padding:0 12px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:color-mix(in srgb,var(--domain-color) 14%,var(--card-background-color));color:color-mix(in srgb,var(--domain-color) 82%,var(--primary-text-color));font-size:15px;font-weight:750;font-variant-numeric:tabular-nums}.devices-overview-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}.device-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 18px}.device-tools input,.device-tools button{font:inherit;font-size:14px;padding:0 14px;min-height:44px;border-radius:22px;background:var(--ha-card-background,var(--card-background-color));color:var(--primary-text-color);border:1px solid var(--divider-color)}.device-tools input{flex:1 1 190px;min-width:0}.device-tools button{cursor:pointer;font-weight:550}@media (max-width:600px){.device-tools input{flex-basis:100%}.device-tools button{flex:1 1 auto;font-size:13px;padding-inline:8px}}.device-tools button[aria-pressed=true]{color:var(--primary-text-color);background:color-mix(in srgb,var(--primary-color) 20%,transparent);border-color:var(--primary-color)}.devices-overview-card{--domain-color:var(--primary-color);min-height:148px;padding:16px;border:1px solid color-mix(in srgb,var(--domain-color) 15%,var(--divider-color));border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);box-shadow:0 16px 34px rgba(15,23,42,0.06);display:grid;grid-template-rows:auto 1fr auto;align-items:start;text-align:left;cursor:pointer;position:relative;overflow:hidden;transition:transform 0.18s ease,box-shadow 0.18s ease,border-color 0.18s ease;-webkit-tap-highlight-color:transparent}.devices-overview-card::after{content:"";position:absolute;left:16px;right:16px;bottom:0;height:3px;border-radius:999px 999px 0 0;background:color-mix(in srgb,var(--domain-color) 60%,transparent)}.devices-overview-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--domain-color) 32%,var(--divider-color));box-shadow:0 20px 42px rgba(15,23,42,0.1)}.overview-card-icon{width:46px;height:46px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--domain-color) 12%,transparent);color:var(--domain-color);position:relative}.overview-card-icon ha-icon{--mdc-icon-size:25px}.overview-card-count{position:absolute;right:-10px;top:-9px;min-width:22px;height:22px;padding:0 7px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:var(--domain-color);color:#fff;font-size:12px;font-weight:800;box-shadow:0 8px 18px color-mix(in srgb,var(--domain-color) 32%,transparent)}.overview-card-copy{align-self:end;display:grid;gap:3px;min-width:0}.overview-card-copy strong{color:var(--primary-text-color);font-size:18px;font-weight:800;line-height:1.05}.overview-card-copy small{color:var(--secondary-text-color);font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.overview-card-chevron{position:absolute;right:14px;top:14px;color:var(--secondary-text-color);--mdc-icon-size:22px}.recent-devices{margin-bottom:18px;padding:14px;border:1px solid var(--divider-color);border-radius:12px;background:var(--card-background-color)}.new-devices-view{margin-bottom:0}.area-button.maintenance{--domain-color:var(--warning-color,#ff9800)}.recent-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}.recent-title{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700}.recent-title ha-icon{--mdc-icon-size:20px;color:var(--primary-color)}.recent-count{min-width:22px;height:22px;padding:0 7px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:rgba(var(--rgb-primary-color,3,169,244),0.12);color:var(--primary-color);font-size:12px;font-weight:700}.recent-subtitle{margin-top:3px;color:var(--secondary-text-color);font-size:12px;line-height:1.4}.recent-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px}.recent-empty{grid-column:1 / -1;padding:24px;border:1px dashed var(--divider-color);border-radius:10px;color:var(--secondary-text-color);text-align:center;background:var(--primary-background-color);font-size:13px}.recent-device{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px;border:1px solid var(--divider-color);border-radius:10px;background:var(--primary-background-color)}.recent-device.is-hidden{opacity:0.72}.recent-device-main{display:flex;align-items:flex-start;gap:10px;min-width:0}.recent-device-icon{width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;background:var(--secondary-background-color);color:var(--primary-color)}.recent-device-icon ha-icon{--mdc-icon-size:19px}.recent-device-copy{min-width:0}.recent-device-name{font-weight:650;font-size:14px;color:var(--primary-text-color);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.recent-device-meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:3px;color:var(--secondary-text-color);font-size:12px}.recent-domains{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}.recent-domains span{padding:2px 7px;border-radius:999px;background:var(--secondary-background-color);color:var(--secondary-text-color);font-size:11px}.maintenance-area-group{margin-bottom:18px}.maintenance-area-title{min-height:34px;margin:0 0 7px;padding:0 4px;border:0;display:inline-flex;align-items:center;gap:8px;background:transparent;color:var(--secondary-text-color);cursor:pointer;font:inherit;font-size:14px;font-weight:760}.maintenance-area-title:disabled{cursor:default}.maintenance-area-title span:first-child{color:var(--primary-text-color)}.maintenance-area-title span:nth-child(2){min-width:21px;height:21px;padding:0 7px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:var(--secondary-background-color);color:var(--secondary-text-color);font-size:11px;font-weight:850}.maintenance-area-title ha-icon{--mdc-icon-size:18px}.maintenance-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.maintenance-card{min-height:56px;padding:10px 12px;border:1px solid var(--divider-color);border-radius:10px;display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:10px;background:var(--card-background-color);color:var(--primary-text-color);cursor:pointer;text-align:left;font:inherit;box-shadow:0 8px 20px rgba(15,23,42,0.04);transition:border-color 0.18s ease,box-shadow 0.18s ease,transform 0.18s ease}.maintenance-card:hover{border-color:color-mix(in srgb,var(--domain-color) 26%,var(--divider-color));box-shadow:0 12px 26px rgba(15,23,42,0.08);transform:translateY(-1px)}.maintenance-card-icon{position:relative;width:34px;height:34px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;background:var(--secondary-background-color);color:var(--secondary-text-color)}.maintenance-card.battery .maintenance-card-icon{background:rgba(var(--rgb-warning-color,255,152,0),0.12);color:var(--warning-color,#ff9800)}.maintenance-card.unavailable .maintenance-card-icon{background:color-mix(in srgb,var(--secondary-text-color) 10%,var(--secondary-background-color));color:color-mix(in srgb,var(--secondary-text-color) 86%,var(--primary-text-color))}.maintenance-card-icon ha-icon{--mdc-icon-size:20px}.maintenance-alert-dot{position:absolute;top:-4px;right:-4px;width:16px;height:16px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:var(--warning-color,#ff9800);color:#ffffff;font-size:11px;font-weight:900;box-shadow:0 0 0 2px var(--card-background-color)}.maintenance-card-copy{min-width:0}.maintenance-card-title{color:var(--primary-text-color);font-size:14px;font-weight:750;line-height:1.16;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.maintenance-card-state{margin-top:2px;color:var(--secondary-text-color);font-size:12px;font-weight:550;line-height:1.2}.maintenance-empty{min-height:180px;border:1px dashed var(--divider-color);border-radius:12px;display:flex;align-items:center;justify-content:center;gap:8px;color:var(--secondary-text-color);background:var(--card-background-color)}.maintenance-empty ha-icon{--mdc-icon-size:22px;color:var(--success-color,#4caf50)}.area-button.energy{--domain-color:#d88e20}.energy-view{--domain-color:#d88e20}.domain-group{background:var(--card-background-color);border-radius:12px;padding:16px;margin-bottom:16px}.domain-header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;font-size:16px;font-weight:500}.domain-header-title{display:inline-flex;align-items:center;gap:8px;min-width:0}.domain-header ha-icon{--mdc-icon-size:20px;opacity:0.8}.entities-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.entities-grid.cover-entities-grid{grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:12px}.entities-grid.light-entities-grid{grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}.entities-grid.sensor-entities-grid{grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.entities-grid.motion-entities-grid{grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}.entities-grid.todo-entities-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),760px));align-items:start}.entity-card-wrapper{min-height:60px;position:relative}.cover-entity-card{min-height:72px}.light-entity-card{min-height:72px}.sensor-entity-card{min-height:150px}.motion-entity-card{min-height:72px}.cover-entity-card dwains-dashboard-next-card-host,.light-entity-card dwains-dashboard-next-card-host,.sensor-entity-card dwains-dashboard-next-card-host,.motion-entity-card dwains-dashboard-next-card-host{display:block}@media (max-width:768px){.layout-container>.sidebar,.sidebar{position:fixed !important;left:18px !important;right:18px !important;top:auto !important;bottom:calc(82px + env(safe-area-inset-bottom,0px)) !important;width:auto !important;height:auto !important;max-height:min(64dvh,540px);padding:10px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;border-radius:24px;border:1px solid rgba(0,0,0,0.08);background:rgba(255,255,255,0.94);box-shadow:0 22px 48px rgba(0,0,0,0.24);backdrop-filter:blur(22px) saturate(155%);-webkit-backdrop-filter:blur(22px) saturate(155%);transform:translate3d(0,calc(100% + 140px),0) !important;transition:transform 0.28s cubic-bezier(0.2,0.8,0.2,1);z-index:121}.layout-container>.sidebar.open,.sidebar.open{transform:translate3d(0,0,0) !important}.sidebar::-webkit-scrollbar{display:none}.sidebar::before{content:"";flex:0 0 4px;width:42px;height:4px;margin:0 auto 10px;display:block;border-radius:999px;background:rgba(0,0,0,0.14)}.mobile-nav-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.45);backdrop-filter:blur(2px);z-index:120;opacity:0;pointer-events:none;transition:opacity 0.3s ease}.mobile-nav-overlay.open{opacity:1;pointer-events:auto}.sidebar-title{padding:4px 8px 12px;font-size:16px;letter-spacing:0;text-transform:none}.sidebar .area-list{display:grid;gap:8px;padding:0}.sidebar .area-button{display:grid;grid-template-columns:48px minmax(0,1fr) auto;align-items:center;gap:12px;min-height:70px;height:auto;margin-bottom:0;padding:10px 12px;border-radius:15px;border:1px solid rgba(15,23,42,0.06);background:rgba(255,255,255,0.92);color:var(--primary-text-color);box-shadow:0 10px 22px rgba(15,23,42,0.06);transform:none}.sidebar .area-button:hover{transform:translateY(-1px);box-shadow:0 12px 24px rgba(15,23,42,0.09)}.sidebar .area-button.selected{background:rgba(255,255,255,0.98);border-color:color-mix(in srgb,var(--domain-color) 34%,transparent);color:var(--primary-text-color);box-shadow:0 14px 28px rgba(15,23,42,0.1),inset 3px 0 0 var(--domain-color);transform:none}.sidebar .area-icon{width:46px;height:46px;border-radius:8px;background:color-mix(in srgb,var(--domain-color) 10%,transparent);color:var(--domain-color)}.sidebar .area-icon ha-icon{--mdc-icon-size:25px}.sidebar .area-button.selected .area-icon{background:color-mix(in srgb,var(--domain-color) 14%,transparent);color:var(--domain-color)}.sidebar .area-name{margin:0;font-size:15px;font-weight:750;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sidebar .device-menu-subtitle,.sidebar .device-menu-chevron{display:block}.sidebar .area-button.selected .device-menu-subtitle,.sidebar .area-button.selected .device-menu-chevron{color:var(--secondary-text-color);opacity:1}.sidebar .device-menu-chevron{color:rgba(15,23,42,0.52);transition:transform 0.18s ease,color 0.18s ease}.sidebar .area-button.selected .device-menu-chevron{color:var(--domain-color);transform:translateX(2px)}.sidebar .domain-count{display:none}:host([data-theme-dark]){.layout-container>.sidebar,.sidebar{border-color:rgba(255,255,255,0.1);background:linear-gradient(180deg,rgba(37,40,48,0.96),rgba(18,20,25,0.94)),color-mix(in srgb,var(--card-background-color) 92%,#000000);box-shadow:0 24px 58px rgba(0,0,0,0.58),inset 0 1px 0 rgba(255,255,255,0.06);color:var(--primary-text-color)}.sidebar::before{background:rgba(255,255,255,0.18)}.sidebar-title{color:color-mix(in srgb,var(--primary-text-color) 60%,transparent)}.sidebar .area-button{border-color:rgba(255,255,255,0.06);background:linear-gradient(180deg,color-mix(in srgb,var(--card-background-color) 86%,#ffffff 4%),color-mix(in srgb,var(--card-background-color) 96%,#000000 4%));color:var(--primary-text-color);box-shadow:0 10px 22px rgba(0,0,0,0.24),inset 0 1px 0 rgba(255,255,255,0.035)}.sidebar .area-button:hover{box-shadow:0 12px 26px rgba(0,0,0,0.32),inset 0 1px 0 rgba(255,255,255,0.05)}.sidebar .area-button.selected{border-color:color-mix(in srgb,var(--domain-color) 42%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--card-background-color) 90%,var(--domain-color) 12%),color-mix(in srgb,var(--card-background-color) 96%,#000000 5%));color:var(--primary-text-color);box-shadow:0 14px 30px rgba(0,0,0,0.36),inset 3px 0 0 var(--domain-color),inset 0 1px 0 rgba(255,255,255,0.06)}.sidebar .area-button.new-devices{background:color-mix(in srgb,var(--primary-color) 16%,var(--card-background-color));border-color:color-mix(in srgb,var(--primary-color) 24%,transparent)}.sidebar .area-icon{background:color-mix(in srgb,var(--domain-color) 20%,transparent);color:var(--domain-color)}.sidebar .area-button.selected .area-icon,.sidebar .area-button.new-devices.selected .area-icon{background:color-mix(in srgb,var(--domain-color) 24%,transparent);color:var(--domain-color)}.sidebar .device-menu-subtitle,.sidebar .device-menu-chevron,.sidebar .area-button.selected .device-menu-subtitle,.sidebar .area-button.selected .device-menu-chevron{color:color-mix(in srgb,var(--primary-text-color) 62%,transparent)}.sidebar .area-button.selected .device-menu-chevron{color:var(--domain-color)}.mobile-nav-overlay{background:rgba(0,0,0,0.58);backdrop-filter:blur(4px)}}.entities-grid{grid-template-columns:1fr}.entities-grid.cover-entities-grid{grid-template-columns:1fr}.entities-grid.light-entities-grid{grid-template-columns:1fr}.entities-grid.sensor-entities-grid,.entities-grid.motion-entities-grid{grid-template-columns:1fr}.devices-overview-view{padding:2px 0}.devices-overview-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.devices-overview-card{min-height:128px;padding:14px;border-radius:8px}.overview-card-icon{width:42px;height:42px}.overview-card-copy strong{font-size:16px;overflow-wrap:anywhere}.overview-card-copy small{white-space:normal;line-height:1.2}.recent-header,.recent-device{align-items:stretch;grid-template-columns:1fr}.recent-header{flex-direction:column}.maintenance-grid{grid-template-columns:1fr}.maintenance-card{min-height:62px}}`,w,ye],e([t()],Me.prototype,"_filter",void 0),e([t()],Me.prototype,"_search",void 0),e([t()],Me.prototype,"_selectedDomain",void 0),e([t()],Me.prototype,"_isMobile",void 0),e([t()],Me.prototype,"_mobileNavOpen",void 0),Me=e([i("dwains-dashboard-next-devices-content")],Me);export{Me as DwainsDevicesCard};
