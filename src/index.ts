// The entry file registers the strategies right away and loads everything else
// afterwards. Home Assistant waits at most 5 seconds for a custom strategy to
// be registered; with nothing to load first, that also fits on slow wall
// tablets and devices that get Home Assistant's legacy frontend.
//
// Home Assistant replaces the custom element registry while it starts. When
// this file runs before that, the strategies are defined again in the new
// registry and the cards are only loaded after it (see element-registration).
import { createElementRegistration } from './utils/element-registration';
import { loadPart } from './utils/load-part';

// Keep the entry's version separate from the editor's version module. Sharing
// it lets Rollup make hashed editor chunks import this fixed-name entry, which
// may still be cached from a previous release. The build stamps both copies.
const DD_NEXT_VERSION = '__DD_NEXT_VERSION__';

console.log(`%cDwains Dashboard Next ${DD_NEXT_VERSION}`, 'background:#3a7;color:#fff;padding:2px 8px;border-radius:6px;font-weight:bold');

const DASHBOARD_STRATEGY_TYPE = 'dwains-dashboard-next';
const VIEW_STRATEGY_TYPE = 'dwains-dashboard-next-view';
const DASHBOARD_STRATEGY_TAG = `ll-strategy-dashboard-${DASHBOARD_STRATEGY_TYPE}`;
const VIEW_STRATEGY_TAG = `ll-strategy-view-${VIEW_STRATEGY_TYPE}`;
const DASHBOARD_CARD_TYPE = 'dwains-dashboard-next-card';

const loadDashboardStrategy = () =>
  loadPart(() => import('./strategies/dashboard-strategy')).then((module) => module.DwainsDashboardStrategy);
const loadViewStrategy = () =>
  loadPart(() => import('./strategies/view-strategy')).then((module) => module.DwainsViewStrategy);

let uiElementsReady: Promise<void> | undefined;
/** Loads the dashboard cards once; after a failure the next call tries again. */
const ensureUiElements = (): Promise<void> => {
  uiElementsReady ??= loadUiElements().catch((error) => {
    uiElementsReady = undefined;
    throw error;
  });
  return uiElementsReady;
};

const elements = createElementRegistration({ current: () => window.customElements });

// Defines the element unless another script has the name, and defines it
// again when Home Assistant replaces the registry.
const safeDefine = (name: string, constructor: CustomElementConstructor) => {
  elements.define(name, constructor);
};

const createDashboardStrategyElement = () => class extends HTMLElement {
  static async generate(config: any, hass: any) {
    const [DwainsDashboardStrategy] = await Promise.all([loadDashboardStrategy(), ensureUiElements()]);
    const strategy = new DwainsDashboardStrategy();
    return strategy.generate(config, hass);
  }

  static async getConfigElement() {
    const DwainsDashboardStrategy = await loadDashboardStrategy();
    return DwainsDashboardStrategy.getConfigElement();
  }
};

const createViewStrategyElement = () => class extends HTMLElement {
  static async generate(config: any, hass: any) {
    const [DwainsViewStrategy] = await Promise.all([loadViewStrategy(), ensureUiElements()]);
    const strategy = new DwainsViewStrategy();
    return strategy.generate(config, hass);
  }
};

// Register strategies with Next-specific names so old Dwains Dashboard resources
// can run side by side without blocking the Add dashboard registration.
safeDefine(DASHBOARD_STRATEGY_TAG, createDashboardStrategyElement());
safeDefine(VIEW_STRATEGY_TAG, createViewStrategyElement());

// Backward-compatible aliases for early Next test installs. These are only
// defined when old Dwains Dashboard has not already claimed the same names.
safeDefine('ll-strategy-dashboard-dwains', createDashboardStrategyElement());
safeDefine('ll-strategy-view-dwains-view', createViewStrategyElement());

// Register the public card names immediately, but do not load a separate
// view's implementation until HA actually mounts it (including direct links).
type ViewContent = HTMLElement & { hass: any; setConfig(config: any): void };

function deferredCard(load: () => Promise<new () => ViewContent>, size: number) {
  return class extends HTMLElement {
    private content?: ViewContent;
    private latestHass: any;
    private config: any;
    private pending = false;
    set hass(value: any) {
      this.latestHass = value;
      if (this.content) this.content.hass = value;
    }
    get hass() { return this.latestHass; }
    setConfig(config: any) {
      this.config = config;
      if (this.content) this.content.setConfig(config);
      else void this.mount();
    }
    getCardSize() { return size; }
    connectedCallback() {
      this.style.display = 'contents';
      void this.mount();
    }
    private async mount() {
      if (!this.isConnected || this.content || this.pending || !this.config) return;
      this.pending = true;
      this.setAttribute('aria-busy','true');
      try {
        const Card = await loadPart(load);
        if (!this.isConnected) return;
        const content = new Card();
        if (this.latestHass) content.hass = this.latestHass;
        content.setConfig(this.config);
        this.content = content;
        this.replaceChildren(content);
      } catch (error) {
        this.textContent = String(error);
      } finally {
        this.pending = false;
        this.removeAttribute('aria-busy');
      }
    }
  };
}

async function loadUiElements(): Promise<void> {
  // Only what is needed to show the dashboard is loaded up front. Editors and
  // dialogs are loaded when they are opened. A failure reaches Home Assistant
  // through generate(), with the message of loadPart().
  const [
    { DwainsDashboardCard },
    { DwainsFlexboxCard },
    { DwainsHeadingCard },
  ] = await loadPart(() => Promise.all([
    import('./components/dwains-dashboard-card'),
    import('./components/cards/dwains-flexbox-card'),
    import('./components/cards/dwains-heading-card'),
    import('./components/dwains-layout-card'),
    import('./components/dwains-bottom-nav'),
  ]));

  safeDefine('dwains-dashboard-next-page-card',
    deferredCard(async () => (await import('./components/dwains-page-card')).DwainsPageCard, 10));
  safeDefine('dwains-dashboard-next-devices-card',
    deferredCard(async () => (await import('./components/dwains-devices-card')).DwainsDevicesCard, 12));
  safeDefine(DASHBOARD_CARD_TYPE, DwainsDashboardCard);
  safeDefine('dwains-flexbox-card', class extends DwainsFlexboxCard {});
  safeDefine('dwains-heading-card', DwainsHeadingCard);

  // Legacy card alias for early Next configs when old DD is not installed.
  safeDefine('dwains-dashboard-card', class extends DwainsDashboardCard {});
}

// Global interface declaration
declare global {
  interface Window {
    __dwainsDashboardNextDefaultRedirectInstalled?: boolean;
    customCards?: Array<{
      type: string;
      name: string;
      description?: string;
      preview?: boolean;
      documentationURL?: string;
    }>;
    customStrategies?: Array<{
      type: string;
      strategyType: 'dashboard' | 'view';
      name: string;
      description?: string;
      documentationURL?: string;
    }>;
  }
}

function getHassFromDom(): any {
  const root = document.querySelector('home-assistant') as any;
  const main = document.querySelector('home-assistant-main') as any;
  return root?.hass || root?.__hass || main?.hass || (window as any).hass;
}

async function waitForHass(maxTries = 30): Promise<any | undefined> {
  for (let i = 0; i < maxTries; i += 1) {
    const hass = getHassFromDom();
    if (hass?.callWS) return hass;
    await new Promise((resolve) => window.setTimeout(resolve, i < 5 ? 100 : 250));
  }
  return undefined;
}

function shouldCorrectHomeFallback(pathname: string): boolean {
  return pathname === '/' ||
    pathname === '/home' ||
    pathname === '/home/' ||
    pathname === '/home/overview' ||
    pathname.startsWith('/home/overview/');
}

async function defaultPanelIsDwainsDashboardNext(hass: any, panel: string): Promise<boolean> {
  try {
    const dashboards = await hass.callWS({ type: 'lovelace/dashboards/list' });
    const dashboard = Array.isArray(dashboards)
      ? dashboards.find((entry: any) => entry?.url_path === panel)
      : undefined;
    if (!dashboard) return false;

    const config = await hass.callWS({ type: 'lovelace/config', url_path: panel });
    return config?.strategy?.type === `custom:${DASHBOARD_STRATEGY_TYPE}` ||
      config?.strategy?.type === 'custom:dwains';
  } catch {
    return false;
  }
}

function installDefaultDashboardRedirect(): void {
  if (window.__dwainsDashboardNextDefaultRedirectInstalled) return;
  window.__dwainsDashboardNextDefaultRedirectInstalled = true;

  let pending = false;
  const correct = async () => {
    const pathname = window.location.pathname || '/';
    if (!shouldCorrectHomeFallback(pathname)) return;
    if (pending) return;
    pending = true;

    try {
      const hass = await waitForHass();
      const defaultPanel = String(hass?.userData?.default_panel || '').trim();
      if (!hass || !defaultPanel || defaultPanel === 'home') return;
      if (!(await defaultPanelIsDwainsDashboardNext(hass, defaultPanel))) return;

      const target = `/${defaultPanel}/home${window.location.search || ''}${window.location.hash || ''}`;
      if (window.location.pathname === `/${defaultPanel}/home`) return;
      window.history.replaceState(window.history.state || null, '', target);
      window.dispatchEvent(new CustomEvent('location-changed', {
        bubbles: true,
        composed: true,
        detail: { replace: true },
      }));
    } finally {
      pending = false;
    }
  };

  correct();
  window.addEventListener('location-changed', correct);
  window.addEventListener('popstate', correct);
  window.setTimeout(correct, 750);
  window.setTimeout(correct, 1600);
}

installDefaultDashboardRedirect();

// Register the dashboard strategy in Home Assistant's Add dashboard dialog.
// This appears under Community dashboards and requires HA 2026.5+.
if (window.customStrategies == null) {
  window.customStrategies = [];
}

if (!Array.isArray(window.customStrategies)) {
  console.warn(
    'Dwains Dashboard Next - Skipped Add dashboard registration because window.customStrategies is not an array.',
    window.customStrategies,
  );
} else if (!window.customStrategies.some((s) =>
  s?.type === DASHBOARD_STRATEGY_TYPE && s?.strategyType === 'dashboard'
)) {
  window.customStrategies.push({
    type: DASHBOARD_STRATEGY_TYPE,
    strategyType: 'dashboard',
    name: 'Dwains Dashboard Next',
    description: 'Automatic dashboard based on your areas, devices and entities.',
    documentationURL: 'https://github.com/dwainscheeren/dwains-dashboard-next',
  });
}

// Register custom card in card picker
if (window.customCards == null) {
  window.customCards = [];
}

if (!Array.isArray(window.customCards)) {
  console.warn(
    'Dwains Dashboard Next - Skipped card picker registration because window.customCards is not an array.',
    window.customCards,
  );
} else if (!window.customCards.some((card) => card?.type === DASHBOARD_CARD_TYPE)) {
  window.customCards.push({
    type: DASHBOARD_CARD_TYPE,
    name: "Dwains Dashboard Next",
    preview: false,
    description: "A complete automatic building dashboard solution based on your HA Areas, Devices, Entities and Floors",
    documentationURL: "https://github.com/dwainscheeren/dwains-dashboard-next",
  });
}

// Start loading the dashboard as soon as Home Assistant has set up its custom
// element registry (right away when it already has), so it is ready by the
// time Home Assistant asks for it and the cards end up in that registry. A
// failure is reported when Home Assistant asks.
elements.ready.then(() => ensureUiElements()).catch(() => undefined);
