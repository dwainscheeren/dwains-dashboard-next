import { css } from 'lit';

export const homeDialogStyles = css`
  :host {
    --ha-dialog-width-md: 560px;
    --mdc-dialog-max-width: 560px;
    --mdc-dialog-min-width: min(94vw, 560px);
    --dialog-accent: var(--primary-color);
    --tint: color-mix(in srgb, var(--primary-color) 12%, transparent);
    --soft: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
  }
  * { box-sizing:border-box; }
  .dialog-title-text small { display:block; line-height:1.35; overflow:hidden; text-overflow:ellipsis; }
  .surface {
    display:flex; flex-direction:column; min-height:0; max-height:min(74dvh,740px);
    font-size:14px; color:var(--primary-text-color); background:var(--card-background-color);
  }
  .scroll { padding:8px 22px 16px; overflow:auto; overscroll-behavior:contain; min-height:0; }
  p { line-height:1.45; color:var(--secondary-text-color); margin:0; }
  p.hint { margin:2px 0 16px; }
  p.error { color:var(--error-color); padding-bottom:8px; }
  ha-icon { --mdc-icon-size:20px; flex:none; }
  button, select {
    min-height:44px; min-width:0; padding:9px 16px; font:inherit; font-weight:550;
    color:inherit; background:var(--soft); border:0; border-radius:12px; cursor:pointer;
  }
  button { display:inline-flex; align-items:center; justify-content:center; gap:7px; overflow-wrap:anywhere; }
  button:disabled { opacity:.65; cursor:default; }
  :is(button,input,select):focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  .summary { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:6px; }
  .summary strong { font-size:17px; line-height:1.3; }
  .summary small { margin-inline-start:auto; }
  small { font-size:13px; font-weight:400; color:var(--secondary-text-color); }
  .attention { color:var(--warning-color, #d98308); }
  .clear { color:var(--success-color, #299454); }
  .entities { display:grid; }
  .row {
    text-align:start; border-radius:0; border-top:1px solid var(--divider-color);
    background:none; padding:10px 0; gap:12px; width:100%;
  }
  .symbol {
    width:36px; height:36px; flex:none; display:grid; place-items:center;
    border-radius:12px; background:var(--tint); color:var(--primary-color);
  }
  .light { color:var(--state-light-active-color,#dfa124); background:color-mix(in srgb,currentColor 15%,transparent); }
  .name { flex:1; line-height:1.35; }
  .name small { display:block; margin-top:1px; }
  .value { max-width:32%; }
  .arrow { color:var(--secondary-text-color); --mdc-icon-size:17px; }
  footer {
    flex:none; padding:14px 22px 18px; border-top:1px solid var(--divider-color);
    background:var(--card-background-color);
  }
  .actions { display:flex; gap:10px; align-items:center; justify-content:flex-end; }
  .actions button { min-width:88px; }
  .primary { color:var(--text-primary-color,white); background:var(--primary-color); font-weight:650; }
  .run { margin-top:12px; width:100%; }
  .prompt { font-weight:650; margin-bottom:12px; }
  .choice { display:grid; align-items:center; gap:10px; grid-template-columns: minmax(0,2fr) minmax(0,3fr); }
  .choice span { font-weight:550; overflow-wrap:anywhere; }
  select { width:100%; padding-inline:10px; text-overflow:ellipsis; border:1px solid var(--divider-color); }
  option { color:var(--primary-text-color); background:var(--card-background-color); }
  .settings { display:grid; gap:12px; margin:14px 0; }
  .periods { display:flex; margin-top:20px; background:var(--soft); padding:4px; border-radius:15px; }
  .periods button { flex:1; background:none; }
  .periods [aria-pressed=true] {
    background:var(--card-background-color); box-shadow:0 1px 5px #0002; font-weight:700;
  }
  .periods [aria-pressed=true] ha-icon, .reset ha-icon { color:var(--primary-color); }
  fieldset { border:0; padding:0; margin:20px 0 0; min-width:0; }
  legend { padding:0 0 8px; font-weight:650; }
  .favorite { display:flex; align-items:center; gap:12px; padding:8px 0; min-height:46px;
    cursor:pointer; border-top:1px solid var(--divider-color); overflow-wrap:anywhere; }
  input { margin:0; width:19px; height:19px; flex:none; accent-color:var(--primary-color); }
  .reset { margin-top:8px; background:none; padding-inline:0; font-size:13px; }
  @media (hover:hover) {
    .row:hover, .favorite:hover { background:var(--soft); }
    button:not(.row):enabled:hover { filter:brightness(.93); }
  }
  @media (max-width:600px) {
    .surface { height:calc(100dvh - 144px); max-height:calc(100dvh - 144px); }
    .scroll { flex:1; padding-inline:16px; }
    footer { padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px)); }
    .row { gap:8px; }
    .actions button { flex:1; }
    .actions .primary { flex:1.6; }
    select { font-size:16px; }
  }
  @media (max-width:420px) {
    .settings .choice { grid-template-columns:minmax(0,1fr); gap:5px; }
  }
  @media (max-height:520px) {
    .surface { height:auto; max-height:calc(100dvh - 142px); }
    footer { flex:0 1 auto; overflow:auto; max-height:50%; padding-block:6px; }
  }
`;
