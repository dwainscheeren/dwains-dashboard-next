import{_ as t,n as e,r as a,t as i}from"./state-Ch1yw9_s.js";import{N as n,b as s,f as o,b8 as r,b9 as l,O as d,ae as h,ba as c,ap as p,e as m,bb as g,g as u}from"./dwains-holiday-DsGBIjUV.js";import{i as _,A as y,b as x,a as v}from"./lit-element-D6iXJla1.js";import{n as b,b as f}from"./dwains-bottom-nav-C8z-uKOX.js";import{c as w}from"./dialog-history-RMFevPyc.js";import{a as $,b as k,c as D}from"./localize-Cb8Hkx7x.js";import{S as z,f as M,s as j,a as A}from"./sheet-drag-controller-BawpeGVj.js";import{d as F}from"./dialog-sheet-styles-Dn0aDo3L.js";import"./security-MXVRrj2B.js";let C=class extends _{constructor(){super(...arguments),this._month=n(new Date),this._day=n(new Date),this._events=[],this._loading=!1,this._run=0,this._sheetAnimated=!1,this._sheetDrag=new z(this,{getPanel:()=>M(this.renderRoot?.querySelector("ha-dialog")),onClose:()=>this.closeDialog()}),this._goToday=()=>{const t=n(new Date);this._day=t;const e=new Date(t.getFullYear(),t.getMonth(),1);e.getTime()!==this._month.getTime()&&(this._month=e,this._load())},this._handleGridKey=t=>{const e={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[t.key];e&&(t.preventDefault(),this._selectDay(s(this._day,e)),this.updateComplete.then(()=>this.renderRoot.querySelector(".day.selected")?.focus()))},this._openCalendarPanel=()=>{w(this.localName,()=>this.closeDialog(),()=>b("/calendar"))}}_t(t,e){return $(this.hass,t,e)}showDialog(t){this._params=t,this._day=n(t.day||new Date),this._month=new Date(this._day.getFullYear(),this._day.getMonth(),1),this._events=[],this._sheetAnimated=!1,this._load()}closeDialog(){this._run+=1,this._params=void 0,this._sheetAnimated=!1,o(this,"dialog-closed",{dialog:this.localName})}connectedCallback(){super.connectedCallback(),this._sheetDrag.attach()}disconnectedCallback(){super.disconnectedCallback(),this._sheetDrag.detach()}updated(t){super.updated(t),!this._sheetAnimated&&this._params&&j()&&requestAnimationFrame(()=>{A(M(this.renderRoot.querySelector("ha-dialog")))&&(this._sheetAnimated=!0)})}_weeks(){return r(this._month.getFullYear(),this._month.getMonth(),l(this.hass))}async _load(){const t=this._params;if(!t)return;const e=++this._run;this._loading=!0;const a=this._weeks(),i=a[0][0],n=s(a[a.length-1][6],1),o=await d(this.hass,t.calendars,i,n);e===this._run&&(this._events=o,this._loading=!1)}_shiftMonth(t){this._month=new Date(this._month.getFullYear(),this._month.getMonth()+t,1);const e=n(new Date);this._day=e.getFullYear()===this._month.getFullYear()&&e.getMonth()===this._month.getMonth()?e:this._month,this._load()}_selectDay(t){this._day=t,t.getMonth()!==this._month.getMonth()&&(this._month=new Date(t.getFullYear(),t.getMonth(),1),this._load())}_time(t){return f(t,{language:k(this.hass),time_format:this.hass?.locale?.time_format,time_zone:this.hass?.locale?.time_zone},this.hass?.config?.time_zone).time}_calendarName(t){return this.hass.states[t]?.attributes?.friendly_name||t}render(){if(!this._params)return y;const t=k(this.hass),e=new Intl.DateTimeFormat(t,{month:"long",year:"numeric"}).format(this._month),a=this._weeks(),i=new Intl.DateTimeFormat(t,{weekday:"short"}),n=new Intl.DateTimeFormat(t,{weekday:"long",day:"numeric",month:"long"}),s=new Date;return x`
      <ha-dialog
        open
        width="large"
        @closed=${this.closeDialog}
        @cancel=${()=>this.closeDialog()}
        .heading=${this._t("agenda.calendar")}
        .type=${""}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button
            slot="navigationIcon"
            .label=${this._t("common.close")}
            .path=${h}
            @click=${()=>this.closeDialog()}
          ></ha-icon-button>
          <span slot="title" class="dialog-title">
            <span class="dialog-title-icon" aria-hidden="true"><ha-icon icon="mdi:calendar-month-outline"></ha-icon></span>
            <span class="dialog-title-text">${this._t("agenda.calendar")}</span>
          </span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${this._openCalendarPanel}>
            <span class="label-long">${this._t("agenda.open_calendar")}</span>
            <span class="label-short">${this._t("agenda.calendar")}</span>
            <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </button>
        </ha-dialog-header>

        <div class="content">
          <div class="toolbar">
            <h3 aria-live="polite">${e}</h3>
            <button class="today-button" type="button" @click=${this._goToday}>${this._t("agenda.today")}</button>
            <ha-icon-button .label=${this._t("agenda.previous_month")} .path=${c} @click=${()=>this._shiftMonth(-1)}></ha-icon-button>
            <ha-icon-button .label=${this._t("agenda.next_month")} .path=${p} @click=${()=>this._shiftMonth(1)}></ha-icon-button>
          </div>
          <div class="layout">
            <div class="month ${this._loading?"loading":""}" role="grid" aria-label=${e} @keydown=${this._handleGridKey}>
              <div class="weekdays" role="row">
                ${a[0].map(t=>x`<span role="columnheader">${i.format(t)}</span>`)}
              </div>
              ${a.map(t=>x`
                <div class="week" role="row">
                  ${t.map(t=>{const e=m(this._events,t),a=g(t,this._day);return x`
                      <button
                        class="day ${a?"selected":""} ${g(t,s)?"today":""} ${t.getMonth()===this._month.getMonth()?"":"outside"}"
                        type="button"
                        role="gridcell"
                        tabindex=${a?"0":"-1"}
                        aria-selected=${a?"true":"false"}
                        aria-label=${`${n.format(t)}, ${D(this.hass,"agenda.event",e.length)}`}
                        @click=${()=>this._selectDay(t)}
                      >
                        <span class="day-number">${t.getDate()}</span>
                        <span class="day-events">
                          ${e.slice(0,3).map(t=>x`
                            <span class="chip" style=${`--dd-event:${u(t.calendar,this._params.calendars)}`}>${t.title}</span>
                          `)}
                          ${e.length>3?x`<span class="more">+${e.length-3}</span>`:y}
                        </span>
                      </button>
                    `})}
                </div>
              `)}
            </div>
            <aside class="agenda" aria-live="polite">
              <h4>${g(this._day,s)?this._t("agenda.today"):n.format(this._day)}</h4>
              ${this._renderDay()}
            </aside>
          </div>
        </div>
      </ha-dialog>
    `}_renderDay(){const t=m(this._events,this._day);return t.length?t.map(t=>x`
      <article class="event" style=${`--dd-event:${u(t.calendar,this._params.calendars)}`}>
        <strong>${t.title||this._t("agenda.untitled")}</strong>
        <span class="event-time">
          ${t.allDay?this._t("agenda.all_day"):`${this._time(t.start)} - ${this._time(t.end)}`}
        </span>
        ${t.location?x`<span class="event-line"><ha-icon icon="mdi:map-marker-outline"></ha-icon>${t.location}</span>`:y}
        ${t.description?x`<span class="event-text">${t.description}</span>`:y}
        ${this._params.calendars.length>1?x`<span class="event-calendar">${this._calendarName(t.calendar)}</span>`:y}
      </article>
    `):x`<p class="empty">${this._loading?this._t("common.loading"):this._t("agenda.no_events")}</p>`}};C.styles=[F,v`:host{--dialog-accent:#3f7de0}.toolbar{display:flex;align-items:center;gap:4px;padding:0 0 10px 4px}.toolbar h3{flex:1 1 auto;margin:0;font-size:20px;font-weight:600}.toolbar h3::first-letter{text-transform:uppercase}.today-button{min-height:40px;padding:0 16px;border:1px solid var(--divider-color);border-radius:999px;background:transparent;color:var(--primary-text-color);font:inherit;font-size:13px;font-weight:500;cursor:pointer}.layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px;align-items:start}.month{overflow:hidden;border-radius:14px;background:var(--card-background-color);transition:opacity 0.2s ease}.month.loading{opacity:0.65}.weekdays,.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.weekdays span{padding:10px 8px;color:var(--secondary-text-color);font-size:12px;font-weight:600;text-align:center}.day{min-width:0;min-height:98px;padding:6px;display:flex;flex-direction:column;align-items:stretch;gap:4px;border:0;border-top:1px solid var(--divider-color);border-inline-start:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color);font:inherit;text-align:start;cursor:pointer}.week .day:first-child{border-inline-start:0}.day.outside .day-number,.day.outside .chip{opacity:0.45}.day.selected{background:color-mix(in srgb,var(--primary-color) 10%,transparent)}.day:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px}.day-number{align-self:flex-start;min-width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}.day.today .day-number{background:var(--primary-color);color:var(--text-primary-color,#fff)}.day-events{display:flex;flex-direction:column;gap:3px;min-width:0}.chip{overflow:hidden;padding:2px 6px;border-radius:6px;background:color-mix(in srgb,var(--dd-event) 18%,transparent);font-size:11px;line-height:1.35;text-overflow:ellipsis;white-space:nowrap}.more{padding-inline-start:6px;color:var(--secondary-text-color);font-size:11px}.agenda{padding:14px;border-radius:14px;background:var(--card-background-color)}.agenda h4{margin:0 0 10px;font-size:16px;font-weight:600}.agenda h4::first-letter{text-transform:uppercase}.event{position:relative;display:flex;flex-direction:column;gap:3px;padding:10px 12px 10px 18px;border-radius:10px;background:color-mix(in srgb,var(--dd-event) 10%,transparent)}.event + .event{margin-top:8px}.event::before{content:'';position:absolute;inset:10px auto 10px 8px;width:3px;border-radius:999px;background:var(--dd-event)}.event strong{font-size:14px;font-weight:600;overflow-wrap:anywhere}.event-time,.event-line,.event-text,.event-calendar{color:var(--secondary-text-color);font-size:13px;line-height:1.4}.event-line{display:inline-flex;align-items:center;gap:4px}.event-line ha-icon{--mdc-icon-size:15px}.event-text{display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:4;white-space:pre-line;overflow-wrap:anywhere}.empty{margin:0;color:var(--secondary-text-color);font-size:14px}@media (max-width:860px){.layout{grid-template-columns:minmax(0,1fr)}}@media (max-width:600px){.day{min-height:50px;padding:4px 2px;align-items:center}.day-number{align-self:center}.day-events{flex-direction:row;justify-content:center;gap:3px}.chip{width:6px;height:6px;padding:0;border-radius:999px;background:var(--dd-event);font-size:0}.more{display:none}}`],t([e({attribute:!1})],C.prototype,"hass",void 0),t([a()],C.prototype,"_params",void 0),t([a()],C.prototype,"_month",void 0),t([a()],C.prototype,"_day",void 0),t([a()],C.prototype,"_events",void 0),t([a()],C.prototype,"_loading",void 0),C=t([i("dwains-dashboard-next-calendar-dialog")],C);export{C as DwainsCalendarDialog};
