import { LitElement, html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import {
  mdiAccountCircle,
  mdiAccountCog,
  mdiArrowLeft,
  mdiCheck,
  mdiChevronRight,
  mdiFormatListBulletedType,
  mdiHome,
  mdiMenu,
  mdiPuzzle,
} from '@mdi/js';
import type { DwainsDashboardSettings } from '../types/strategy';
import { ddLocalize } from '../utils/localize';
import { TRANSLATIONS_LOADED_EVENT } from '../i18n';
import { navigateHomeAssistant, openHomeAssistantProfile } from '../utils/navigation';
import { syncHassDarkThemeAttribute } from '../utils/theme';
import {
  restrictNonAdminDashboardSettings,
  restrictNonAdminHaSidebar,
} from '../utils/security';
import {
  WALL_TABLET_CHANGED_EVENT,
  WALL_TABLET_OPEN_MENU_EVENT,
  WALL_TABLET_RESET_EVENT,
  isWallTabletEnabled,
  wallTabletHaMenuPeek,
} from '../utils/wall-tablet';
import { ensureWallTablet } from './dwains-wall-tablet';
import { ensureDoorbell } from './dwains-doorbell';
import { HOME_PREFERENCES_CHANGED, navigationStyle, personalHomeKey, readPersonalHome } from '../utils/personal-home';
import { mobileNavStyles } from './styles/mobile-nav-styles';
import { ensureHoliday } from './dwains-holiday';

interface NavItem {
  path: string;
  icon: string;
  label: string;
  action?: 'home' | 'devices' | 'pages';
}

interface PageItem {
  path: string;
  icon: string;
  label: string;
}

interface AreaContext {
  open?: boolean;
  areaId: string | null;
  icon?: string;
  name?: string;
  view: 'home' | 'area' | 'settings';
}

interface DeviceContext {
  open?: boolean;
  domain: string | null;
  icon?: string;
  label?: string;
  /** True on the devices overview, false while a device group is open. */
  overview?: boolean;
}

const PAGES_PATH = '__dd_pages__';
const MOBILE_NAV_QUERY = '(max-width: 768px)';
const MOBILE_NAV_ACTIVE_CLASS = 'dd-next-mobile-nav-active';
const HIDE_NATIVE_HEADER_STYLE_ID = 'dd-hide-header';
const HIDDEN_NATIVE_HEADER_ATTR = 'data-dd-next-native-header-hidden';
const HIDDEN_NATIVE_HEADER_OLD_STYLE_ATTR = 'data-dd-next-native-header-old-style';
const FAST_ICON_PATHS: Record<string, string> = {
  'mdi:account-circle': mdiAccountCircle,
  'mdi:account-cog': mdiAccountCog,
  'mdi:arrow-left': mdiArrowLeft,
  'mdi:check': mdiCheck,
  'mdi:chevron-right': mdiChevronRight,
  'mdi:format-list-bulleted-type': mdiFormatListBulletedType,
  'mdi:home': mdiHome,
  'mdi:menu': mdiMenu,
  'mdi:puzzle': mdiPuzzle,
};

/**
 * dwains-dashboard-next-bottom-nav — vaste navigatiebalk onderaan op mobiel (smart-home-app
 * gevoel), zoals Dwains Dashboard 3.x. Spiegelt de views die de strategy maakt
 * (Home, Devices, blueprint-pagina's, +) plus een knop voor het HA-hoofdmenu.
 *
 * De balk blijft permanent in document.body hangen (via `ensureBottomNav`) en
 * regelt z'n eigen zichtbaarheid op basis van de dashboard-URL — zo flikkert hij
 * niet bij het wisselen tussen views.
 */
@customElement('dwains-dashboard-next-bottom-nav')
export class DwainsBottomNav extends LitElement {
  private _hass?: any;
  /** Het URL-segment van ons dashboard (gezet door ensureBottomNav). */
  public dashSegment = '';
  @state() private _items: NavItem[] = [];
  @state() private _active = '';
  @state() private _visible = true;
  @state() private _areaContext: AreaContext = { areaId: null, view: 'home' };
  @state() private _deviceContext: DeviceContext = { domain: null };
  @state() private _pages: PageItem[] = [];
  @state() private _pagesOpen = false;
  @state() private _restrictedMenuOpen = false;
  private _sheetOpener?: HTMLButtonElement;
  private _settings?: DwainsDashboardSettings;
  private _preferenceKey?: string;
  private _drag?: { id: number; start: number; index: number; moved: boolean };
  private _ignoreClickUntil = 0;
  private _barObserver?: ResizeObserver;
  private _bar?: HTMLElement;

  private _readNavStyle = (): void => {
    this._preferenceKey = personalHomeKey(this.dashSegment, this._hass?.user?.id);
    let value: string | null = null;
    try {
      if (this._preferenceKey) value = localStorage.getItem(this._preferenceKey);
    } catch { /* Use the device setting when storage is disabled. */ }
    const style = navigationStyle(readPersonalHome(value).navigation, navigator.userAgent);
    this.setAttribute('data-navigation', style);
    this.requestUpdate();
  };

  private _onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === this._preferenceKey) this._readNavStyle();
  };

  set hass(hass: any) {
    const first = !this._hass;
    this._hass = hass;
    const profileChanged = this._preferenceKey !== personalHomeKey(this.dashSegment, hass.user?.id);
    if (first || profileChanged) this._readNavStyle();
    this._syncThemeAttribute();
    _syncHaShell(this._hass, this._settings, this.dashSegment);
    if (first || profileChanged) void this._loadItems();
  }
  get hass() {
    return this._hass;
  }

  set dashboardSettings(settings: DwainsDashboardSettings | undefined) {
    // Called on every hass update; only act when the settings really change.
    if (settings === this._settings) return;
    this._settings = settings;
    if (!this._isHaMenuRestricted()) this._restrictedMenuOpen = false;
    _syncHaShell(this._hass, this._settings, this.dashSegment, true);
    this.requestUpdate();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._syncThemeAttribute(true);
    this._sync();
    window.addEventListener(HOME_PREFERENCES_CHANGED, this._readNavStyle);
    window.addEventListener('storage', this._onStorage);
    window.addEventListener('location-changed', this._sync);
    window.addEventListener('popstate', this._sync);
    window.addEventListener(TRANSLATIONS_LOADED_EVENT, this._handleTranslationsLoaded);
    window.addEventListener('dwains-dashboard-next-area-context-changed', this._handleAreaContext as EventListener);
    window.addEventListener('dwains-dashboard-next-device-context-changed', this._handleDeviceContext as EventListener);
    window.addEventListener(WALL_TABLET_CHANGED_EVENT, this._handleWallTabletChanged);
    window.addEventListener(WALL_TABLET_RESET_EVENT, this._handleWallTabletReset);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._barObserver?.disconnect();
    this._bar = undefined;
    window.removeEventListener(HOME_PREFERENCES_CHANGED, this._readNavStyle);
    window.removeEventListener('storage', this._onStorage);
    window.removeEventListener('location-changed', this._sync);
    window.removeEventListener('popstate', this._sync);
    window.removeEventListener(TRANSLATIONS_LOADED_EVENT, this._handleTranslationsLoaded);
    window.removeEventListener('dwains-dashboard-next-area-context-changed', this._handleAreaContext as EventListener);
    window.removeEventListener('dwains-dashboard-next-device-context-changed', this._handleDeviceContext as EventListener);
    window.removeEventListener(WALL_TABLET_CHANGED_EVENT, this._handleWallTabletChanged);
    window.removeEventListener(WALL_TABLET_RESET_EVENT, this._handleWallTabletReset);
  }

  private _sync = () => {
    this._syncThemeAttribute(true);
    this._active = this._normalizeActivePath(this._currentPath());
    // Zichtbaar zolang we op ons eigen dashboard zitten.
    this._visible = !this.dashSegment || this._segment() === this.dashSegment;
    _syncHaShell(this._hass, this._settings, this.dashSegment, true);
    if (!this._visible) {
      this._pagesOpen = false;
      this._restrictedMenuOpen = false;
    }
    if (!this._isHaMenuRestricted()) this._restrictedMenuOpen = false;
  };

  /** Wall tablet mode was turned on or off, or the Home Assistant menu was opened from it. */
  private _handleWallTabletChanged = (): void => {
    _syncHaShell(this._hass, this._settings, this.dashSegment, true);
    this.requestUpdate();
  };

  /** The wall tablet returns to Home after inactivity: close open sheets. */
  private _handleWallTabletReset = (): void => {
    this._pagesOpen = false;
    this._restrictedMenuOpen = false;
  };

  private _handleTranslationsLoaded = (): void => {
    // Labels were rendered in English while the language loaded.
    if (this._hass) this._loadItems();
    this.requestUpdate();
  };

  private _syncThemeAttribute(force = false): void {
    syncHassDarkThemeAttribute(this, this._hass, force);
  }

  private _segment(): string {
    const seg = window.location.pathname.split('/')[1];
    return seg && seg !== 'lovelace' ? seg : 'lovelace';
  }

  private _currentPath(): string {
    return window.location.pathname.split('/')[2] || 'home';
  }

  private _handleAreaContext = (event: CustomEvent<AreaContext>) => {
    const next = event.detail || { areaId: null, view: 'home' };
    // The layout card sends this on every hass update; skip unchanged contexts
    // so the bar does not re-render each time.
    if (!_sameContext(this._areaContext, next)) this._areaContext = next;
    if (this._isHomeRoute(this._currentPath())) {
      this._active = 'home';
    }
  };

  private _handleDeviceContext = (event: CustomEvent<DeviceContext>) => {
    const next = event.detail || { domain: null };
    if (!_sameContext(this._deviceContext, next)) this._deviceContext = next;
    if (this._currentPath() === 'devices') {
      this._active = 'devices';
    }
  };

  private async _loadItems(): Promise<void> {
    let pages: any[] = [];
    try {
      const seg = this._segment();
      const base = seg !== 'lovelace' ? { url_path: seg } : {};
      const cfg: any = await this._hass.callWS({ type: 'lovelace/config', ...base });
      pages = Array.isArray(cfg?.strategy?.pages) ? cfg.strategy.pages : [];
    } catch {
      /* negeer — toon dan alleen de vaste items */
    }

    this._pages = pages.map((p) => ({
      path: String(p.id),
      icon: p.icon || 'mdi:puzzle',
      label: String(p.name || p.id || ''),
    }));

    const pageNavItems: NavItem[] = this._pages.length > 1
      ? [{
          path: PAGES_PATH,
          icon: 'mdi:puzzle',
          label: ddLocalize(this._hass, 'navigation.pages'),
          action: 'pages',
        }]
      : this._pages.map((p) => ({ ...p }));

    this._items = [
      {
        path: 'home',
        icon: 'mdi:home',
        label: ddLocalize(this._hass, 'sidebar.home'),
        action: 'home',
      },
      {
        path: 'devices',
        icon: 'mdi:format-list-bulleted-type',
        label: ddLocalize(this._hass, 'devices.title'),
        action: 'devices',
      },
      ...pageNavItems,
    ];
    this._sync();
  }

  private _onItem(item: NavItem, opener: HTMLButtonElement): void {
    if (item.action === 'home') {
      this._openHomeAreas(opener);
      return;
    }
    if (item.action === 'devices') {
      this._openDeviceTypes(opener);
      return;
    }
    if (item.action === 'pages') {
      this._openPages(opener);
      return;
    }
    this._go(item.path);
  }

  private _openHomeAreas(opener: HTMLButtonElement): void {
    this._pagesOpen = false;

    // On wide screens (wall tablet mode) there is no area menu to open: go to Home.
    // Only while Home is open: on other views the layout card is not there to listen.
    const onHome = this._isHomeRoute(this._currentPath());
    if (onHome && (this._areaContext.view === 'settings' || (this._areaContext.view === 'area' && !_isMobileViewport()))) {
      this._active = 'home';
      window.dispatchEvent(new CustomEvent('dwains-dashboard-next-open-home'));
      return;
    }

    const fire = () => {
      this._active = 'home';
      window.dispatchEvent(new CustomEvent('dwains-dashboard-next-toggle-area-nav', { detail: { opener } }));
    };

    if (!onHome) {
      this._go('home');
      return;
    }

    fire();
  }

  private _openDeviceTypes(opener: HTMLButtonElement): void {
    this._pagesOpen = false;
    const fire = () => {
      this._active = 'devices';
      window.dispatchEvent(new CustomEvent('dwains-dashboard-next-toggle-devices-nav', { detail: { opener } }));
    };

    if (this._currentPath() !== 'devices') {
      this._go('devices');
      return;
    }

    fire();
  }

  private _openPages(opener: HTMLButtonElement): void {
    const onlyPage = this._pages[0];
    if (this._pages.length === 1 && onlyPage) {
      this._go(onlyPage.path);
      return;
    }
    if (this._pagesOpen) {
      this._closePages();
      return;
    }
    this._restrictedMenuOpen = false;
    this._pagesOpen = true;
    this._focusOpenSheet(opener);
  }

  private _closePages = (): void => {
    this._pagesOpen = false;
    this._restoreSheetFocus();
  };

  private _isHaMenuRestricted(): boolean {
    return restrictNonAdminHaSidebar(this._hass, this._settings);
  }

  private _openRestrictedMenu(opener: HTMLButtonElement): void {
    if (this._restrictedMenuOpen) {
      this._closeRestrictedMenu();
      return;
    }
    this._pagesOpen = false;
    this._restrictedMenuOpen = true;
    this._focusOpenSheet(opener);
  }

  private _closeRestrictedMenu = (): void => {
    this._restrictedMenuOpen = false;
    this._restoreSheetFocus();
  };

  private _focusOpenSheet(opener: HTMLButtonElement): void {
    this._sheetOpener = opener;
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.pages-sheet.open button')?.focus());
  }

  private _restoreSheetFocus(): void {
    const opener = this._sheetOpener;
    this._sheetOpener = undefined;
    void this.updateComplete.then(() => {
      if (!this._pagesOpen && !this._restrictedMenuOpen) opener?.focus();
    });
  }

  private _handleSheetKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this._pagesOpen) this._closePages();
      else this._closeRestrictedMenu();
    } else if (event.key === 'Tab') {
      const buttons = (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button');
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey ? event.target === first : event.target === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  };

  private _openProfileSettings = (): void => {
    this._restrictedMenuOpen = false;
    openHomeAssistantProfile();
  };

  private _toggleHaMenu(opener: HTMLButtonElement): void {
    if (this._isHaMenuRestricted()) {
      this._openRestrictedMenu(opener);
      return;
    }
    // hass-toggle-menu wordt afgehandeld door <home-assistant-main>, dat in de
    // shadow-DOM van <home-assistant> zit. Het event moet dus DAAR (of dieper)
    // afgevuurd worden — van buitenaf bubblet het er niet in.
    _setDrawerPlacement('start');
    const makeEv = () =>
      new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true });
    const main = _deepFind('home-assistant-main');
    if (main) {
      main.dispatchEvent(makeEv());
      return;
    }
    document.querySelector('home-assistant')?.dispatchEvent(makeEv());
  }

  private _go(path: string): void {
    if (this._pagesOpen) this._closePages();
    navigateHomeAssistant(`/${this._segment()}/${path}`);
  }

  protected override updated(): void {
    const bar = this.renderRoot.querySelector<HTMLElement>('.bar') || undefined;
    if (bar !== this._bar) {
      this._barObserver?.disconnect();
      this._bar = bar;
      this._drag = undefined;
      if (bar && typeof ResizeObserver !== 'undefined') {
        this._barObserver ??= new ResizeObserver(() => this._positionLens());
        this._barObserver.observe(bar);
      }
    }
    this._positionLens();
  }

  private _positionLens(): void {
    const bar = this._bar;
    if (!bar || this._drag || this.getAttribute('data-navigation') !== 'ios') return;
    const active = bar.querySelector<HTMLElement>('.item.active');
    if (!active?.offsetWidth) {
      bar.removeAttribute('data-ready');
      return;
    }
    bar.style.setProperty('--tab-x', `${active.offsetLeft}px`);
    bar.style.setProperty('--tab-size', `${active.offsetWidth}px`);
    bar.setAttribute('data-ready', '');
  }

  private _press = (e: PointerEvent) => {
    const bar = this._bar;
    if (!bar || !e.isPrimary || e.button !== 0 || !bar.hasAttribute('data-ready') ||
        this.getAttribute('data-navigation') !== 'ios' || !_isMobileViewport()) return;
    const target = e.composedPath().find(node => node instanceof HTMLButtonElement);
    const index = Array.from(bar.querySelectorAll('button')).indexOf(target as HTMLButtonElement);
    if (index < 0) return;
    this._ignoreClickUntil = 0;
    this._drag = { id: e.pointerId, start: e.clientX, moved: false, index };
    bar.dataset.pressed = '';
    this._track(e.clientX);
  };

  private _track(clientX: number) {
    const bar = this._bar;
    const drag = this._drag;
    if (!bar || !drag) return;
    const tabs = Array.from(bar.querySelectorAll('button'));
    const x = clientX - bar.getBoundingClientRect().left;
    if (drag.moved) {
      drag.index = tabs.findIndex(tab => x <= tab.offsetLeft + tab.offsetWidth);
      if (drag.index < 0) drag.index = tabs.length - 1;
    }
    const tab = tabs[drag.index];
    if (!tab) return;
    const left = drag.moved ? Math.max(2, Math.min(bar.clientWidth - tab.offsetWidth - 2, x - tab.offsetWidth / 2)) : tab.offsetLeft;
    bar.style.setProperty('--tab-x', `${left}px`);
    bar.style.setProperty('--tab-size', `${tab.offsetWidth}px`);
    tabs.forEach(item => item.toggleAttribute('data-pressed', item === tab));
  }

  private _slide = (e: PointerEvent) => {
    const drag = this._drag;
    if (!drag || drag.id !== e.pointerId || !this._bar) return;
    if (!drag.moved && Math.abs(e.clientX - drag.start) >= 8) {
      drag.moved = true;
      this._bar.setPointerCapture(e.pointerId);
      this._bar.dataset.sliding = '';
    }
    if (drag.moved) this._track(e.clientX);
  };

  private _release = (e: PointerEvent) => {
    const drag = this._drag;
    const bar = this._bar;
    if (!drag || drag.id !== e.pointerId || !bar) return;
    this._drag = undefined;
    delete bar.dataset.pressed;
    delete bar.dataset.sliding;
    const target = bar.querySelector<HTMLButtonElement>('button[data-pressed]');
    target?.removeAttribute('data-pressed');
    // A slide activates just the final tab. Ignore the synthetic click that some WebViews send afterwards.
    if (drag.moved && e.type === 'pointerup') {
      this._ignoreClickUntil = performance.now() + 500;
      const box = bar.getBoundingClientRect();
      const item = this._items[drag.index];
      if (target && item && e.clientY >= box.top - 24 && e.clientY <= box.bottom + 24) this._onItem(item, target);
    }
    this._positionLens();
  };

  private _expanded(item: NavItem, active: boolean) {
    if (item.action === 'pages') return String(this._pagesOpen);
    if (!active || !_isMobileViewport()) return nothing;
    if (item.action === 'home' && this._areaContext.view !== 'settings') return String(!!this._areaContext.open);
    if (item.action === 'devices') return String(!!this._deviceContext.open);
    return nothing;
  }

  protected render() {
    if (!this._visible || !this._items.length) return nothing;
    return html`
      ${this._renderPagesSheet()}
      ${this._renderRestrictedMenuSheet()}
      ${this._renderStandaloneMenuButton()}
      <nav class="bar" aria-label=${ddLocalize(this._hass, 'smart.navigation')} data-count=${this._items.length}
        @pointerdown=${this._press} @pointermove=${this._slide} @pointerup=${this._release}
        @pointercancel=${this._release} @lostpointercapture=${this._release}
        @pointerleave=${(e: PointerEvent) => { if (!this._drag?.moved) this._release(e); }}>
        <i class="lens" aria-hidden="true"></i>
        ${this._items.map(
          (it) => {
            const display = this._displayItem(it);
            const active = this._isItemActive(it);
            return html`
            <button
              class="item ${active ? 'active' : ''} ${it.action === 'home' || it.action === 'devices' || it.action === 'pages' ? 'switcher' : ''}"
              @click=${(event: MouseEvent) => {
                if (!event.detail || performance.now() >= this._ignoreClickUntil) this._onItem(it, event.currentTarget as HTMLButtonElement);
              }}
              title=${display.label}
              aria-label=${display.label}
              aria-current=${active ? 'page' : nothing}
              aria-expanded=${this._expanded(it, active)}
            >
              ${this._renderIcon(display.icon)}
              <span>${display.label}</span>
            </button>
          `;
          }
        )}
      </nav>
    `;
  }

  /**
   * The button left of the bar goes one level back when there is one: from an
   * area to Home, or from a device group to the devices overview. Everywhere
   * else it opens the Home Assistant menu.
   */
  private _renderStandaloneMenuButton() {
    const path = this._currentPath();
    // The area context is only current on Home: the layout card does not send
    // a new one when another view (such as Devices) is opened.
    const isArea = this._isHomeRoute(path) &&
      this._areaContext.view === 'area' &&
      Boolean(this._areaContext.areaId);
    const isDeviceGroup = path === 'devices' &&
      Boolean(this._deviceContext.domain) &&
      this._deviceContext.overview === false;
    const isBack = isArea || isDeviceGroup;
    const tabletMenu = _isWallTabletShellActive(this.dashSegment) && (!isBack || !_isMobileViewport());
    const restrictedMenu = !isBack && !tabletMenu && this._isHaMenuRestricted();
    const label = tabletMenu
      ? ddLocalize(this._hass, 'kiosk.title')
      : isArea
      ? ddLocalize(this._hass, 'navigation.back_home')
      : isDeviceGroup
        ? ddLocalize(this._hass, 'navigation.back_devices')
        : ddLocalize(this._hass, 'navigation.open_menu');
    return html`
      <button
        class="standalone-menu ${isBack && !tabletMenu ? 'is-back' : ''}"
        type="button"
        title=${label}
        aria-label=${label}
        aria-haspopup=${tabletMenu || restrictedMenu ? 'dialog' : nothing}
        aria-expanded=${restrictedMenu ? String(this._restrictedMenuOpen) : nothing}
        @click=${(event: Event) => {
          if (tabletMenu) {
            window.dispatchEvent(new CustomEvent(WALL_TABLET_OPEN_MENU_EVENT, {
              detail: { dashSegment: this.dashSegment, opener: event.currentTarget },
            }));
          } else if (isArea) {
            this._goHomeFromArea();
          } else if (isDeviceGroup) {
            this._goToDevicesOverview();
          } else {
            this._toggleHaMenu(event.currentTarget as HTMLButtonElement);
          }
        }}
      >
        ${this._renderIcon(tabletMenu ? 'mdi:tablet-dashboard' : isBack ? 'mdi:arrow-left' : 'mdi:menu')}
      </button>
    `;
  }

  private _goToDevicesOverview = (): void => {
    this._pagesOpen = false;
    this._restrictedMenuOpen = false;
    this._active = 'devices';
    window.dispatchEvent(new CustomEvent('dwains-dashboard-next-open-devices-overview'));
  };

  private _goHomeFromArea = (): void => {
    this._pagesOpen = false;
    this._restrictedMenuOpen = false;
    this._active = 'home';
    window.dispatchEvent(new CustomEvent('dwains-dashboard-next-open-home'));
  };

  private _renderRestrictedMenuSheet() {
    if (!this._isHaMenuRestricted()) return nothing;
    return html`
      <button
        class="pages-backdrop ${this._restrictedMenuOpen ? 'open' : ''}"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        ?inert=${!this._restrictedMenuOpen}
        @click=${this._closeRestrictedMenu}
      ></button>
      <section
        class="pages-sheet ${this._restrictedMenuOpen ? 'open' : ''}"
        role="dialog"
        aria-modal="true"
        aria-label=${ddLocalize(this._hass, 'navigation.menu')}
        aria-hidden=${String(!this._restrictedMenuOpen)}
        ?inert=${!this._restrictedMenuOpen}
        @keydown=${this._handleSheetKeydown}
      >
        <div class="pages-handle"></div>
        <div class="pages-heading">
          ${this._renderIcon('mdi:account-circle')}
          <span>${ddLocalize(this._hass, 'navigation.menu')}</span>
          ${this._renderSheetClose(this._closeRestrictedMenu)}
        </div>
        <div class="pages-list">
          <button class="page-row" @click=${this._openProfileSettings}>
            <span class="page-icon">${this._renderIcon('mdi:account-cog')}</span>
            <span class="page-copy">
              <span class="page-name">${ddLocalize(this._hass, 'navigation.profile_settings')}</span>
              <span class="page-subtitle">${ddLocalize(this._hass, 'navigation.profile_description')}</span>
            </span>
            <span class="page-chevron">${this._renderIcon('mdi:chevron-right')}</span>
          </button>
        </div>
      </section>
    `;
  }

  private _renderPagesSheet() {
    if (this._pages.length <= 1) return nothing;
    return html`
      <button
        class="pages-backdrop ${this._pagesOpen ? 'open' : ''}"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        ?inert=${!this._pagesOpen}
        @click=${this._closePages}
      ></button>
      <section
        class="pages-sheet ${this._pagesOpen ? 'open' : ''}"
        role="dialog"
        aria-modal="true"
        aria-label=${ddLocalize(this._hass, 'navigation.pages')}
        aria-hidden=${String(!this._pagesOpen)}
        ?inert=${!this._pagesOpen}
        @keydown=${this._handleSheetKeydown}
      >
        <div class="pages-handle"></div>
        <div class="pages-heading">
          ${this._renderIcon('mdi:puzzle')}
          <span>${ddLocalize(this._hass, 'navigation.pages')}</span>
          ${this._renderSheetClose(this._closePages)}
        </div>
        <div class="pages-list">
          ${this._pages.map((page) => {
            const active = this._active === page.path;
            return html`
              <button
                class="page-row ${active ? 'active' : ''}"
                @click=${() => this._go(page.path)}
                aria-current=${active ? 'page' : nothing}
              >
                <span class="page-icon">${this._renderIcon(page.icon)}</span>
                <span class="page-copy">
                  <span class="page-name">${page.label}</span>
                  <span class="page-subtitle">${active
                    ? ddLocalize(this._hass, 'navigation.current_page')
                    : ddLocalize(this._hass, 'navigation.open_page')}</span>
                </span>
                <span class="page-chevron">${this._renderIcon(active ? 'mdi:check' : 'mdi:chevron-right')}</span>
              </button>
            `;
          })}
        </div>
      </section>
    `;
  }

  private _renderSheetClose(onClose: () => void) {
    return html`
      <button
        class="pages-close"
        type="button"
        aria-label=${ddLocalize(this._hass, 'common.close')}
        @click=${onClose}
      >${this._renderIcon('mdi:close')}</button>
    `;
  }

  private _isItemActive(item: NavItem): boolean {
    if (item.action === 'pages') return this._pages.some((page) => page.path === this._active);
    return this._active === item.path;
  }

  private _isHomeRoute(path: string): boolean {
    return !path || path === 'home' || path === '0' || path === 'overview';
  }

  private _normalizeActivePath(path: string): string {
    if (this._isHomeRoute(path)) return 'home';
    return path;
  }

  private _activePage(): PageItem | undefined {
    return this._pages.find((page) => page.path === this._active);
  }

  private _displayItem(item: NavItem): Pick<NavItem, 'icon' | 'label'> {
    if (
      item.action === 'home' &&
      this._active === item.path &&
      this._areaContext.view === 'settings'
    ) {
      return {
        icon: this._areaContext.icon || 'mdi:cog-outline',
        label: this._areaContext.name || ddLocalize(this._hass, 'settings.title'),
      };
    }

    if (
      item.action === 'home' &&
      this._active === item.path &&
      this._areaContext.view === 'area' &&
      this._areaContext.areaId
    ) {
      return {
        icon: this._areaContext.icon || 'mdi:home',
        label: this._areaContext.name || ddLocalize(this._hass, 'sidebar.home'),
      };
    }

    if (
      item.action === 'devices' &&
      this._active === item.path &&
      this._deviceContext.domain
    ) {
      return {
        icon: this._deviceContext.icon || item.icon,
        label: this._deviceContext.label || item.label,
      };
    }

    if (item.action === 'pages') {
      const activePage = this._activePage();
      if (activePage) {
        return {
          icon: activePage.icon,
          label: activePage.label,
        };
      }
    }

    return {
      icon: item.icon,
      label: item.label,
    };
  }

  private _renderIcon(icon: string) {
    const path = FAST_ICON_PATHS[icon];
    if (!path) return html`<ha-icon icon=${icon}></ha-icon>`;
    return html`
      <svg class="dd-static-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d=${path}></path>
      </svg>
    `;
  }

  static override styles = [css`
    :host {
      display: none;
      width: 0;
      height: 0;
      overflow: visible;
      pointer-events: none;
      -webkit-tap-highlight-color: transparent;
    }
    @media (max-width: 768px) {
      :host {
        display: block;
        position: static !important;
        width: 0 !important;
        height: 0 !important;
        pointer-events: none;
        overflow: visible;
        contain: none;
      }
    }
    .bar {
      position: fixed;
      left: 50%;
      right: auto;
      bottom: calc(4px + env(safe-area-inset-bottom, 0px));
      z-index: 142;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: max-content;
      max-width: calc(100vw - 32px);
      margin: 0 auto;
      padding: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
      transform: translate3d(-50%, 0, 0);
      will-change: transform;
      border-radius: 999px;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.68), rgba(255, 255, 255, 0.44)),
        rgba(255, 255, 255, 0.58);
      border: 1px solid rgba(255, 255, 255, 0.72);
      box-shadow:
        0 22px 50px rgba(15, 23, 42, 0.15),
        0 8px 20px rgba(255, 255, 255, 0.42),
        inset 0 1px 0 rgba(255, 255, 255, 0.95),
        inset 0 -1px 0 rgba(15, 23, 42, 0.04);
      backdrop-filter: blur(26px) saturate(180%);
      -webkit-backdrop-filter: blur(26px) saturate(180%);
      pointer-events: auto;
      transition:
        transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        background-color 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .standalone-menu {
      position: fixed;
      left: max(14px, env(safe-area-inset-left, 0px));
      bottom: calc(8px + env(safe-area-inset-bottom, 0px));
      z-index: 143;
      width: 52px;
      height: 52px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(255, 255, 255, 0.72);
      border-radius: 999px;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.78), rgba(255, 255, 255, 0.5)),
        rgba(255, 255, 255, 0.62);
      color: rgba(15, 23, 42, 0.92);
      box-shadow:
        0 18px 42px rgba(15, 23, 42, 0.16),
        inset 0 1px 0 rgba(255, 255, 255, 0.92),
        inset 0 -1px 0 rgba(15, 23, 42, 0.04);
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      pointer-events: auto;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
      transition:
        transform 0.18s ease,
        background-color 0.18s ease,
        color 0.18s ease,
        box-shadow 0.18s ease;
    }

    .standalone-menu:hover {
      transform: translateY(-1px);
      box-shadow:
        0 22px 48px rgba(15, 23, 42, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.92),
        inset 0 -1px 0 rgba(15, 23, 42, 0.04);
    }

    .standalone-menu:active {
      transform: scale(0.96);
    }

    .standalone-menu.is-back {
      background:
        linear-gradient(180deg, rgba(34, 38, 48, 0.84), rgba(8, 10, 15, 0.9)),
        rgba(10, 12, 18, 0.86);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.1);
      box-shadow:
        0 18px 40px rgba(0, 0, 0, 0.56),
        inset 0 1px 0 rgba(255, 255, 255, 0.075);
    }

    .standalone-menu ha-icon,
    .standalone-menu .dd-static-icon {
      --mdc-icon-size: 24px;
      width: 24px;
      height: 24px;
      fill: currentColor;
    }
    .bar::before {
      content: "";
      position: absolute;
      inset: 1px;
      border-radius: inherit;
      pointer-events: none;
      background:
        linear-gradient(180deg,
          rgba(255, 255, 255, 0.92),
          rgba(255, 255, 255, 0.38) 24%,
          rgba(255, 255, 255, 0.12) 100%);
      opacity: 0.92;
    }
    .bar::after {
      content: "";
      position: absolute;
      inset: auto 18% 4px;
      height: 1px;
      border-radius: 999px;
      pointer-events: none;
      background: rgba(255, 255, 255, 0.82);
      opacity: 0.72;
    }
    .bar::-webkit-scrollbar {
      display: none;
    }
    .item {
      position: relative;
      z-index: 1;
      flex: 0 0 auto;
      min-width: 44px;
      height: 44px;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 0 12px;
      border: none;
      border-radius: 999px;
      background: transparent;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
      color: rgba(15, 23, 42, 0.66);
      transition:
        background-color 0.18s ease,
        color 0.18s ease,
        transform 0.18s ease,
        box-shadow 0.18s ease;
    }
    .item ha-icon,
    .item .dd-static-icon {
      --mdc-icon-size: 21px;
      width: 21px;
      height: 21px;
      flex: 0 0 auto;
      fill: currentColor;
    }
    .item span {
      display: none;
      max-width: 92px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
      font-weight: 800;
      line-height: 1;
    }
    .item:hover {
      transform: translateY(-1px);
      color: rgba(15, 23, 42, 0.9);
    }
    .item.active {
      min-width: 118px;
      justify-content: space-between;
      padding: 0 13px;
      background:
        linear-gradient(180deg,
          rgba(15, 23, 42, 0.14),
          rgba(15, 23, 42, 0.08) 52%,
          rgba(15, 23, 42, 0.12) 100%);
      color: rgba(15, 23, 42, 0.96);
      box-shadow:
        0 12px 24px rgba(15, 23, 42, 0.14),
        inset 0 1px 0 rgba(255, 255, 255, 0.48),
        inset 0 0 0 1px rgba(15, 23, 42, 0.06);
    }
    .item.active span {
      display: inline;
    }
    .item.active.switcher::after {
      content: "";
      width: 7px;
      height: 7px;
      border-right: 2px solid currentColor;
      border-top: 2px solid currentColor;
      transform: rotate(-45deg) translateY(2px);
      opacity: 0.72;
      flex: 0 0 auto;
    }

    .pages-backdrop {
      position: fixed;
      inset: 0;
      z-index: 140;
      width: 100vw;
      height: 100vh;
      padding: 0;
      border: 0;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      background: rgba(8, 13, 24, 0.18);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
      transition:
        opacity 0.22s ease,
        visibility 0.22s ease;
    }

    .pages-backdrop.open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    .pages-sheet {
      position: fixed;
      left: 18px;
      right: 18px;
      bottom: calc(94px + env(safe-area-inset-bottom, 0px));
      z-index: 141;
      max-height: min(54vh, 460px);
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 10px 10px 12px;
      overflow: hidden;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.72);
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(255, 255, 255, 0.82)),
        rgba(255, 255, 255, 0.86);
      box-shadow:
        0 24px 58px rgba(15, 23, 42, 0.22),
        inset 0 1px 0 rgba(255, 255, 255, 0.88);
      backdrop-filter: blur(28px) saturate(170%);
      -webkit-backdrop-filter: blur(28px) saturate(170%);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(18px) scale(0.98);
      transform-origin: bottom center;
      transition:
        opacity 0.24s cubic-bezier(0.22, 1, 0.36, 1),
        transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
        visibility 0.24s ease;
    }

    .pages-sheet.open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0) scale(1);
      transition-property: opacity, transform;
    }

    .pages-handle {
      width: 42px;
      height: 4px;
      margin: 0 auto 1px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.14);
    }

    .pages-heading {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 4px;
      color: rgba(15, 23, 42, 0.86);
      font-size: 15px;
      font-weight: 900;
      line-height: 1;
    }

    .pages-heading ha-icon,
    .pages-heading .dd-static-icon {
      --mdc-icon-size: 20px;
      width: 20px;
      height: 20px;
      color: rgba(15, 23, 42, 0.78);
      fill: currentColor;
    }

    .pages-close {
      margin-inline-start: auto;
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      cursor: pointer;
    }

    .pages-close:hover {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }

    .pages-close:focus-visible {
      outline: 2px solid var(--primary-color);
    }

    .pages-list {
      display: grid;
      gap: 8px;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
    }

    .pages-list::-webkit-scrollbar {
      display: none;
    }

    .page-row {
      min-height: 60px;
      display: grid;
      grid-template-columns: 42px minmax(0, 1fr) 26px;
      align-items: center;
      gap: 11px;
      padding: 8px 10px;
      border: 0;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.68);
      color: rgba(15, 23, 42, 0.9);
      text-align: left;
      cursor: pointer;
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.06),
        0 8px 18px rgba(15, 23, 42, 0.06);
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }

    .page-row.active {
      background: color-mix(in srgb, var(--primary-color, #03a9f4) 11%, rgba(255, 255, 255, 0.86));
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--primary-color, #03a9f4) 28%, transparent),
        0 10px 22px rgba(15, 23, 42, 0.08);
    }

    .page-icon {
      width: 42px;
      height: 42px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      background: color-mix(in srgb, var(--primary-color, #03a9f4) 12%, transparent);
      color: var(--primary-color, #03a9f4);
    }

    .page-icon ha-icon,
    .page-icon .dd-static-icon {
      --mdc-icon-size: 22px;
      width: 22px;
      height: 22px;
      fill: currentColor;
    }

    .page-copy {
      min-width: 0;
      display: grid;
      gap: 3px;
    }

    .page-name,
    .page-subtitle {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .page-name {
      font-size: 14px;
      font-weight: 900;
      line-height: 1.05;
    }

    .page-subtitle {
      color: rgba(15, 23, 42, 0.48);
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
    }

    .page-chevron {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      --mdc-icon-size: 21px;
      color: rgba(15, 23, 42, 0.48);
    }
    .page-chevron .dd-static-icon {
      width: 21px;
      height: 21px;
      fill: currentColor;
    }

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .bar {
        background: rgba(255, 255, 255, 0.94);
      }
      .standalone-menu {
        left: max(10px, env(safe-area-inset-left, 0px));
        bottom: calc(6px + env(safe-area-inset-bottom, 0px));
        width: 48px;
        height: 48px;
      }
      .pages-sheet {
        background: rgba(255, 255, 255, 0.96);
      }
    }

    @media (max-width: 380px) {
      .bar {
        gap: 6px;
        max-width: calc(100vw - 16px);
        padding: 6px;
      }
      .item {
        min-width: 42px;
        height: 42px;
        padding: 0 11px;
      }
      .item.active {
        min-width: 112px;
      }
      .item span {
        max-width: 78px;
        font-size: 13px;
      }
    }

    :host([data-theme-dark]) .bar {
      background:
        linear-gradient(180deg, rgba(34, 38, 48, 0.82), rgba(8, 10, 15, 0.9)),
        rgba(10, 12, 18, 0.86);
      border-color: rgba(255, 255, 255, 0.08);
      box-shadow:
        0 20px 44px rgba(0, 0, 0, 0.62),
        0 0 0 1px rgba(0, 0, 0, 0.28),
        inset 0 1px 0 rgba(255, 255, 255, 0.075),
        inset 0 -1px 0 rgba(0, 0, 0, 0.34);
      backdrop-filter: blur(30px) saturate(160%);
      -webkit-backdrop-filter: blur(30px) saturate(160%);
    }
    :host([data-theme-dark]) .bar::before {
      background:
        linear-gradient(180deg,
          rgba(255, 255, 255, 0.075),
          rgba(255, 255, 255, 0.025) 30%,
          rgba(255, 255, 255, 0) 100%);
      opacity: 0.7;
    }
    :host([data-theme-dark]) .bar::after {
      background: rgba(255, 255, 255, 0.08);
      opacity: 0.28;
    }
    :host([data-theme-dark]) .item {
      color: rgba(226, 232, 240, 0.72);
    }
    :host([data-theme-dark]) .item:hover {
      color: rgba(248, 250, 252, 0.96);
      background: rgba(255, 255, 255, 0.055);
    }
    :host([data-theme-dark]) .item.active {
      background:
        linear-gradient(180deg,
          rgba(255, 255, 255, 0.13),
          rgba(255, 255, 255, 0.075) 48%,
          rgba(255, 255, 255, 0.045) 100%);
      color: #f8fafc;
      box-shadow:
        0 10px 22px rgba(0, 0, 0, 0.36),
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        inset 0 0 0 1px rgba(255, 255, 255, 0.09);
    }
    :host([data-theme-dark]) .item.active ha-icon {
      color: #ffffff;
    }

    :host([data-theme-dark]) .standalone-menu {
      border-color: rgba(255, 255, 255, 0.08);
      background:
        linear-gradient(180deg, rgba(34, 38, 48, 0.84), rgba(8, 10, 15, 0.9)),
        rgba(10, 12, 18, 0.86);
      color: rgba(248, 250, 252, 0.94);
      box-shadow:
        0 18px 40px rgba(0, 0, 0, 0.56),
        inset 0 1px 0 rgba(255, 255, 255, 0.075);
    }

    :host([data-theme-dark]) .standalone-menu.is-back {
      background:
        linear-gradient(180deg, rgba(34, 38, 48, 0.84), rgba(8, 10, 15, 0.9)),
        rgba(10, 12, 18, 0.86);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.1);
    }

    :host([data-theme-dark]) .pages-backdrop {
      background: rgba(0, 0, 0, 0.36);
    }

    :host([data-theme-dark]) .pages-sheet {
      border-color: rgba(255, 255, 255, 0.12);
      background:
        linear-gradient(180deg, rgba(38, 42, 52, 0.94), rgba(18, 20, 28, 0.9)),
        rgba(16, 18, 24, 0.92);
      box-shadow:
        0 28px 68px rgba(0, 0, 0, 0.62),
        inset 0 1px 0 rgba(255, 255, 255, 0.1);
    }

    :host([data-theme-dark]) .pages-handle {
      background: rgba(255, 255, 255, 0.18);
    }

    :host([data-theme-dark]) .pages-heading,
    :host([data-theme-dark]) .pages-heading ha-icon {
      color: rgba(248, 250, 252, 0.92);
    }

    :host([data-theme-dark]) .page-row {
      background: rgba(255, 255, 255, 0.07);
      color: rgba(248, 250, 252, 0.94);
      box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.08),
        0 10px 24px rgba(0, 0, 0, 0.18);
    }

    :host([data-theme-dark]) .page-row.active {
      background: color-mix(in srgb, var(--primary-color, #03a9f4) 18%, rgba(255, 255, 255, 0.08));
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--primary-color, #03a9f4) 42%, transparent),
        0 12px 28px rgba(0, 0, 0, 0.24);
    }

    :host([data-theme-dark]) .page-icon {
      background: color-mix(in srgb, var(--primary-color, #03a9f4) 20%, transparent);
    }

    :host([data-theme-dark]) .page-subtitle,
    :host([data-theme-dark]) .page-chevron {
      color: rgba(226, 232, 240, 0.54);
    }

    @media (prefers-reduced-motion: reduce) {
      .bar,
      .item,
      .standalone-menu,
      .pages-backdrop,
      .pages-sheet {
        transition-duration: 0.01ms !important;
      }
    }
  `, mobileNavStyles];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-bottom-nav': DwainsBottomNav;
  }
}

/** Zorg dat er precies één bottom-nav in de document body hangt en geef hem hass. */
export function ensureBottomNav(hass: any, settings?: DwainsDashboardSettings): void {
  if (!hass) return;
  let el = document.querySelector('dwains-dashboard-next-bottom-nav') as DwainsBottomNav | null;
  if (!el) {
    el = document.createElement('dwains-dashboard-next-bottom-nav') as DwainsBottomNav;
    document.body.appendChild(el);
  }
  // Onthoud het dashboard-segment waarop wij draaien (voor de zichtbaarheid).
  const seg = window.location.pathname.split('/')[1];
  el.dashSegment = seg && seg !== 'lovelace' ? seg : 'lovelace';
  // Before the shell sync below, so a ?dd_kiosk parameter is applied first.
  ensureWallTablet(hass, settings, el.dashSegment);
  ensureDoorbell(hass, settings, el.dashSegment);
  ensureHoliday(hass, settings, el.dashSegment);
  el.dashboardSettings = settings;
  el.hass = hass;
}

function _sameContext(a: object | undefined, b: object | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  return keysA.length === keysB.length &&
    keysA.every((key) => (a as Record<string, unknown>)[key] === (b as Record<string, unknown>)[key]);
}

// ---- Shell sync scheduling -------------------------------------------------
// Syncing the Home Assistant shell walks every shadow root on the page, so it
// must not run on every hass update. It runs when something that affects the
// shell changes, on navigation and settings changes, and otherwise at most once
// every few seconds as a safety net for Home Assistant re-rendering its shell.
const SHELL_REFRESH_MS = 5000;
const NATIVE_HEADER_ATTEMPTS = 14;
let _lastShellKey = '';
let _lastShellSyncAt = 0;
let _nativeHeaderTimer: number | undefined;
let _sidebarRetryTimer: number | undefined;
let _nativeHeaderHiddenOnAllWidths = false;

function _shellKey(hass: any, settings: DwainsDashboardSettings | undefined, dashSegment?: string): string {
  return [
    dashSegment || '',
    _currentDashboardSegment(),
    _isMobileViewport() ? 'mobile' : 'desktop',
    restrictNonAdminHaSidebar(hass, settings) ? 'restricted' : '',
    restrictNonAdminDashboardSettings(hass, settings) ? 'no-settings' : '',
    hass?.locale?.language || hass?.language || '',
    _isWallTabletShellActive(dashSegment) ? (wallTabletHaMenuPeek() ? 'wall-tablet-menu' : 'wall-tablet') : '',
  ].join('|');
}

function _syncHaShell(
  hass: any,
  settings: DwainsDashboardSettings | undefined,
  dashSegment?: string,
  force = false
): void {
  const key = _shellKey(hass, settings, dashSegment);
  const changed = force || key !== _lastShellKey;
  const now = Date.now();
  if (!changed && now - _lastShellSyncAt < SHELL_REFRESH_MS) return;
  _lastShellKey = key;
  _lastShellSyncAt = now;
  _applyHaSidebarRestriction(hass, settings, dashSegment);
  // Late-rendered headers only need the retry chain after a real change.
  _syncHaShellForBottomNav(dashSegment, changed);
  _injectSidebarSection(hass, settings, dashSegment, 0, changed);
}

/**
 * Verberg HA's eigen kopbalk op mobiel. HA bouwt die toolbar op verschillende
 * plekken afhankelijk van frontend-versie en dashboardtype, dus we injecteren
 * dezelfde style in meerdere shell shadow-roots in plaats van alleen hui-root.
 */
function _hideNativeHeaderOnMobile(attempt = 0): void {
  if (attempt === 0 && _nativeHeaderTimer !== undefined) {
    window.clearTimeout(_nativeHeaderTimer);
    _nativeHeaderTimer = undefined;
  }
  const roots = _nativeHeaderStyleRoots();
  const stillActive = document.documentElement.classList.contains(MOBILE_NAV_ACTIVE_CLASS) ||
    Boolean(document.body?.classList.contains(MOBILE_NAV_ACTIVE_CLASS));
  if (!stillActive) {
    _setNativeHeaderElementsHidden(false);
    return;
  }

  const activeClass = MOBILE_NAV_ACTIVE_CLASS;
  const headerSelectors = _nativeHeaderElementSelectors()
    .split(',')
    .map((selector) => selector.trim())
    .filter(Boolean);
  const hiddenHeaderSelectors = headerSelectors
    .flatMap((selector) => [
      `html.${activeClass} ${selector}`,
      `body.${activeClass} ${selector}`,
    ])
    .join(',\n      ');
  const shadowHiddenHeaderSelectors = headerSelectors
    .map((selector) => `:host-context(.${activeClass}) ${selector}`)
    .join(',\n      ');
  const shellSelectors = [
    'home-assistant',
    'home-assistant-main',
    'app-drawer-layout',
    'app-header-layout',
    'partial-panel-resolver',
    'ha-panel-lovelace',
    'ha-app-layout',
    'hui-root',
    '#view',
    '.view',
    'hui-view',
    'hui-sections-view',
    'hui-masonry-view',
  ];
  const collapsedShellSelectors = shellSelectors
    .flatMap((selector) => [
      `html.${activeClass} ${selector}`,
      `body.${activeClass} ${selector}`,
    ])
    .join(',\n      ');
  const shadowCollapsedShellSelectors = shellSelectors
    .map((selector) => `:host-context(.${activeClass}) ${selector}`)
    .join(',\n      ');

  const rules = `
      html.${activeClass},
      body.${activeClass} {
        overflow-x: hidden !important;
        /* Room the dashboard cards keep free for the bottom navigation. */
        --dd-next-bottom-nav-space: calc(84px + env(safe-area-inset-bottom, 0px));
      }

      html.${activeClass} dwains-dashboard-next-bottom-nav,
      body.${activeClass} dwains-dashboard-next-bottom-nav {
        display: block !important;
        position: static !important;
        inset: auto !important;
        width: 0 !important;
        height: 0 !important;
        min-width: 0 !important;
        min-height: 0 !important;
        max-width: 0 !important;
        max-height: 0 !important;
        overflow: visible !important;
        pointer-events: none !important;
        z-index: auto !important;
      }

      ${hiddenHeaderSelectors} {
        display: none !important;
        visibility: hidden !important;
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
        padding: 0 !important;
        margin: 0 !important;
        border: 0 !important;
      }

      ${shadowHiddenHeaderSelectors} {
        display: none !important;
        visibility: hidden !important;
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
        padding: 0 !important;
        margin: 0 !important;
        border: 0 !important;
      }

      ${collapsedShellSelectors} {
        --app-header-height: 0px !important;
        --header-height: 0px !important;
        --mdc-top-app-bar-row-height: 0px !important;
        padding-top: 0 !important;
        margin-top: 0 !important;
      }

      ${shadowCollapsedShellSelectors} {
        --app-header-height: 0px !important;
        --header-height: 0px !important;
        --mdc-top-app-bar-row-height: 0px !important;
        padding-top: 0 !important;
        margin-top: 0 !important;
      }
  `;
  // On mobile the bottom navigation replaces the header below the breakpoint;
  // a wall tablet hides the header on every screen width.
  const css = _nativeHeaderHiddenOnAllWidths ? rules : `@media (max-width: 768px) {${rules}}`;
  roots.forEach((root) => {
    const host = root instanceof Document ? root.head || root.documentElement : root;
    let style = root.querySelector(`#${HIDE_NATIVE_HEADER_STYLE_ID}`) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = HIDE_NATIVE_HEADER_STYLE_ID;
      host.appendChild(style);
    }
    if (style.textContent !== css) style.textContent = css;
  });
  _setNativeHeaderElementsHidden(true, roots);
  if (attempt < NATIVE_HEADER_ATTEMPTS) {
    _nativeHeaderTimer = window.setTimeout(() => _hideNativeHeaderOnMobile(attempt + 1), attempt < 4 ? 80 : 250);
  } else {
    _nativeHeaderTimer = undefined;
  }
}

const NATIVE_HEADER_SHELL_TAGS = new Set([
  'home-assistant',
  'home-assistant-main',
  'app-drawer-layout',
  'app-header-layout',
  'partial-panel-resolver',
  'ha-panel-lovelace',
  'hui-root',
  'ha-app-layout',
]);

function _nativeHeaderStyleRoots(): (Document | ShadowRoot)[] {
  // One walk over all shadow roots instead of one walk per shell tag.
  const roots = new Set<Document | ShadowRoot>([document]);
  _shadowHosts().forEach((el) => {
    if (el.shadowRoot && NATIVE_HEADER_SHELL_TAGS.has(el.localName)) roots.add(el.shadowRoot);
  });
  return Array.from(roots);
}

function _nativeHeaderElementSelectors(): string {
  return [
    'app-header',
    'app-toolbar',
    'mwc-top-app-bar',
    'ha-top-app-bar',
    'ha-menu-button',
    'ha-tabs',
    'ha-tab-group',
    '[role="tablist"]',
    '.header',
    '.toolbar',
    '.app-toolbar',
    '.top-app-bar',
    '.main-toolbar',
    '.header-toolbar',
    '.view-header',
    '.toolbar-items',
    '.action-items',
    '#toolbar',
    '#tabs',
  ].join(',');
}

function _setNativeHeaderElementsHidden(
  active: boolean,
  roots: (Document | ShadowRoot)[] = _nativeHeaderStyleRoots()
): void {
  const selector = _nativeHeaderElementSelectors();
  roots.forEach((root) => {
    root.querySelectorAll(selector).forEach((el) => {
      const element = el as HTMLElement;
      if (active) {
        if (!element.hasAttribute(HIDDEN_NATIVE_HEADER_ATTR)) {
          element.setAttribute(HIDDEN_NATIVE_HEADER_OLD_STYLE_ATTR, element.getAttribute('style') || '');
          element.setAttribute(HIDDEN_NATIVE_HEADER_ATTR, 'true');
        }
        element.style.setProperty('display', 'none', 'important');
        element.style.setProperty('visibility', 'hidden', 'important');
        element.style.setProperty('height', '0', 'important');
        element.style.setProperty('min-height', '0', 'important');
        element.style.setProperty('max-height', '0', 'important');
        element.style.setProperty('padding', '0', 'important');
        element.style.setProperty('margin', '0', 'important');
        element.style.setProperty('border', '0', 'important');
        element.style.setProperty('overflow', 'hidden', 'important');
        return;
      }

      if (!element.hasAttribute(HIDDEN_NATIVE_HEADER_ATTR)) return;
      const previousStyle = element.getAttribute(HIDDEN_NATIVE_HEADER_OLD_STYLE_ATTR) || '';
      if (previousStyle) {
        element.setAttribute('style', previousStyle);
      } else {
        element.removeAttribute('style');
      }
      element.removeAttribute(HIDDEN_NATIVE_HEADER_ATTR);
      element.removeAttribute(HIDDEN_NATIVE_HEADER_OLD_STYLE_ATTR);
    });
  });
}

/**
 * HA's mobiele zijmenu is een Web Awesome <wa-drawer placement="start"> (links).
 * We houden dit expliciet links, omdat DD Next nu een eigen bottom-nav heeft en
 * het hoofdmenu vanuit een losse linker knop opent.
 */
function _setDrawerPlacement(placement: 'start' | 'end'): void {
  // Only the sidebar drawer (home-assistant-main > ha-drawer > wa-drawer).
  // Home Assistant's own mobile bottom sheets are wa-drawers too and keep
  // their own placement.
  const main = _deepFind('home-assistant-main');
  const sidebar = main?.shadowRoot?.querySelector('ha-drawer');
  const wa = sidebar?.shadowRoot?.querySelector('wa-drawer');
  if (wa && wa.getAttribute('placement') !== placement) {
    wa.setAttribute('placement', placement);
  }
}

// ---- DD-sectie in het HA-zijmenu ------------------------------------------

let _sidebarObserver: MutationObserver | undefined;
let _sidebarSettings: DwainsDashboardSettings | undefined;
let _sidebarHass: any;
let _sidebarDashSegment: string | undefined;
let _sidebarMediaListenerAttached = false;

/** Navigeer (soft) naar een view-pad binnen het huidige dashboard. */
function _navigate(path: string): void {
  const seg = window.location.pathname.split('/')[1] || 'lovelace';
  window.history.pushState(null, '', `/${seg}/${path}`);
  const ev = new Event('location-changed', { bubbles: true, composed: true });
  (ev as any).detail = { replace: false };
  window.dispatchEvent(ev);
}

function _openDashboardSettingsPage(): void {
  if (window.location.pathname.split('/')[2] !== 'home') {
    _navigate('home');
  }

  const open = () => window.dispatchEvent(new CustomEvent('dwains-dashboard-next-open-settings'));
  open();
  window.setTimeout(open, 90);
  window.setTimeout(open, 240);
}

/** Sluit (toggle) het HA-zijmenu. */
function _closeSidebar(): void {
  const ev = new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true });
  (_deepFind('home-assistant-main') || document.querySelector('home-assistant'))?.dispatchEvent(ev);
}

function _currentDashboardSegment(): string {
  const segment = window.location.pathname.split('/')[1];
  return segment && segment !== 'lovelace' ? segment : 'lovelace';
}

function _isOnDashboard(dashSegment?: string): boolean {
  return Boolean(dashSegment && _currentDashboardSegment() === dashSegment);
}

function _isMobileViewport(): boolean {
  return window.matchMedia(MOBILE_NAV_QUERY).matches;
}

function _isMobileNavActive(dashSegment?: string): boolean {
  return _isOnDashboard(dashSegment) && _isMobileViewport();
}

/** Wall tablet mode is on for this device and the dashboard is shown. */
function _isWallTabletShellActive(dashSegment?: string): boolean {
  return Boolean(dashSegment) && _isOnDashboard(dashSegment) && isWallTabletEnabled(dashSegment!);
}

function _syncHaShellForBottomNav(dashSegment?: string, withRetries = true): void {
  const mobileNavActive = _isMobileNavActive(dashSegment);
  const wallTablet = _isWallTabletShellActive(dashSegment);
  // The bottom navigation replaces the header on mobile, and on every screen
  // width in wall tablet mode.
  const active = mobileNavActive || wallTablet;
  _nativeHeaderHiddenOnAllWidths = wallTablet;
  document.documentElement.classList.toggle(MOBILE_NAV_ACTIVE_CLASS, active);
  document.body?.classList.toggle(MOBILE_NAV_ACTIVE_CLASS, active);
  if (active) {
    _hideNativeHeaderOnMobile(withRetries ? 0 : NATIVE_HEADER_ATTEMPTS);
  } else {
    _setNativeHeaderElementsHidden(false);
  }
  _setDrawerPlacement('start');
  if (!mobileNavActive) {
    _removeSidebarSection();
  }
}

function _removeSidebarSection(): void {
  const sidebar = _deepFind('ha-sidebar');
  sidebar?.shadowRoot?.querySelector('#dd-sidebar-section')?.remove();
}

function _isSidebarBottomItem(el: Element): boolean {
  const href = (el.getAttribute('href') || '').toLowerCase();
  const text = (el.textContent || '').trim().toLowerCase();
  return (
    href.includes('/config') ||
    href.includes('/profile') ||
    href.includes('/notifications') ||
    text === 'settings' ||
    text === 'instellingen' ||
    text === 'notifications' ||
    text === 'meldingen'
  );
}

function _findSidebarBottomAnchor(sr: ShadowRoot): Element | null {
  const candidates = Array.from(
    sr.querySelectorAll(
      [
        'a[href]',
        'ha-sidebar-item',
        'ha-md-list-item',
        'mwc-list-item',
        'paper-item',
        'paper-icon-item',
        '[role="listitem"]',
        '[role="option"]',
      ].join(',')
    )
  );
  return candidates.find((el) => !el.closest('#dd-sidebar-section') && _isSidebarBottomItem(el)) || null;
}

function _findSidebarDefaultParent(sr: ShadowRoot): Element | ShadowRoot {
  return (
    sr.querySelector('.menu') ||
    sr.querySelector('.items') ||
    sr.querySelector('ha-md-list') ||
    sr.querySelector('mwc-list') ||
    sr.querySelector('paper-listbox') ||
    sr.querySelector('nav') ||
    sr
  );
}

function _isSidebarFooterGroup(el: Element): boolean {
  const children = Array.from(el.children).filter((child) => child.id !== 'dd-sidebar-section');
  const bottomItems = children.filter((child) => _isSidebarBottomItem(child)).length;
  const className = typeof el.className === 'string' ? el.className.toLowerCase() : '';
  return (
    bottomItems > 0 &&
    (children.length <= 6 || className.includes('footer') || className.includes('bottom') || className.includes('profile'))
  );
}

function _insertSidebarSection(sr: ShadowRoot, wrap: HTMLElement): void {
  const anchor = _findSidebarBottomAnchor(sr);
  if (anchor?.parentElement) {
    const footerGroup = anchor.parentElement;
    if (_isSidebarFooterGroup(footerGroup) && footerGroup.parentElement) {
      footerGroup.parentElement.insertBefore(wrap, footerGroup);
      return;
    }
    anchor.parentElement.insertBefore(wrap, anchor);
    return;
  }
  const parent = _findSidebarDefaultParent(sr);
  parent.appendChild(wrap);
}

/** (Her)bouw de DD-sectie in de sidebar-shadow (alleen mobiel). */
function _buildSidebarSection(
  sidebar: Element,
  hass: any,
  settings?: DwainsDashboardSettings,
  dashSegment?: string
): void {
  const sr = sidebar.shadowRoot;
  if (!sr) return;
  const existing = sr.querySelector('#dd-sidebar-section');
  // Alleen wanneer de DD mobiele/tablet bottom-nav actief is. Op andere dashboards
  // en op desktop moet HA's sidebar volledig standaard blijven.
  if (!_isMobileNavActive(dashSegment)) {
    existing?.remove();
    return;
  }
  existing?.remove();

  const t = (k: string) => ddLocalize(hass, k);
  const haMenuRestricted = restrictNonAdminHaSidebar(hass, settings);
  const dashboardEditingRestricted = restrictNonAdminDashboardSettings(hass, settings);
  const wrap = document.createElement('div');
  wrap.id = 'dd-sidebar-section';

  const style = document.createElement('style');
  style.textContent = `
    #dd-sidebar-section {
      margin: 10px 8px;
      padding: 10px;
      border-radius: 16px;
      border: 1px solid rgba(var(--rgb-primary-color, 3, 169, 244), .16);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), .07);
      box-sizing: border-box;
    }
    #dd-sidebar-section .dd-h {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: .06em;
      color: var(--secondary-text-color);
      padding: 2px 4px 8px;
    }
    #dd-sidebar-section .dd-item {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 44px;
      padding: 8px 10px;
      border-radius: 12px;
      cursor: pointer;
      color: var(--sidebar-text-color, var(--primary-text-color));
      background: var(--card-background-color, white);
      box-sizing: border-box;
    }
    #dd-sidebar-section .dd-item + .dd-item {
      margin-top: 6px;
    }
    #dd-sidebar-section .dd-item:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), .14);
    }
    #dd-sidebar-section .dd-item ha-icon {
      color: var(--primary-color);
      --mdc-icon-size: 22px;
    }
    #dd-sidebar-section .dd-item span {
      font-size: 14px;
      font-weight: 500;
    }
  `;
  wrap.appendChild(style);

  const heading = document.createElement('div');
  heading.className = 'dd-h';
  heading.textContent = t('sidebar.section_title');
  wrap.appendChild(heading);

  const mkItem = (icon: string, label: string, onClick: () => void) => {
    const item = document.createElement('div');
    item.className = 'dd-item';
    item.setAttribute('role', 'button');
    const ic = document.createElement('ha-icon');
    ic.setAttribute('icon', icon);
    item.appendChild(ic);
    const sp = document.createElement('span');
    sp.textContent = label;
    item.appendChild(sp);
    item.addEventListener('click', onClick);
    return item;
  };

  if (haMenuRestricted) {
    wrap.appendChild(
      mkItem('mdi:account-cog', 'Profile settings', () => {
        _closeSidebar();
        openHomeAssistantProfile();
      })
    );
    _insertSidebarSection(sr, wrap);
    return;
  }

  if (!dashboardEditingRestricted) {
    wrap.appendChild(
      mkItem('mdi:cog', t('sidebar.dashboard_settings'), () => {
        _closeSidebar();
        _openDashboardSettingsPage();
      })
    );
    wrap.appendChild(
      mkItem('mdi:puzzle-plus-outline', t('sidebar.add_blueprint'), () => {
        _closeSidebar();
        _navigate('add-blueprint');
      })
    );
  } else {
    wrap.appendChild(
      mkItem('mdi:account-cog', 'Profile settings', () => {
        _closeSidebar();
        openHomeAssistantProfile();
      })
    );
  }

  _insertSidebarSection(sr, wrap);
}

function _applyHaSidebarRestriction(
  hass: any,
  settings?: DwainsDashboardSettings,
  dashSegment?: string
): void {
  const currentSegment = window.location.pathname.split('/')[1] || 'lovelace';
  const onDashboard = !dashSegment || currentSegment === dashSegment;
  // Wall tablet mode hides the sidebar too, unless it was opened from the wall tablet menu.
  const wallTabletHidesSidebar = _isWallTabletShellActive(dashSegment) && !wallTabletHaMenuPeek();
  const active = (onDashboard && restrictNonAdminHaSidebar(hass, settings)) || wallTabletHidesSidebar;
  const drawerVars = `
    --app-drawer-width: 0px !important;
    --mdc-drawer-width: 0px !important;
    --drawer-width: 0px !important;
    --ha-sidebar-width: 0px !important;
    --sidebar-width: 0px !important;
  `;
  const documentCss = `
    html.dd-ha-sidebar-restricted,
    body.dd-ha-sidebar-restricted,
    body.dd-ha-sidebar-restricted home-assistant,
    body.dd-ha-sidebar-restricted home-assistant-main {
      ${drawerVars}
    }

    body.dd-ha-sidebar-restricted ha-sidebar,
    body.dd-ha-sidebar-restricted app-drawer,
    body.dd-ha-sidebar-restricted #drawer,
    body.dd-ha-sidebar-restricted .drawer {
      display: none !important;
      visibility: hidden !important;
      width: 0 !important;
      min-width: 0 !important;
      max-width: 0 !important;
      flex: 0 0 0 !important;
    }

    body.dd-ha-sidebar-restricted app-drawer-layout,
    body.dd-ha-sidebar-restricted home-assistant-main {
      margin-left: 0 !important;
      padding-left: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      max-width: none !important;
    }
  `;
  const shadowCss = `
    :host {
      ${drawerVars}
    }

    ha-sidebar,
    app-drawer,
    #drawer,
    .drawer {
      display: none !important;
      visibility: hidden !important;
      width: 0 !important;
      min-width: 0 !important;
      max-width: 0 !important;
      flex: 0 0 0 !important;
    }

    app-drawer-layout,
    #layout,
    #main,
    main,
    .content,
    .main,
    .panel,
    [main],
    [slot="main"],
    partial-panel-resolver,
    ha-panel-lovelace {
      ${drawerVars}
      margin-left: 0 !important;
      padding-left: 0 !important;
      left: 0 !important;
      width: 100% !important;
      max-width: none !important;
    }
  `;

  document.documentElement.classList.toggle('dd-ha-sidebar-restricted', active);
  document.body?.classList.toggle('dd-ha-sidebar-restricted', active);

  const apply = (root: Document | ShadowRoot, cssText: string) => {
    let style = root.querySelector('#dd-restrict-ha-sidebar') as HTMLStyleElement | null;
    const styleHost = root instanceof Document ? root.head || root.documentElement : root;
    if (!active) {
      style?.remove();
      return;
    }
    if (!style) {
      style = document.createElement('style');
      style.id = 'dd-restrict-ha-sidebar';
      styleHost.appendChild(style);
    }
    if (style.textContent !== cssText) style.textContent = cssText;
  };

  apply(document, documentCss);
  const homeAssistant = document.querySelector('home-assistant') as HTMLElement | null;
  const main = _deepFind('home-assistant-main');
  const drawerLayout = _deepFind('app-drawer-layout');
  const roots = new Set<ShadowRoot>();
  [homeAssistant?.shadowRoot, main?.shadowRoot, drawerLayout?.shadowRoot].forEach((root) => {
    if (root) roots.add(root);
  });
  roots.forEach((root) => apply(root, shadowCss));
}

/**
 * Injecteer de DD-sectie in het HA-zijmenu (ha-sidebar). Een
 * MutationObserver herstelt de sectie als HA bij een re-render z'n shadow
 * opnieuw opbouwt. Best-effort: lukt het niet, dan blijft de sidebar standaard.
 */
function _injectSidebarSection(
  hass: any,
  settings?: DwainsDashboardSettings,
  dashSegment?: string,
  attempt = 0,
  rebuild = true
): void {
  _sidebarHass = hass;
  _sidebarSettings = settings;
  _sidebarDashSegment = dashSegment;
  if (attempt === 0 && _sidebarRetryTimer !== undefined) {
    window.clearTimeout(_sidebarRetryTimer);
    _sidebarRetryTimer = undefined;
  }
  if (!_isMobileNavActive(dashSegment)) {
    _removeSidebarSection();
    return;
  }

  const sidebar = _deepFind('ha-sidebar');
  if (!sidebar || !sidebar.shadowRoot) {
    if (attempt < 25) {
      _sidebarRetryTimer = window.setTimeout(
        () => _injectSidebarSection(hass, settings, dashSegment, attempt + 1, rebuild),
        300
      );
    }
    return;
  }
  // Only rebuild when something changed or the section went missing.
  if (rebuild || !sidebar.shadowRoot.querySelector('#dd-sidebar-section')) {
    _buildSidebarSection(sidebar, hass, settings, dashSegment);
  }
  if (!_sidebarObserver) {
    _sidebarObserver = new MutationObserver(() => {
      const sb = sidebar.isConnected ? sidebar : _deepFind('ha-sidebar');
      if (sb?.shadowRoot && !sb.shadowRoot.querySelector('#dd-sidebar-section')) {
        _buildSidebarSection(sb, _sidebarHass, _sidebarSettings, _sidebarDashSegment);
      }
    });
    _sidebarObserver.observe(sidebar.shadowRoot, { childList: true, subtree: true });
  }

  if (!_sidebarMediaListenerAttached) {
    _sidebarMediaListenerAttached = true;
    // Bij wisselen mobiel/desktop opnieuw evalueren (toevoegen of verwijderen).
    window.matchMedia(MOBILE_NAV_QUERY).addEventListener('change', () => {
      _syncHaShell(_sidebarHass, _sidebarSettings, _sidebarDashSegment, true);
    });
  }
}

/** Zoek het eerste element met de gegeven tag, dwars door shadow-roots heen. */
function _deepFind(tag: string): Element | null {
  const seen = new Set<Element>();
  const queue: (Document | ShadowRoot)[] = [document];
  while (queue.length) {
    const root = queue.shift()!;
    const direct = root.querySelector(tag);
    if (direct) return direct;
    root.querySelectorAll('*').forEach((el) => {
      const sr = (el as Element).shadowRoot;
      if (sr && !seen.has(el)) {
        seen.add(el);
        queue.push(sr);
      }
    });
  }
  return null;
}

/** Alle elementen met een shadow root, dwars door shadow-roots heen, in één walk. */
function _shadowHosts(): Element[] {
  const hosts: Element[] = [];
  const queue: (Document | ShadowRoot)[] = [document];
  while (queue.length) {
    const root = queue.shift()!;
    root.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) {
        hosts.push(el);
        queue.push(el.shadowRoot);
      }
    });
  }
  return hosts;
}
