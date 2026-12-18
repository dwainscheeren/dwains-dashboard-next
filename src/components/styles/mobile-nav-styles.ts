import { css } from 'lit';

export const mobileNavStyles = css`
  .lens { display:none; }
  .item:focus-visible, .standalone-menu:focus-visible {
    outline:2px solid var(--primary-color); outline-offset:-2px;
  }
  .bar .item.active.switcher[aria-expanded=true]::after {
    transform:rotate(135deg) translateY(2px);
  }
  @media (max-width:768px) {
    .bar, .standalone-menu { box-sizing:border-box; }
    .bar {
      --menu-space:max(72px,calc(64px + env(safe-area-inset-left,0px)));
      --end-space:max(12px,env(safe-area-inset-right,0px));
      max-width:calc(100vw - var(--menu-space) - var(--end-space));
      left:clamp(var(--menu-space),calc(50vw - 106px),100vw);
      bottom:calc(8px + env(safe-area-inset-bottom,0px));
      transform:none; padding:6px; gap:2px; overflow:hidden;
    }
    .bar[data-count="3"] { left:max(var(--menu-space),calc(50vw - 141px)); }
    .standalone-menu {
      width:54px; height:54px; left:max(10px,env(safe-area-inset-left,0px));
      bottom:calc(11px + env(safe-area-inset-bottom,0px));
    }
    .bar .item, .bar .item.active {
      flex:0 1 auto; height:46px; min-width:46px; padding:0 13px;
      gap:8px; font-family:inherit; justify-content:center;
    }
    .bar .item.active { min-width:0; }
    .bar .item.active span { max-width:108px; min-width:0; font-size:14px; font-weight:650; }
    .bar .item.active.switcher::after { width:6px; height:6px; }
    .bar .item:is(:active,:hover) { transform:none; }
    .bar .item ha-icon, .bar .item .dd-static-icon {
      width:23px; height:23px; --mdc-icon-size:23px; transition:transform .19s ease;
    }

    /* A single selection follows the finger across the compact Home and Devices tabs. */
    :host([data-navigation=ios]) .bar {
      touch-action:pan-y; -webkit-touch-callout:none;
      transition:background-color .2s ease;
    }
    :host([data-navigation=ios]) .item { touch-action:pan-y; }
    :host([data-navigation=ios]) .bar[data-count="2"] .item:not(.active) { min-width:58px; }
    :host([data-navigation=ios]) .bar[data-ready] .item.active {
      background:none; box-shadow:none; color:var(--primary-text-color);
    }
    :host([data-navigation=ios]) .bar[data-ready] .lens {
      pointer-events:none; position:absolute; display:block; top:6px; bottom:6px; left:0;
      width:var(--tab-size); transform:translateX(var(--tab-x)); border-radius:999px;
      background:color-mix(in srgb,var(--primary-color,#03a9f4) 14%,transparent);
      box-shadow:inset 1px 1px 0 #ffffff9e,inset -1px -1px 0 #ffffff45,0 2px 6px #0f172a0b;
      transition:transform .34s cubic-bezier(.22,1.33,.4,1),width .29s cubic-bezier(.22,1.15,.42,1),background-color .16s ease;
    }
    :host([data-theme-dark][data-navigation=ios]) .bar[data-ready] .lens {
      background:#ffffff20;
      box-shadow:inset 0 1px 0 #ffffff2b,inset 0 -1px 0 #ffffff0f;
    }
    :host([data-navigation=ios]) .bar[data-ready][data-pressed] .lens {
      transform:translateX(var(--tab-x)) scale(1.035,1.11);
      box-shadow:inset 0 1px 0 #ffffffe0,0 4px 12px #0f172a26;
      background:color-mix(in srgb,var(--primary-color) 20%,var(--card-background-color));
    }
    :host([data-navigation=ios]) .bar[data-ready][data-sliding] .lens {
      transition:width .12s ease;
    }
    .item[data-pressed] :is(ha-icon,.dd-static-icon) { transform:scale(1.13); }
    /* Android keeps a fixed bar, text labels and a tonal indicator behind the current icon. */
    :host([data-navigation=android]) .bar {
      inset:auto 0 0; width:100%; max-width:none; transform:none;
      padding:5px var(--end-space) calc(5px + env(safe-area-inset-bottom,0px)) var(--menu-space);
      border:0; border-radius:0; box-shadow:0 -1px 0 var(--divider-color);
      background:color-mix(in srgb,var(--primary-color) 5%,var(--card-background-color));
      backdrop-filter:none; -webkit-backdrop-filter:none;
    }
    :host([data-navigation=android]) .bar::before, :host([data-navigation=android]) .bar::after,
    :host([data-navigation=android]) .item.active.switcher::after { display:none; }
    :host([data-navigation=android]) .standalone-menu {
      bottom:calc(9px + env(safe-area-inset-bottom,0px)); color:var(--primary-text-color);
      border:none; background:none; box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none;
    }
    :host([data-navigation=android]) .bar .item {
      flex:1 1 0; min-width:0; height:60px; padding:0 3px; flex-direction:column; gap:4px;
      color:var(--secondary-text-color); background:none; box-shadow:none;
    }
    :host([data-navigation=android]) .bar .item.active { color:var(--primary-text-color); }
    :host([data-navigation=android]) .item::before {
      content:''; position:absolute; top:2px; z-index:-1; width:min(68px,94%); height:32px;
      border-radius:99px; transform:scaleX(.45); opacity:0;
      background:color-mix(in srgb,var(--primary-color) 22%,transparent);
      transition:opacity .15s,transform .25s cubic-bezier(.2,0,0,1);
    }
    :host([data-navigation=android]) .item.active::before,
    :host([data-navigation=android]) .item:active::before { opacity:1; transform:none; }
    :host([data-navigation=android]) .bar .item span {
      display:block; font-size:12px; font-weight:550; line-height:16px; max-width:100%;
    }
    :host([data-navigation=android]) .bar .item.active span { font-weight:700; }
  }
  @media (max-width:359px) {
    .bar .item, .bar .item.active { padding-inline:9px; gap:5px; }
    .bar .item.active span { font-size:13px; }
  }
  @media (prefers-reduced-motion:reduce) {
    .bar .lens, .item::before, .item ha-icon, .item .dd-static-icon { transition:none !important; }
    .item[data-pressed] :is(ha-icon,.dd-static-icon) { transform:none; }
  }
`;
