import { css } from 'lit';

export const smartHomeStyles = css`
  .home-view .home-welcome {
    border:0; border-radius:18px;
    margin-bottom: 18px;
    background:linear-gradient(112deg,color-mix(in srgb,var(--primary-color) 6%,var(--card-background-color)),var(--card-background-color) 65%);
    box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--primary-text-color) 6%,transparent);
    overflow:hidden;
  }
  .dd-smart { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:14px; color: var(--primary-text-color); }
  .dd-overview, .dd-shortcuts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .dd-smart .welcome-subheader, .dd-smart .welcome-notices { margin:0; padding:0; gap:8px; max-width:100%; }
  .dd-shortcuts { margin-inline-start:auto; }
  .home-view .welcome-return { white-space: normal; line-height:1.35; }
  .home-view .air-advice-home ul { grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr)); gap:8px; }
  .home-view .air-advice-home button { min-height:46px; height:100%; border-radius:14px; padding:10px 14px; }
  .home-view .air-advice-home button ha-icon { color:var(--secondary-text-color); }
  .home-view .air-advice-home small { color:var(--secondary-text-color); font-weight:550; }
  .dd-smart :is(.dd-overview,.dd-shortcuts) button, .dd-activity button {
    display: inline-flex; gap: 7px; align-items: center; min-height: 44px;
    color: var(--primary-text-color); font: inherit; font-size: 14px; font-weight: 550;
    border: 0; padding: 8px 14px; border-radius: 14px; cursor: pointer;
    background: var(--ha-card-background,var(--card-background-color));
    transition: background-color .16s ease, box-shadow .16s ease;
  }
  .dd-smart :is(.dd-overview,.dd-shortcuts) button:disabled { opacity: .6; cursor: default; }
  .dd-smart :is(.dd-overview,.dd-shortcuts) button:hover, .dd-activity button:hover {
    box-shadow: inset 0 0 0 1px var(--primary-color);
  }
  .dd-smart :is(.dd-overview,.dd-shortcuts) button:focus-visible, .dd-activity button:focus-visible {
    outline: 2px solid var(--primary-color); outline-offset: 2px;
  }
  .dd-smart :is(.dd-overview,.dd-shortcuts) ha-icon, .dd-activity ha-icon {
    --mdc-icon-size: 20px; color: var(--primary-color); flex:none;
  }
  .dd-smart .dd-overview button {
    font-weight:650; border-radius:999px;
    background-color:color-mix(in srgb,var(--primary-text-color) 6%,transparent);
  }
  .dd-smart .dd-overview button[data-domain='light'] {
    background-color:color-mix(in srgb,var(--state-light-active-color,#de9719) 15%,transparent);
  }
  .dd-smart .dd-overview button[data-domain='light'] ha-icon { color:var(--state-light-active-color,#de9719); }
  .dd-smart .dd-shortcuts button, .dd-activity > .dd-secondary {
    background-color:color-mix(in srgb,var(--primary-text-color) 5%,transparent);
  }
  .dd-activity { margin:10px 0; }
  .dd-room-img { width:100%; height:100%; display:block; object-fit:cover; pointer-events:none; }
  .sidebar .area-button.has-picture.text-light .area-name,
  .sidebar .area-button.has-picture.text-light .area-sensors {
    text-shadow:0 1px 5px #000b; color:white;
  }
  .sidebar .area-button.has-picture.text-light .area-background::after {
    content:""; position:absolute; inset:0; background:linear-gradient(110deg,#081722ad,transparent 90%);
  }
  @media(min-width:769px) {
    .layout-container.sidebar-collapsed .main-content { padding-inline-start:20px; }
    .sidebar .area-button.has-picture .area-background { opacity:1; }
    .sidebar .area-button.has-picture.text-dark .area-background::after {
      content:""; position:absolute; inset:0; background:linear-gradient(130deg,#ffffffdb,transparent 85%);
    }
    .sidebar .area-button.has-picture.text-dark :is(.area-name,.area-sensors) {
      color:#11202c; text-shadow:0 1px 5px #fff8; opacity:1;
    }
    .sidebar .area-button:not(.home-button) .area-top-section { margin-top:0; gap:0; }
    .sidebar .area-button:not(.home-button) :is(.area-name,.area-sensors) {
      overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:1.2;
    }
    .sidebar .area-button:not(.home-button) .area-main-icon {
      left:0; bottom:0; width:36px; height:36px; border-radius:12px;
      background:rgba(13,25,40,.58); color:white;
    }
    .sidebar .area-button:not(.home-button) .area-main-icon ha-icon { color:inherit; --mdc-icon-size:22px; }
    .sidebar .area-button:not(.home-button) .area-info-badges {
      top:auto; bottom:0; max-width:calc(100% - 44px); justify-content:flex-end; align-items:flex-end;
    }
    .sidebar .area-info-badges .info-badge { box-sizing:border-box; height:21px; padding:2px 5px; }
  }
  @media(max-width:768px) {
    .dd-smart { margin-top:12px; }
    .dd-smart .welcome-notices { flex:0 1 auto; }
    .dd-smart .dd-shortcuts { margin-top:2px; }
    .dd-overview, .dd-shortcuts { gap:6px; }
    .dd-shortcuts { flex:1 0 100%; }
    .home-view .air-advice-home { padding-inline:14px; margin-block-end:16px; }
    .home-view .air-advice-home ul { gap:5px; }
    .dd-smart .dd-shortcuts button { flex:1 1 auto; justify-content:center; font-size:13px; padding:7px; gap:5px; }
    .dd-smart .dd-overview button { padding:8px 11px; }
    .home-view .home-welcome { margin:0 0 14px; padding:calc(14px + env(safe-area-inset-top,0px)) 12px 12px; }
    .home-view .welcome-content { padding:0; }
    .home-view .welcome-title { white-space:normal; overflow-wrap:anywhere; }
    .dd-activity { padding-inline:12px; }
  }
  @media(prefers-reduced-motion:no-preference) {
    .area-view, .home-view { animation:dd-enter .16s ease-out; }
    @keyframes dd-enter { from { opacity:.62; transform:translateY(3px); } to { opacity:1; transform:none; } }
  }
  @media(prefers-reduced-motion:reduce) { .dd-smart :is(.dd-overview,.dd-shortcuts) button, .dd-activity button { transition:none; } }
`;
