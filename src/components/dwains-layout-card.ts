import { LitElement, html, PropertyValues, TemplateResult, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ref } from 'lit/directives/ref.js';
import { styleMap } from 'lit/directives/style-map.js';
import { live } from 'lit/directives/live.js';
import memoizeOne from 'memoize-one';

import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import type { DwainsDashboardConfig, AreaConfig, EntityCardSurface, EntityConfig, AreaData, EntitiesDisplay, HomeCustomCard, HomeInformationCardKey, LovelaceCardConfig, HomeSectionKey, MasterActionConfirmationDomain } from '../types/strategy';
import { getAreaData, clearAreaDataCache } from '../utils/area';
import { AreaEntityResolver } from '../utils/area-entity-resolver';
import { AIR_SENSOR_METRICS, createAirAdviceCache, homeAirAdvice, isAirAdviceStateChange, type AirAdviceAction, type RoomAirAdvice } from '../utils/air-advice';
import { airAdviceStyles } from './styles/air-advice-styles';
import { ManagedSubscription } from '../utils/managed-subscription';
import { updateStoredDashboardStrategy } from '../utils/dashboard-config-store';
import {
  applyDashboardSettingsDraft,
  createDashboardSettingsDraft,
  DashboardSettingsConflict,
  persistableConfig,
  settingsEditorConfig,
  withLiveData,
  type DashboardSettingsDraft,
} from '../utils/dashboard-config';
import { getAreaHiddenEntityIdSet, getStatusExcludedEntityIdSet } from '../utils/entity-lookups';
import { isLowBattery } from '../utils/device-overview';
import { isEntityVisibleInArea } from '../utils/entity-visibility';
import { currentPeriod, prioritize, readPersonalHome, personalHomeKey, checkKind,
  HOME_PREFERENCES_CHANGED,
  type PersonalHome, type Routine, type Period } from '../utils/personal-home';
import { smartHomeStyles } from './styles/smart-home-styles';
import { formatClock, msUntilNextMinute, resolveClockTimeZone } from '../utils/clock';
import { isEntityActionAvailable, isHiddenAsUnavailable, splitHiddenUnavailableEntities } from '../utils/entity-availability';
import { coverSupportsCommand, DeviceCommands, roomDeviceCommand, supportsDeviceCommand, type DeviceCommand } from '../utils/device-commands';
import {
  getAreaConfigMap,
  getDeviceConfigMap,
  getEntityConfigMap,
  getHiddenPersonIdSet,
  getViewerHiddenAreaIdSet,
  isHiddenForViewer,
  resolveStatusEntityAreaId,
  visibleAreasDisplay,
} from '../utils/entity-lookups';
import { getDomainStates } from '../utils/state-index';
import {
  hasRelevantStateChange,
  hassChangedOutsideStates,
  isHomeRelevantStateChange,
  isUpdateEntityStateChange,
} from '../utils/state-relevance';
import { getAreaIcon, getDeviceClassIcon, getDomainColor, getDomainIcon } from '../utils/icons';
import { getStatusDomains, type DomainCount as StatusDomainCount } from '../utils/header-status-domains';
import { applyStatusUrgency, statusColor } from '../utils/status-urgency';
import {
  MOBILE_AREA_BADGE_LIMIT,
  SIDEBAR_AREA_BADGE_MAX,
  getAreaStatusBadges,
  limitAreaStatusBadges,
  sidebarAreaBadgeLimit,
  sidebarAreaBadgeLimits,
  type AreaStatusBadge,
} from '../utils/area-status-badges';
import { getDeviceClassName, getDomainName } from '../utils/domain-names';
import { filterHiddenDeviceEntities } from '../utils/device-admission';
import { findReplacementAssignment, resolveEntityCardConfig } from '../utils/blueprint-replacements';
import { entityCardReplacement } from '../utils/entity-card-replacements';
import { restrictNonAdminDashboardSettings } from '../utils/security';
import { configForViewer } from '../utils/viewer-access';
import {
  areaEntityDeviceLabel,
  areaGroupOrderIndex,
  getAreaEntityGroupKey,
  groupAreaCovers,
  migrateAreaCardPlacement,
  overflowingUngroupedCustomCards,
  resolveAreaGroupEntityOrder,
  selectAreaCovers,
  sortAreas,
  AREA_COVER_GROUPS,
  type AreaCoverGroup,
} from '../utils/area-entities';
import { registryEntityDisplayName } from '../utils/entity-names';
import { tileTapToggles } from '../utils/tile-tap';
import { tileActiveClass, tileLightsUp } from '../utils/tile-style';
import { ENTITY_GUARD_CHANGED_EVENT, confirmGate, entityGuard, groupNeedsConfirmation, unlockedEntityIds } from '../utils/entity-guard';
import { CHILD_LOCK_HOLD_MS, isChildLockAvailable, isChildLocked, setChildLocked } from '../utils/child-lock';
import { activeNotices, dismissNotice, normalizeNotices, noticeOccurrence, readDismissedNotices, type ActiveNotice } from '../utils/notices';
import { chosenCalendars } from '../utils/agenda';
import { SENSOR_HISTORY_EVENT, SPARKLINE_HEIGHT, SPARKLINE_WIDTH, hasSensorGraph, sensorSparkline } from '../utils/sensor-history';
import { applySetup, canStoreSetup, isFreshDashboard, type SetupChoices } from '../utils/setup';
import { tileTap } from '../utils/tile-tap-directive';
import { tileSurfaceStyles } from './styles/tile-surface-styles';
import { tileActiveStyles } from './styles/tile-active-styles';
import { homeExtrasStyles } from './styles/home-extras-styles';
import { areaPageEntities } from '../utils/area-energy-sensors';
import { mergeReorderedSubset } from '../utils/list-order';
import { DASHBOARD_NAVIGATION_REQUEST_EVENT, navigateHomeAssistant, openHomeAssistantProfile } from '../utils/navigation';
import { syncHassDarkThemeAttribute } from '../utils/theme';
import { HOME_INFORMATION_CARD_META, HOME_SECTION_META, normalizeHiddenHomeInformationCards, normalizeHomeSectionsOrder, resolveHiddenHomeSections } from '../utils/home-sections';
import { buildHousePowerUsage, type HousePowerUsageSummary } from '../utils/power-usage';
import { getEnergyPowerConfig, subscribeEnergyPowerConfig, type EnergyPowerConfig } from '../utils/energy-prefs';
import { powerSensorCountLabel, roomActionNeedsConfirmation } from '../utils/home-information';
import { normalizeHomeScenes, resolveHomeSceneItems, type HomeSceneItem } from '../utils/home-scenes';
import { formatEntityStateWithUnit, formatValueWithUnit } from '../utils/unit-format';
import { showDomainEntitiesDialog } from './utils/show-domain-entities-dialog';
import { showHousePowerDialog } from './utils/show-house-power-dialog';
import { loadLater } from './utils/load-later';
import type { EditorHost, LayoutEditor } from './layout-editor';
import { rememberSettingsPage } from '../utils/settings-page-memory';
import { arrangeTodos, isWideTile, normalizeHomeInformationOrder } from '../utils/home-edit';
import type { HomeDialogParams, HomeShortcut } from './dwains-home-dialog';
import { showCalendarDialog, showSetupDialog, showWeatherDialog, showHomeDialog } from './utils/show-dialogs';
import './dwains-today-card';
import { showCardEditorDialog } from './utils/show-card-editor-dialog';
import { layoutCardStyles } from './styles/layout-card-styles';
import { layoutControlsStyles } from './styles/layout-controls-styles';
import { pageHeaderStyles } from './styles/page-header-styles';
import { TRANSLATIONS_LOADED_EVENT } from '../i18n';

// The settings editor is large and only needed on the settings page.
const loadStrategyEditor = () => import('./dwains-dashboard-strategy-editor');
import { ensureBottomNav } from './dwains-bottom-nav';
import './utils/dd-card-host';
import { cardGuardStyles, isCardGuarded, renderCardGuard } from './utils/card-guard';
import './utils/dd-tile-host';
import { fireEvent } from './utils/fire-event';
import { closeConfirmDialog, showConfirmDialog } from './utils/confirm-dialog';
import { ddLocale, ddLocalize, ddLocalizePlural } from '../utils/localize';
import { getCollator, getRelativeTimeFormat } from '../utils/intl-cache';
import {
  masterActionConfirmationEnabled,
  normalizeMasterActionConfirmationDomain,
} from '../utils/master-action-confirmations';
import { getEntityRegistry } from '../utils/entity-registry';
import { pickAreaThermostatEntityId } from '../utils/thermostat';
import './dwains-area-thermostat';
import {
  isNowPlayingPlayerVisible,
  isNowPlayingRelevantStateChange,
  isNowPlayingShownOn,
  nowPlayingRoomName,
  pickNowPlayingEntityIds,
} from '../utils/now-playing';
import type { NowPlayingPlayer } from './dwains-now-playing-bar';
import './dwains-now-playing-bar';
import { WALL_TABLET_CHANGED_EVENT, WALL_TABLET_RESET_EVENT, dashboardSegmentFromPath } from '../utils/wall-tablet';

// Use DomainCount from header-status-domains utility
type DomainCount = StatusDomainCount;
type DwainsSelectedView = 'home' | 'area' | 'settings';
type PictureTextTone = 'light' | 'dark';
const SIDEBAR_WIDTH_STORAGE_KEY = 'dd-next-area-sidebar-width';
const SIDEBAR_COLLAPSED_STORAGE_KEY = 'dd-next-area-sidebar-collapsed';
const AREA_FAVORITES_COLLAPSED_STORAGE_KEY = 'dd-next-area-favorites-collapsed';
/** Hold an empty place on Home this long to start editing. */
const EDIT_HOLD_MS = 650;
const EDIT_HOLD_SLOP_PX = 10;
const SETTINGS_AFTER_SAVE_MS = 1200;
/** Saving the edit mode is tried again after these pauses. */
const EDIT_SAVE_RETRIES_MS = [1500, 5000];

/** Errors of the websocket are objects with a message. */
function errorText(error: unknown): string {
  return String((error as { message?: unknown } | undefined)?.message || error);
}
const OPTIMISTIC_ENTITY_STATE_TTL = 5000;
// Update the clock just after the minute changes.
const CLOCK_TICK_MARGIN_MS = 50;
const SIDEBAR_DEFAULT_WIDTH = 250;
const SIDEBAR_MIN_WIDTH = 240;
const SIDEBAR_MAX_WIDTH = 660;
const SIDEBAR_COLLAPSE_THRESHOLD = 96;
const AREA_HEADER_STICK_SCROLL = 76;
const AREA_HEADER_UNSTICK_SCROLL = 38;
const AREA_HEADER_REVEAL_SCROLL = 88;
const MOBILE_INITIAL_HOME_AREAS = 12;
const MOBILE_INITIAL_ENTITY_GROUPS = 4;
const MOBILE_INITIAL_ENTITY_CARDS = 12;
// How long a scene or script chip shows its success state after a tap.
const HOME_SCENE_SUCCESS_MS = 1500;
const ICON_ARROW_LEFT = 'M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z';

interface PersistentNotification {
  notification_id: string;
  title?: string | null;
  message: string;
  created_at?: string;
}

interface MobileEntityGroup {
  key: string;
  name: string;
  icon: string;
  entities: EntityConfig[];
}

interface HousePowerRoom {
  areaId: string;
  name: string;
  icon: string;
  watts: number;
  formatted: string;
  percentage: number;
}

interface HousePowerUsage {
  totalWatts: number;
  formattedTotal: string;
  sensorCount: number;
  /** Basis of the total and whether only the devices in the energy settings count (see HousePowerUsageSummary). */
  basis: HousePowerUsageSummary['basis'];
  energySettingsDevicesOnly: boolean;
  rooms: HousePowerRoom[];
}

interface HouseClimateMetric {
  kind: 'temperature' | 'humidity';
  label: string;
  value: string;
  count: number;
  icon: string;
  color: string;
  entityIds: string[];
  /** Room of each sensor (the area that uses it as temperature or humidity sensor). */
  entityAreas: Record<string, string>;
}

interface HouseClimateValue {
  value: number;
  unit: string;
  entityId: string;
  areaId: string;
}

interface HouseClimateSummary {
  sensorCount: number;
  metrics: HouseClimateMetric[];
}

type HouseClimateScope = 'indoor' | 'outdoor';

interface HomeAreaCamera {
  areaId: string;
  areaName: string;
  areaIcon: string;
  entityId: string;
  name: string;
  state: string;
  imageUrl?: string;
}

type HomeSummaryKey = 'repairs' | 'updates' | 'discovered';

interface HomeSummaryCard {
  key: HomeSummaryKey;
  label: string;
  subtitle: string;
  icon: string;
  color: string;
  count: number;
  path: string;
}

interface NormalizedAreaCustomCard {
  id: string;
  placement: string;
  card: any;
}

interface OptimisticEntityState {
  state: string;
  expiresAt: number;
}

// Native Home Assistant tabs can unmount this card. Keep the draft in this
// browser tab so reopening settings can resume it without writing to HA.
const settingsDrafts = new Map<string, DashboardSettingsDraft>();

@customElement('dwains-dashboard-next-layout-card')
export class DwainsLayoutCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public config!: DwainsDashboardConfig;

  private _waitingForHaMarkdown = false;

  private _t = (key: string, vars?: Record<string, string | number>) =>
    ddLocalize(this.hass, key, vars);

  private _tp = (key: string, count: number, vars?: Record<string, string | number>) =>
    ddLocalizePlural(this.hass, key, count, vars);

  @state() private _selectedArea: string | null = null;
  @state() private _selectedView: DwainsSelectedView | null = null;
  @state() private _isMobile = false;
  @state() private _headerExpanded = false;
  @state() private _headerCompact = false;
  @state() private _headerStatusCanScrollLeft = false;
  @state() private _headerStatusCanScrollRight = false;
  /** Badges per sidebar area, see sidebarAreaBadgeLimits(). Empty until measured. */
  @state() private _sidebarBadgeLimits: number[] = [];
  private _favoritesRenderVersion = 0;
  @state() private _currentTime = '';
  @state() private _currentDate = '';
  @state() private _mobileNavOpen = false;
  private _mobileNavOpener?: HTMLElement;
  @state() private _editMode = false;
  @state() private _notificationsOpen = false;
  private _notificationsOpener?: HTMLElement;
  @state() private _persistentNotifications: PersistentNotification[] = [];
  @state() private _notificationsLoading = false;
  @state() private _notificationsError = '';
  @state() private _areaHeaderStuck = false;
  @state() private _areaHeaderRevealed = false;
  @state() private _mobileEntityLayout: 'rail' | 'grid' = 'rail';
  // Collapsed room groups as `${areaId}:${groupKey}`. Kept in memory only.
  @state() private _collapsedAreaGroups: ReadonlySet<string> = new Set();
  @state() private _mobileHomeAreasLayout: 'rail' | 'grid' = 'rail';
  @state() private _mobileHomeDevicesLayout: 'rail' | 'grid' = 'rail';
  @state() private _mobileHomeFavoritesLayout: 'rail' | 'grid' = 'rail';
  @state() private _mobileHomeCamerasLayout: 'rail' | 'grid' = 'rail';
  @state() private _mobileHomeScenesLayout: 'rail' | 'grid' = 'rail';
  /** Scene and script chips that are running their service call or show success. */
  @state() private _homeSceneFeedback: Record<string, 'pending' | 'success'> = {};
  /** Read out by screen readers after a scene or script was started. */
  @state() private _homeSceneAnnouncement = '';
  @state() private _areaSidebarWidth = SIDEBAR_DEFAULT_WIDTH;
  @state() private _areaSidebarCollapsed = false;
  private _compactSidebar = false;
  private _widthObserver?: ResizeObserver;
  @state() private _areaFavoritesCollapsed = false;
  @state() private _isResizingSidebar = false;
  @state() private _repairsIssueCount = 0;
  @state() private _discoveredDeviceCount = 0;
  @state() private _suggestedFavoriteEntities: string[] = [];
  /** Renders the edit mode; loaded and made when editing starts. */
  private _editor?: LayoutEditor;
  private _editorLoading = false;
  /** What was there when editing started: to store only what changed, and to go back with Cancel. */
  private _editStart?: DwainsDashboardConfig;
  /** The dashboard that is edited. When it is left, the address is already the one of the next page. */
  private _editUrlPath: string | undefined;
  private _editorModule?: typeof import('./layout-editor');
  private _editHoldTimer?: number;
  @state() private _optimisticEntityStates: Record<string, OptimisticEntityState> = {};
  private readonly _deviceCommands = new DeviceCommands(() => this.requestUpdate());
  private _pendingAreaLightActions = new Set<string>();
  @state() private _pendingAreaCoverActions = new Set<string>();
  @state() private _renderAllMobileHomeAreas = false;
  @state() private _renderAllMobileAreaEntities = false;
  @state() private _settingsDirty = false;
  @state() private _settingsSavePending = false;
  // Open page inside the settings editor, and a short "saved" note for device settings.
  @state() private _settingsSubPage = 'overview';
  @state() private _deviceSettingsJustSaved = false;
  private _deviceSettingsSavedTimer?: number;
  @state() private _settingsSaveError = '';

  // Performance: Home Assistant sets `hass` on every state change of any
  // entity. Derived data is cached on the identity of its inputs, so it is
  // computed at most once per hass object and config.
  private _areaResolver = new AreaEntityResolver();
  private _hostedCards?: Element[];
  private _clockTimer?: number;
  private _resizeObserver?: ResizeObserver;
  // The header status row: its size and the size of its chips are observed,
  // so overflow is only measured when one of them changes or on scroll.
  private _headerStatusScrollEl?: HTMLElement;
  private _headerStatusResizeObserver?: ResizeObserver;
  private _headerStatusScrollRaf?: number;
  // The sidebar area list is measured when its size changes, not per render.
  private _sidebarListEl?: HTMLElement;
  private _sidebarListResizeObserver?: ResizeObserver;
  private _persistentNotificationsSubscription = new ManagedSubscription();
  private _persistentNotificationsLoaded = false;
  private _homeSummariesLoaded = false;
  private _homeSummariesRefreshInterval?: number;
  private _favoriteSuggestionsLoaded = false;
  private _favoriteSuggestionsLoading = false;
  private _homeSceneFeedbackTimers = new Map<string, number>();
  private _areaHeaderScrollRaf?: number;
  private _pendingAreaScrollTop = 0;
  private _optimisticCleanupTimer?: number;
  private _lastAreaScrollTop = 0;
  private _areaScrollUpDistance = 0;
  private _pictureContrastCache = new Map<string, PictureTextTone>();
  private _sidebarResizePointerId?: number;
  private _areaSidebarScrollTop = 0;
  private _areaSidebarRestoreRaf?: number;
  private _progressiveRenderCancel?: () => void;
  private _settingsBaseline?: Record<string, unknown>;
  private _pendingSettingsDraft?: DashboardSettingsDraft;
  private _settingsEditorInitialized = false;
  /** Notices that were dismissed on this device. */
  private _dismissedNotices: ReadonlySet<string> = readDismissedNotices();
  /** The lock button is being held. */
  @state() private _childLockHolding = false;
  private _childLockTimer?: number;
  /** The first-run setup was opened by itself in this session. */
  private _setupOffered = false;

  // Debounce timers
  private _updateDebounceTimer?: number;

  // Required by Home Assistant
  setConfig(config: DwainsDashboardConfig) {
    if (!config) {
      throw new Error('Invalid configuration');
    }
    // While editing, the changes that are not stored yet stay.
    this.config = this._editMode && this.config ? withLiveData(this.config, config) : config;

    // Set initial view — herstel evt. de area uit de URL (?dd_area=...)
    if (!this._selectedView) {
      const urlArea = this._getUrlArea();
      if (urlArea && config.areas?.some(a => a.area_id === urlArea)) {
        this._selectedArea = urlArea;
        this._selectedView = 'area';
      } else {
        this._selectedView = 'home';
      }
    }
  }

  private _getUrlArea(): string | null {
    try {
      return new URL(window.location.href).searchParams.get('dd_area');
    } catch {
      return null;
    }
  }

  private _updateUrlArea(areaId: string | null) {
    try {
      const url = new URL(window.location.href);
      if (areaId) url.searchParams.set('dd_area', areaId);
      else url.searchParams.delete('dd_area');
      window.history.replaceState(window.history.state, '', url.toString());
    } catch {
      /* negeer */
    }
  }

  private _syncBottomNavAreaContext(): void {
    const area = this.config?.areas?.find(a => a.area_id === this._selectedArea);
    const settingsSelected = this._selectedView === 'settings';
    window.dispatchEvent(new CustomEvent('dwains-dashboard-next-area-context-changed', {
      detail: {
        areaId: this._selectedView === 'area' ? this._selectedArea : null,
        icon: settingsSelected ? 'mdi:cog-outline' : area ? getAreaIcon(area) : 'mdi:home',
        name: settingsSelected ? this._t('sidebar.dashboard_settings') : area?.name || this._t('sidebar.home'),
        view: this._selectedView || 'home',
        open: this._mobileNavOpen,
      },
    }));
  }

  private _canManageDashboard(): boolean {
    return !restrictNonAdminDashboardSettings(this.hass, this.config?.settings) && !this._childLocked();
  }

  // ---- Child lock and second tap -------------------------------------------

  private _dashSegment(): string {
    return dashboardSegmentFromPath(window.location.pathname);
  }

  private _childLocked(): boolean {
    return isChildLocked(this._dashSegment());
  }

  /**
   * Whether an entity may be controlled now. A locked entity says so, and an
   * entity that asks first waits for a second tap on the same control.
   */
  private _mayControl(entityId: string, action = ''): boolean {
    const guard = entityGuard(this.config?.settings, entityId, this._childLocked(), this.hass?.states);
    if (guard === 'none') return true;
    if (guard === 'locked') {
      this._showToast(this._t('child_lock.blocked'));
      return false;
    }
    if (confirmGate.request(entityId, action)) return true;
    this._showToast(this._t('guard.tap_again'));
    return false;
  }

  /** The entities of a group action that may be controlled. */
  private _controllableIds(entityIds: readonly string[]): string[] {
    const ids = unlockedEntityIds(this.config?.settings, entityIds, this._childLocked(), this.hass?.states);
    if (!ids.length && entityIds.length) this._showToast(this._t('child_lock.blocked'));
    return ids;
  }

  private _startChildLockHold = (event: Event): void => {
    if (event instanceof PointerEvent && (event.button !== 0 || !event.isPrimary)) return;
    this._cancelChildLockHold();
    this._childLockHolding = true;
    this._childLockTimer = window.setTimeout(() => {
      this._cancelChildLockHold();
      const segment = this._dashSegment();
      const locked = !isChildLocked(segment);
      setChildLocked(segment, locked);
      fireEvent(window, 'haptic', 'medium');
      this._showToast(this._t(locked ? 'child_lock.now_locked' : 'child_lock.now_unlocked'));
    }, CHILD_LOCK_HOLD_MS);
  };

  private _cancelChildLockHold = (): void => {
    if (this._childLockTimer !== undefined) window.clearTimeout(this._childLockTimer);
    this._childLockTimer = undefined;
    this._childLockHolding = false;
  };

  private _handleChildLockKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (event.type === 'keydown' && !event.repeat) this._startChildLockHold(event);
    else if (event.type === 'keyup') this._cancelChildLockHold();
  };

  /** Letting go too early explains how the lock works. */
  private _handleChildLockRelease = (): void => {
    if (!this._childLockHolding) return;
    this._cancelChildLockHold();
    this._showToast(this._t(this._childLocked() ? 'child_lock.hold_to_unlock' : 'child_lock.hold_to_lock'));
  };

  private _renderChildLock() {
    if (!isChildLockAvailable(this._dashSegment())) return nothing;
    const locked = this._childLocked();
    const label = this._t(locked ? 'child_lock.hold_to_unlock' : 'child_lock.hold_to_lock');
    return html`
      <button
        class="welcome-action child-lock ${locked ? 'is-locked' : ''} ${this._childLockHolding ? 'holding' : ''}"
        style=${`--dd-hold: ${CHILD_LOCK_HOLD_MS}ms`}
        type="button"
        title=${label}
        aria-label=${label}
        aria-pressed=${locked ? 'true' : 'false'}
        @pointerdown=${this._startChildLockHold}
        @pointerup=${this._handleChildLockRelease}
        @pointerleave=${this._cancelChildLockHold}
        @pointercancel=${this._cancelChildLockHold}
        @keydown=${this._handleChildLockKey}
        @keyup=${this._handleChildLockKey}
        @contextmenu=${(event: Event) => event.preventDefault()}
      >
        <ha-icon icon=${locked ? 'mdi:lock' : 'mdi:lock-open-variant-outline'}></ha-icon>
        <svg class="hold-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100"></circle></svg>
      </button>
    `;
  }

  private _showNotificationsUi(): boolean {
    return this.config?.settings?.show_notifications !== false;
  }

  private _showSuggestedFavoritesUi(): boolean {
    return this.config?.settings?.show_suggested_favorites !== false;
  }

  private _hasUsagePredictionComponent(): boolean {
    return Boolean(this.hass?.config?.components?.includes('usage_prediction'));
  }

  private _isFavoriteEntityVisible(entityId: string): boolean {
    const state = this.hass?.states?.[entityId];
    const registry = getEntityRegistry(this.hass)[entityId] as any;
    return Boolean(
      state &&
      !isHiddenAsUnavailable(state) &&
      !registry?.hidden_by &&
      !registry?.hidden &&
      !isHiddenForViewer(this.hass, this.config, entityId)
    );
  }

  private _getManualFavoriteEntities(): string[] {
    const seen = new Set<string>();
    return (this.config?.favorites || []).filter((entityId) => {
      if (seen.has(entityId)) return false;
      seen.add(entityId);
      return this._isFavoriteEntityVisible(entityId);
    });
  }

  private _getEffectiveFavoriteEntities(): string[] {
    const manualFavorites = this._getManualFavoriteEntities();
    if (!this._showSuggestedFavoritesUi()) return manualFavorites;

    const limit = Math.max(8, manualFavorites.length);
    if (manualFavorites.length >= limit) return manualFavorites.slice(0, limit);

    const seen = new Set(manualFavorites);
    const suggestedFavorites = this._suggestedFavoriteEntities.filter((entityId) => {
      if (seen.has(entityId)) return false;
      if (!this._isFavoriteEntityVisible(entityId)) return false;
      seen.add(entityId);
      return true;
    });

    return [...manualFavorites, ...suggestedFavorites].slice(0, limit);
  }

  private _ensureFavoriteSuggestionsFeature(): void {
    if (!this.hass || !this._showSuggestedFavoritesUi()) return;
    if (this._favoriteSuggestionsLoaded || this._favoriteSuggestionsLoading) return;
    if (!this._hasUsagePredictionComponent()) {
      this._favoriteSuggestionsLoaded = true;
      this._suggestedFavoriteEntities = [];
      return;
    }
    if (this._getManualFavoriteEntities().length >= 8) {
      return;
    }

    void this._loadFavoriteSuggestions();
  }

  private async _loadFavoriteSuggestions(): Promise<void> {
    if (!this.hass || this._favoriteSuggestionsLoading) return;

    this._favoriteSuggestionsLoading = true;
    try {
      const result = await this.hass.callWS<{ entities?: string[] }>({
        type: 'usage_prediction/common_control',
      });
      this._suggestedFavoriteEntities = Array.isArray(result?.entities)
        ? result.entities.filter((entityId): entityId is string => typeof entityId === 'string')
        : [];
    } catch (err) {
      console.debug('Dwains Dashboard: favorite suggestions are not available.', err);
      this._suggestedFavoriteEntities = [];
    } finally {
      this._favoriteSuggestionsLoading = false;
      this._favoriteSuggestionsLoaded = true;
    }
  }

  private _ensurePersistentNotificationsFeature(): void {
    if (!this._showNotificationsUi() || !this.hass || this._persistentNotificationsLoaded) return;
    // A disconnected card loads and subscribes again when it is connected again.
    if (!this.isConnected) return;

    this._persistentNotificationsLoaded = true;
    void this._loadPersistentNotifications(false);
    void this._ensurePersistentNotificationsSubscription();
  }

  static getStubConfig() {
    return {
      type: 'custom:dwains-dashboard-next-layout-card',
      areas: [],
      devices: [],
      entities: [],
      floors: [],
      settings: {},
      favorites: []
    };
  }

  @state() private _airActionBusy = false;

  static override styles = [airAdviceStyles, layoutCardStyles, layoutControlsStyles, pageHeaderStyles, tileSurfaceStyles, tileActiveStyles, cardGuardStyles, homeExtrasStyles, smartHomeStyles];

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener(TRANSLATIONS_LOADED_EVENT, this._handleTranslationsLoaded);
    // The power numbers and badges change once the energy settings are loaded.
    this._energyUnsub ??= subscribeEnergyPowerConfig(this._handleEnergySettingsChanged);
    this._syncThemeAttribute(true);
    this._loadMobileEntityLayoutPreference();
    this._loadAreaSidebarWidthPreference();
    this._loadAreaSidebarCollapsedPreference((this.clientWidth || window.innerWidth) < 900);
    if (typeof ResizeObserver !== 'undefined') {
      this._widthObserver = new ResizeObserver(([entry]) => {
        if (!entry || this._isResizingSidebar) return;
        const width = entry.contentRect.width;
        if (width > 0 && (width < 900) !== this._compactSidebar) {
          this._loadAreaSidebarCollapsedPreference(width < 900);
        }
      });
      this._widthObserver.observe(this);
    }
    this._loadAreaFavoritesCollapsedPreference();
    this._checkMobile();
    this._setupEventListeners();
    window.addEventListener('dwains-dashboard-next-toggle-area-nav', this._handleAreaNavToggle);
    document.addEventListener('visibilitychange', this._handleVisibilityChange);
    window.addEventListener('beforeunload', this._handleBeforeUnload);
    window.addEventListener('dwains-dashboard-next-open-settings', this._handleOpenSettingsEvent);
    window.addEventListener('dwains-dashboard-next-open-home', this._handleOpenHomeEvent);
    window.addEventListener('dwains-dashboard-next-open-setup', this._handleOpenSetupEvent);
    window.addEventListener(DASHBOARD_NAVIGATION_REQUEST_EVENT, this._handleNavigationRequest);
    window.addEventListener(WALL_TABLET_RESET_EVENT, this._handleWallTabletReset);
    window.addEventListener(WALL_TABLET_CHANGED_EVENT, this._handleDevicePrefsChanged);
    window.addEventListener(ENTITY_GUARD_CHANGED_EVENT, this._handleDevicePrefsChanged);
    window.addEventListener(SENSOR_HISTORY_EVENT, this._handleSensorHistory);
    this._startTimeUpdate();
    this._initializeObservers();
    // After navigating away and back the card is connected again: subscribe
    // again without waiting for a hass update that needs a render.
    if (this.hass && this.config) {
      this._ensurePersistentNotificationsFeature();
      this._ensureHomeSummariesRefresh();
    }
  }

  protected override willUpdate(changedProps: PropertyValues): void {
    super.willUpdate(changedProps);
    this._syncPersonal();
    if (this.config && this.hass && (changedProps.has('config') || changedProps.has('hass'))) {
      const config = configForViewer(this.config, this.hass.user?.id);
      if (config !== this.config) this.config = config;
    }

    if (changedProps.has('config') && this.hass) {
      this._clearEntityCardsCache();
      ensureBottomNav(this.hass, this.config?.settings);
      if (!this._canManageDashboard() && this._editMode) void this._endEdit(true);
    }

    // Handle hass updates for live entity state changes
    if (changedProps.has('hass') && this.hass) {
      if (this._clockSettingsChanged(changedProps.get('hass') as HomeAssistant | undefined, this.hass)) {
        this._updateTime();
      }
      this._syncThemeAttribute();
      // Houd de mobiele onderbalk levend en up-to-date.
      ensureBottomNav(this.hass, this.config?.settings);
      this._syncBottomNavAreaContext();
      this._reconcileOptimisticEntityStates();
      if (!this._canManageDashboard() && this._editMode) void this._endEdit(true);
    }
  }

  private _handleTranslationsLoaded = (): void => {
    this.requestUpdate();
  };

  /** The child lock, or the tile that waits for a second tap, changed. */
  private _handleDevicePrefsChanged = (): void => {
    // Locked: leave what can not be used any more.
    if (this._childLocked() && this._editMode) void this._endEdit(true);
    this.requestUpdate();
  };

  private _handleSensorHistory = (): void => {
    if (this._sensorGraphs()) this.requestUpdate();
  };

  private _energyUnsub?: () => void;

  private _handleEnergySettingsChanged = (): void => {
    this.requestUpdate();
  };

  disconnectedCallback() {
    super.disconnectedCallback();
    this._widthObserver?.disconnect();
    this._homeDialog?.close();
    window.clearTimeout(this._deviceSettingsSavedTimer);
    window.removeEventListener(TRANSLATIONS_LOADED_EVENT, this._handleTranslationsLoaded);
    this._energyUnsub?.();
    this._energyUnsub = undefined;
    window.removeEventListener('dwains-dashboard-next-toggle-area-nav', this._handleAreaNavToggle);
    window.removeEventListener('dwains-dashboard-next-open-settings', this._handleOpenSettingsEvent);
    window.removeEventListener('dwains-dashboard-next-open-home', this._handleOpenHomeEvent);
    window.removeEventListener('dwains-dashboard-next-open-setup', this._handleOpenSetupEvent);
    window.removeEventListener(DASHBOARD_NAVIGATION_REQUEST_EVENT, this._handleNavigationRequest);
    window.removeEventListener(WALL_TABLET_RESET_EVENT, this._handleWallTabletReset);
    window.removeEventListener(WALL_TABLET_CHANGED_EVENT, this._handleDevicePrefsChanged);
    window.removeEventListener(ENTITY_GUARD_CHANGED_EVENT, this._handleDevicePrefsChanged);
    window.removeEventListener(SENSOR_HISTORY_EVENT, this._handleSensorHistory);
    this._cancelChildLockHold();
    window.removeEventListener('pointermove', this._handleSidebarResizeMove);
    window.removeEventListener('pointerup', this._handleSidebarResizeEnd);
    window.removeEventListener('pointercancel', this._handleSidebarResizeEnd);
    this._persistentNotificationsSubscription.stop();
    this._persistentNotificationsLoaded = false;
    this._cleanupEventListeners();
    this._cleanupObservers();
    this._stopTimeUpdate();
    this._stopHomeSummariesRefresh();
    if (this._areaHeaderScrollRaf) {
      cancelAnimationFrame(this._areaHeaderScrollRaf);
      this._areaHeaderScrollRaf = undefined;
    }
    if (this._areaSidebarRestoreRaf !== undefined) {
      cancelAnimationFrame(this._areaSidebarRestoreRaf);
      this._areaSidebarRestoreRaf = undefined;
    }
    if (this._headerStatusScrollRaf !== undefined) {
      cancelAnimationFrame(this._headerStatusScrollRaf);
      this._headerStatusScrollRaf = undefined;
    }
    if (this._optimisticCleanupTimer !== undefined) {
      window.clearTimeout(this._optimisticCleanupTimer);
      this._optimisticCleanupTimer = undefined;
    }
    if (this._progressiveRenderCancel) {
      this._progressiveRenderCancel();
      this._progressiveRenderCancel = undefined;
    }
    this._homeSceneFeedbackTimers.forEach(timer => window.clearTimeout(timer));
    this._homeSceneFeedbackTimers.clear();
    this._homeSceneFeedback = {};
    closeConfirmDialog(this);
    this._cancelEditHold();
    document.removeEventListener('visibilitychange', this._handleVisibilityChange);
    window.removeEventListener('beforeunload', this._handleBeforeUnload);
    void this._endEdit(true);
  }

  private _setupEventListeners() {
    window.addEventListener('resize', this._handleResize);
    window.addEventListener('scroll', this._handleWindowScroll, { passive: true });
    this.addEventListener('show-more-info', this._handleShowMoreInfo);
  }

  private _cleanupEventListeners() {
    window.removeEventListener('resize', this._handleResize);
    window.removeEventListener('scroll', this._handleWindowScroll);
    this.removeEventListener('show-more-info', this._handleShowMoreInfo);
  }

  private _handleResize = () => {
    this._checkMobile();
    if (!this._isMobile) {
      const clampedWidth = this._clampAreaSidebarWidth(this._areaSidebarWidth);
      if (clampedWidth !== this._areaSidebarWidth) {
        this._areaSidebarWidth = clampedWidth;
      }
    }
    this._updateAreaHeaderScrollState();
  };

  private _isDesktopAreaSidebarCollapsed(): boolean {
    return this._areaSidebarCollapsed && !this._isMobile;
  }

  private _handleSidebarScroll = (event: Event) => {
    if (this._isMobile) return;

    const target = event.currentTarget as HTMLElement | null;
    if (target) {
      this._areaSidebarScrollTop = target.scrollTop;
    }
  };

  private _restoreAreaSidebarScroll(): void {
    if (this._isMobile || this._isDesktopAreaSidebarCollapsed()) return;

    if (this._areaSidebarRestoreRaf !== undefined) {
      cancelAnimationFrame(this._areaSidebarRestoreRaf);
    }

    this._areaSidebarRestoreRaf = requestAnimationFrame(() => {
      this._areaSidebarRestoreRaf = undefined;
      const sidebar = this.shadowRoot?.querySelector('.sidebar') as HTMLElement | null;
      if (!sidebar) return;

      const maxScrollTop = Math.max(0, sidebar.scrollHeight - sidebar.clientHeight);
      const nextScrollTop = Math.min(this._areaSidebarScrollTop, maxScrollTop);
      if (Math.abs(sidebar.scrollTop - nextScrollTop) > 1) {
        sidebar.scrollTop = nextScrollTop;
      }
    });
  }

  private _handleContentScroll = (event: Event) => {
    if (!this._isMobile || this._selectedView !== 'area') {
      if (this._areaHeaderStuck) this._areaHeaderStuck = false;
      if (this._areaHeaderRevealed) this._areaHeaderRevealed = false;
      return;
    }

    const target = event.currentTarget as HTMLElement | null;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || target?.scrollTop || 0;
    this._pendingAreaScrollTop = scrollTop;

    if (this._areaHeaderScrollRaf) return;

    this._areaHeaderScrollRaf = requestAnimationFrame(() => {
      this._areaHeaderScrollRaf = undefined;
      this._setAreaHeaderStuckForScroll(this._pendingAreaScrollTop, true);
    });
  };

  private _handleWindowScroll = () => {
    if (!this._isMobile || this._selectedView !== 'area') return;

    this._pendingAreaScrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

    if (this._areaHeaderScrollRaf) return;

    this._areaHeaderScrollRaf = requestAnimationFrame(() => {
      this._areaHeaderScrollRaf = undefined;
      this._setAreaHeaderStuckForScroll(this._pendingAreaScrollTop, true);
    });
  };

  private _scrollContentAreaToTop(): void {
    const scrollContainer = this.shadowRoot?.querySelector('.content-area') as HTMLElement | null;
    const scrollTargets = new Set<HTMLElement>();

    if (scrollContainer) {
      scrollTargets.add(scrollContainer);
    }

    const addScrollableAncestors = (start: Node | null) => {
      let node: Node | null = start;

      while (node) {
        if (node instanceof HTMLElement) {
          scrollTargets.add(node);
        }

        if (node.parentNode) {
          node = node.parentNode;
          continue;
        }

        const root = node.getRootNode();
        node = root instanceof ShadowRoot ? root.host : null;
      }
    };

    addScrollableAncestors(scrollContainer || this);

    for (const target of scrollTargets) {
      target.scrollTop = 0;
      target.scrollLeft = 0;
    }

    const scrollingElement = document.scrollingElement as HTMLElement | null;
    if (scrollingElement) {
      scrollingElement.scrollTop = 0;
      scrollingElement.scrollLeft = 0;
    }

    document.documentElement.scrollTop = 0;
    document.documentElement.scrollLeft = 0;
    document.body.scrollTop = 0;
    document.body.scrollLeft = 0;
    window.scrollTo(0, 0);
  }

  private _resetAreaHeaderScrollState(scrollToTop = false): void {
    if (this._areaHeaderScrollRaf) {
      cancelAnimationFrame(this._areaHeaderScrollRaf);
      this._areaHeaderScrollRaf = undefined;
    }
    if (scrollToTop) {
      this._scrollContentAreaToTop();
    }
    this._pendingAreaScrollTop = 0;
    if (this._areaHeaderStuck) this._areaHeaderStuck = false;
    if (this._areaHeaderRevealed) this._areaHeaderRevealed = false;
    this._lastAreaScrollTop = 0;
    this._areaScrollUpDistance = 0;
  }

  private _resetAreaHeaderAfterNavigation(): void {
    this._resetAreaHeaderScrollState(true);
    requestAnimationFrame(() => this._resetAreaHeaderScrollState(true));
    requestAnimationFrame(() => requestAnimationFrame(() => this._resetAreaHeaderScrollState(true)));
    window.setTimeout(() => this._resetAreaHeaderScrollState(true), 80);
    window.setTimeout(() => this._resetAreaHeaderScrollState(true), 220);
  }

  private _resetProgressiveMobileRender(): void {
    this._renderAllMobileHomeAreas = !this._isMobile;
    this._renderAllMobileAreaEntities = !this._isMobile;

    if (this._progressiveRenderCancel) {
      this._progressiveRenderCancel();
      this._progressiveRenderCancel = undefined;
    }
  }

  private _scheduleProgressiveMobileRender(): void {
    if (!this._isMobile) {
      this._renderAllMobileHomeAreas = true;
      this._renderAllMobileAreaEntities = true;
      return;
    }

    if (this._renderAllMobileHomeAreas && this._renderAllMobileAreaEntities) return;
    if (this._progressiveRenderCancel) return;

    const renderRest = () => {
      this._progressiveRenderCancel = undefined;
      this._renderAllMobileHomeAreas = true;
      this._renderAllMobileAreaEntities = true;
    };
    const requestIdle = (window as any).requestIdleCallback as
      | ((callback: () => void, options?: { timeout: number }) => number)
      | undefined;
    const cancelIdle = (window as any).cancelIdleCallback as
      | ((handle: number) => void)
      | undefined;

    if (requestIdle && cancelIdle) {
      const handle = requestIdle(renderRest, { timeout: 450 });
      this._progressiveRenderCancel = () => cancelIdle(handle);
    } else {
      const handle = window.setTimeout(renderRest, 90);
      this._progressiveRenderCancel = () => window.clearTimeout(handle);
    }
  }

  private _updateAreaHeaderScrollState(): void {
    const scrollContainer = this.shadowRoot?.querySelector('.content-area') as HTMLElement | null;
    if (!this._isMobile || this._selectedView !== 'area' || !scrollContainer) {
      if (this._areaHeaderStuck) this._areaHeaderStuck = false;
      if (this._areaHeaderRevealed) this._areaHeaderRevealed = false;
      return;
    }
    const scrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || scrollContainer.scrollTop || 0;
    this._setAreaHeaderStuckForScroll(scrollTop, false);
  }

  private _setAreaHeaderStuckForScroll(scrollTop: number, fromScroll: boolean): void {
    if (!this._isMobile || this._selectedView !== 'area') {
      if (this._areaHeaderStuck) this._areaHeaderStuck = false;
      if (this._areaHeaderRevealed) this._areaHeaderRevealed = false;
      this._lastAreaScrollTop = 0;
      this._areaScrollUpDistance = 0;
      return;
    }

    if (!fromScroll) {
      this._lastAreaScrollTop = scrollTop;
      this._areaScrollUpDistance = 0;
      const shouldStick = scrollTop > AREA_HEADER_STICK_SCROLL;
      if (this._areaHeaderStuck !== shouldStick) {
        this._areaHeaderStuck = shouldStick;
      }
      if (this._areaHeaderRevealed) this._areaHeaderRevealed = false;
      return;
    }

    const previousScrollTop = this._lastAreaScrollTop;
    const delta = scrollTop - previousScrollTop;
    this._lastAreaScrollTop = scrollTop;

    if (scrollTop <= 2) {
      this._areaScrollUpDistance = 0;
      if (this._areaHeaderStuck) this._areaHeaderStuck = false;
      if (this._areaHeaderRevealed) this._areaHeaderRevealed = false;
      return;
    }

    if (delta < -1) {
      this._areaScrollUpDistance += Math.abs(delta);
    } else if (delta > 1) {
      this._areaScrollUpDistance = 0;
    }

    let shouldStick = this._areaHeaderStuck;
    let shouldReveal = this._areaHeaderRevealed;

    if (delta > 1 && scrollTop > AREA_HEADER_STICK_SCROLL) {
      shouldStick = true;
      shouldReveal = false;
    }

    if (this._areaHeaderStuck && this._areaScrollUpDistance >= 18 && scrollTop > AREA_HEADER_REVEAL_SCROLL) {
      shouldReveal = true;
    }

    if (scrollTop <= AREA_HEADER_UNSTICK_SCROLL) {
      shouldStick = false;
      shouldReveal = false;
    }

    if (this._areaHeaderStuck !== shouldStick) {
      this._areaHeaderStuck = shouldStick;
    }
    if (this._areaHeaderRevealed !== shouldReveal) {
      this._areaHeaderRevealed = shouldReveal;
    }
  }

  private _handleShowMoreInfo = (e: Event) => {
    const event = e as CustomEvent;
    this._showMoreInfo(event.detail.entityId);
  };

  private _checkMobile() {
    const wasMobile = this._isMobile;
    this._isMobile = window.innerWidth <= 768;
    if (wasMobile !== this._isMobile) {
      this._mobileNavOpen = false;
    }
  }

  private _startTimeUpdate() {
    this._stopTimeUpdate();
    this._updateTime();
    this._scheduleNextTimeUpdate();
  }

  /** Ticks on the minute boundary, so the clock never lags up to a minute behind. */
  private _scheduleNextTimeUpdate(): void {
    this._clockTimer = window.setTimeout(() => {
      this._clockTimer = undefined;
      this._updateTime();
      this._scheduleNextTimeUpdate();
    }, msUntilNextMinute(Date.now()) + CLOCK_TICK_MARGIN_MS);
  }

  private _stopTimeUpdate(): void {
    if (this._clockTimer !== undefined) {
      window.clearTimeout(this._clockTimer);
      this._clockTimer = undefined;
    }
  }

  /** Time and date in the time format and time zone of the user profile. */
  private _updateTime() {
    const clock = formatClock(new Date(), {
      language: ddLocale(this.hass),
      time_format: this.hass?.locale?.time_format,
      time_zone: this.hass?.locale?.time_zone,
    }, this.hass?.config?.time_zone);
    this._periodHour = Number(new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', hourCycle: 'h23',
      timeZone: resolveClockTimeZone(this.hass?.locale?.time_zone, this.hass?.config?.time_zone),
    }).format(new Date()));
    this._currentTime = clock.time;
    this._currentDate = clock.date;
  }

  /** Whether the language, time format or time zone of the clock changed. */
  private _clockSettingsChanged(oldHass: HomeAssistant | undefined, newHass: HomeAssistant): boolean {
    return !oldHass ||
      oldHass.language !== newHass.language ||
      oldHass.locale !== newHass.locale ||
      oldHass.config?.time_zone !== newHass.config?.time_zone;
  }

  private _loadMobileEntityLayoutPreference(): void {
    try {
      const savedEntityLayout = window.localStorage.getItem('dd-next-mobile-entity-layout');
      const savedAreasLayout = window.localStorage.getItem('dd-next-mobile-home-areas-layout');
      const savedDevicesLayout = window.localStorage.getItem('dd-next-mobile-home-devices-layout');
      const savedFavoritesLayout = window.localStorage.getItem('dd-next-mobile-home-favorites-layout');
      const savedCamerasLayout = window.localStorage.getItem('dd-next-mobile-home-cameras-layout');
      const savedScenesLayout = window.localStorage.getItem('dd-next-mobile-home-scenes-layout');
      if (savedEntityLayout === 'rail' || savedEntityLayout === 'grid') this._mobileEntityLayout = savedEntityLayout;
      if (savedAreasLayout === 'rail' || savedAreasLayout === 'grid') this._mobileHomeAreasLayout = savedAreasLayout;
      if (savedDevicesLayout === 'rail' || savedDevicesLayout === 'grid') this._mobileHomeDevicesLayout = savedDevicesLayout;
      if (savedFavoritesLayout === 'rail' || savedFavoritesLayout === 'grid') this._mobileHomeFavoritesLayout = savedFavoritesLayout;
      if (savedCamerasLayout === 'rail' || savedCamerasLayout === 'grid') this._mobileHomeCamerasLayout = savedCamerasLayout;
      if (savedScenesLayout === 'rail' || savedScenesLayout === 'grid') this._mobileHomeScenesLayout = savedScenesLayout;
    } catch {
      // localStorage can be unavailable in private or restricted contexts.
    }
  }

  private _loadAreaSidebarWidthPreference(): void {
    try {
      const rawWidth = window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY);
      if (!rawWidth) return;

      const width = Number(rawWidth);
      if (Number.isFinite(width)) {
        this._areaSidebarWidth = this._clampAreaSidebarWidth(width);
      }
    } catch {
      // Preference persistence is best-effort only.
    }
  }

  private _saveAreaSidebarWidthPreference(width: number): void {
    try {
      window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(Math.round(width)));
    } catch {
      // Preference persistence is best-effort only.
    }
  }

  private _sidebarPreferenceKey(): string {
    return this._compactSidebar ? `${SIDEBAR_COLLAPSED_STORAGE_KEY}-compact` : SIDEBAR_COLLAPSED_STORAGE_KEY;
  }

  private _loadAreaSidebarCollapsedPreference(compact: boolean): void {
    this._compactSidebar = compact;
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(this._sidebarPreferenceKey());
    } catch {
      // Storage may be disabled in an embedded browser.
    }
    this._areaSidebarCollapsed = saved === null ? compact : saved === 'true';
  }

  private _loadAreaFavoritesCollapsedPreference(): void {
    try {
      this._areaFavoritesCollapsed = window.localStorage.getItem(AREA_FAVORITES_COLLAPSED_STORAGE_KEY) === 'true';
    } catch {
      // Preference persistence is best-effort only.
    }
  }

  private _toggleAreaFavoritesCollapsed = (): void => {
    this._areaFavoritesCollapsed = !this._areaFavoritesCollapsed;
    try {
      window.localStorage.setItem(AREA_FAVORITES_COLLAPSED_STORAGE_KEY, this._areaFavoritesCollapsed ? 'true' : 'false');
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _saveAreaSidebarCollapsedPreference(collapsed: boolean): void {
    try {
      window.localStorage.setItem(this._sidebarPreferenceKey(), collapsed ? 'true' : 'false');
    } catch {
      // Preference persistence is best-effort only.
    }
  }

  private _clampAreaSidebarWidth(width: number): number {
    const viewportMax = Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, Math.floor(window.innerWidth * 0.46)));
    return Math.round(Math.max(SIDEBAR_MIN_WIDTH, Math.min(viewportMax, width)));
  }

  private _startSidebarResize = (event: PointerEvent): void => {
    if (this._isMobile || event.button !== 0) return;

    event.preventDefault();
    this._sidebarResizePointerId = event.pointerId;
    this._isResizingSidebar = true;
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
    window.addEventListener('pointermove', this._handleSidebarResizeMove);
    window.addEventListener('pointerup', this._handleSidebarResizeEnd);
    window.addEventListener('pointercancel', this._handleSidebarResizeEnd);
  };

  private _handleSidebarResizeMove = (event: PointerEvent): void => {
    if (!this._isResizingSidebar || this._isMobile) return;
    if (this._sidebarResizePointerId !== undefined && event.pointerId !== this._sidebarResizePointerId) return;

    const container = this.renderRoot?.querySelector('.layout-container') as HTMLElement | null;
    const left = container?.getBoundingClientRect().left ?? 0;
    const rawWidth = event.clientX - left;
    if (rawWidth <= SIDEBAR_COLLAPSE_THRESHOLD) {
      this._areaSidebarCollapsed = true;
      return;
    }

    if (this._areaSidebarCollapsed) {
      this._areaSidebarCollapsed = false;
    }
    this._areaSidebarWidth = this._clampAreaSidebarWidth(rawWidth);
  };

  private _handleSidebarResizeEnd = (event?: PointerEvent): void => {
    if (!this._isResizingSidebar) return;
    if (
      event &&
      this._sidebarResizePointerId !== undefined &&
      event.pointerId !== this._sidebarResizePointerId
    ) {
      return;
    }

    this._isResizingSidebar = false;
    this._sidebarResizePointerId = undefined;
    this._saveAreaSidebarWidthPreference(this._areaSidebarWidth);
    this._saveAreaSidebarCollapsedPreference(this._areaSidebarCollapsed);
    window.removeEventListener('pointermove', this._handleSidebarResizeMove);
    window.removeEventListener('pointerup', this._handleSidebarResizeEnd);
    window.removeEventListener('pointercancel', this._handleSidebarResizeEnd);
  };

  private _toggleAreaSidebarCollapsed = (event?: Event): void => {
    event?.stopPropagation();
    if (this._isMobile) return;

    this._areaSidebarCollapsed = !this._areaSidebarCollapsed;
    this._saveAreaSidebarCollapsedPreference(this._areaSidebarCollapsed);
    if (!this._areaSidebarCollapsed) {
      this._areaSidebarWidth = this._clampAreaSidebarWidth(this._areaSidebarWidth || SIDEBAR_DEFAULT_WIDTH);
      this._saveAreaSidebarWidthPreference(this._areaSidebarWidth);
    }
  };

  private _handleSidebarResizeKeydown = (event: KeyboardEvent): void => {
    if (this._isMobile) return;

    let nextWidth = this._areaSidebarWidth;
    if (event.key === 'ArrowLeft') {
      nextWidth -= event.shiftKey ? 40 : 20;
    } else if (event.key === 'ArrowRight') {
      nextWidth += event.shiftKey ? 40 : 20;
    } else if (event.key === 'Home') {
      nextWidth = SIDEBAR_MIN_WIDTH;
    } else if (event.key === 'End') {
      nextWidth = SIDEBAR_MAX_WIDTH;
    } else {
      return;
    }

    event.preventDefault();
    this._areaSidebarWidth = this._clampAreaSidebarWidth(nextWidth);
    this._saveAreaSidebarWidthPreference(this._areaSidebarWidth);
  };

  private _toggleMobileEntityLayout = (event?: Event): void => {
    event?.stopPropagation();
    this._mobileEntityLayout = this._mobileEntityLayout === 'rail' ? 'grid' : 'rail';
    try {
      window.localStorage.setItem('dd-next-mobile-entity-layout', this._mobileEntityLayout);
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _toggleMobileHomeAreasLayout = (event?: Event): void => {
    event?.stopPropagation();
    this._mobileHomeAreasLayout = this._mobileHomeAreasLayout === 'rail' ? 'grid' : 'rail';
    try {
      window.localStorage.setItem('dd-next-mobile-home-areas-layout', this._mobileHomeAreasLayout);
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _toggleMobileHomeDevicesLayout = (event?: Event): void => {
    event?.stopPropagation();
    this._mobileHomeDevicesLayout = this._mobileHomeDevicesLayout === 'rail' ? 'grid' : 'rail';
    try {
      window.localStorage.setItem('dd-next-mobile-home-devices-layout', this._mobileHomeDevicesLayout);
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _toggleMobileHomeFavoritesLayout = (event?: Event): void => {
    event?.stopPropagation();
    this._mobileHomeFavoritesLayout = this._mobileHomeFavoritesLayout === 'rail' ? 'grid' : 'rail';
    try {
      window.localStorage.setItem('dd-next-mobile-home-favorites-layout', this._mobileHomeFavoritesLayout);
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _toggleMobileHomeCamerasLayout = (event?: Event): void => {
    event?.stopPropagation();
    this._mobileHomeCamerasLayout = this._mobileHomeCamerasLayout === 'rail' ? 'grid' : 'rail';
    try {
      window.localStorage.setItem('dd-next-mobile-home-cameras-layout', this._mobileHomeCamerasLayout);
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _toggleMobileHomeScenesLayout = (event?: Event): void => {
    event?.stopPropagation();
    this._mobileHomeScenesLayout = this._mobileHomeScenesLayout === 'rail' ? 'grid' : 'rail';
    try {
      window.localStorage.setItem('dd-next-mobile-home-scenes-layout', this._mobileHomeScenesLayout);
    } catch {
      // Preference persistence is best-effort only.
    }
  };

  private _initializeObservers() {
    // Resize Observer for responsive updates
    this._resizeObserver = new ResizeObserver(() => {
      this._debouncedUpdate();
    });

    if (this.shadowRoot) {
      this._resizeObserver.observe(this.shadowRoot.host);
    }
  }

  private _cleanupObservers() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    this._headerStatusResizeObserver?.disconnect();
    this._sidebarListResizeObserver?.disconnect();
  }

  protected override shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.config || !this.hass) return false;

    // Always update for config or view changes
    if (changedProps.has('config') ||
        changedProps.has('_selectedView') ||
        changedProps.has('_selectedArea') ||
        changedProps.has('_headerExpanded') ||
        changedProps.has('_currentTime')) {
      return true;
    }

    // For hass updates, only update if something the current view shows changed
    if (changedProps.has('hass')) {
      const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
      if (!oldHass) return true;

      // Another property changed in the same update: always render that.
      if (changedProps.size > 1) return true;

      if (this._isRelevantHassChange(oldHass, this.hass)) return true;

      this._handleSkippedHassUpdate();
      return false;
    }

    return true;
  }

  /**
   * Work that willUpdate() and updated() do for every hass update and that does
   * not need a render: keep the theme and the bottom navigation in sync and give
   * the hosted Home Assistant cards the new hass.
   */
  private _handleSkippedHassUpdate(): void {
    this._syncThemeAttribute();
    ensureBottomNav(this.hass, this.config?.settings);
    this._syncBottomNavAreaContext();
    this._forwardHassToHostedCards();

    if (Object.keys(this._optimisticEntityStates).length) {
      // Reactive properties can not be changed while shouldUpdate() runs.
      queueMicrotask(() => this._reconcileOptimisticEntityStates());
    }
  }

  private _forwardHassToHostedCards(): void {
    const root = this.renderRoot;
    if (!root) return;

    // Hosts only change when this card renders, so the lookup is kept until the next render.
    this._hostedCards ??= Array.from(
      root.querySelectorAll('dwains-dashboard-next-card-host, dwains-dashboard-next-tile-host')
    );
    for (const card of this._hostedCards as Array<Element & { hass?: HomeAssistant }>) {
      if (card.hass !== this.hass) card.hass = this.hass;
    }
  }

  protected override updated(changedProps: PropertyValues) {
    super.updated(changedProps);
    this._homeDialog?.refresh();
    this._hostedCards = undefined;

    // Handle hass updates for live entity state changes
    if (changedProps.has('hass') && this.hass) {
      const oldHass = changedProps.get('hass') as HomeAssistant | undefined;

      if (oldHass) {
        this._updateEntityCards(oldHass, this.hass);
      }

      // Update favorite tile cards when hass changes
      if (this._headerExpanded) {
        this._renderFavoriteTileCards();
      }

      this._ensurePersistentNotificationsFeature();
      this._ensureHomeSummariesRefresh();
      this._ensureFavoriteSuggestionsFeature();
      this._offerSetup();
    }

    if (changedProps.has('config')) {
      if (this._showNotificationsUi()) {
        this._ensurePersistentNotificationsFeature();
      } else {
        this._notificationsOpen = false;
        this._persistentNotificationsSubscription.stop();
        this._persistentNotificationsLoaded = false;
        this._persistentNotifications = [];
      }

      if (!this._showSuggestedFavoritesUi()) {
        this._favoriteSuggestionsLoaded = false;
        this._favoriteSuggestionsLoading = false;
        this._suggestedFavoriteEntities = [];
      } else {
        this._ensureFavoriteSuggestionsFeature();
      }
    }

    if (
      changedProps.has('_selectedView') ||
      changedProps.has('_selectedArea') ||
      changedProps.has('config')
    ) {
      this._syncBottomNavAreaContext();
      this._restoreAreaSidebarScroll();
    }

    if (changedProps.has('_mobileNavOpen')) this._syncBottomNavAreaContext();
    if (changedProps.has('_isMobile')) {
      this._restoreAreaSidebarScroll();
    }

    // Render favorite tile cards when header becomes expanded
    if (changedProps.has('_headerExpanded') && this._headerExpanded && this.hass) {
      // Use setTimeout to ensure DOM is updated
      setTimeout(() => {
        this._renderFavoriteTileCards();
      }, 0);
    }

    if (changedProps.has('_selectedView') || changedProps.has('_selectedArea')) {
      this._resetProgressiveMobileRender();

      if (this._selectedView === 'area') {
        this._resetAreaHeaderAfterNavigation();
      } else {
        this._resetAreaHeaderScrollState(false);
      }
    }

    if (
      changedProps.has('_selectedView') ||
      changedProps.has('_selectedArea') ||
      changedProps.has('_isMobile') ||
      (this._isMobile && (!this._renderAllMobileHomeAreas || !this._renderAllMobileAreaEntities))
    ) {
      this._scheduleProgressiveMobileRender();
    }

    if (this._selectedView === 'settings') {
      this._syncSettingsEditor();
    }
  }

  private _syncThemeAttribute(force = false): void {
    syncHassDarkThemeAttribute(this, this.hass, force);
  }

  /** Whether a hass update can change what the current view shows. */
  private _isRelevantHassChange(oldHass: HomeAssistant, newHass: HomeAssistant): boolean {
    if (!this.config) return false;

    // Registries, user, language, themes, formatters and so on.
    if (hassChangedOutsideStates(oldHass, newHass)) return true;

    if (this._selectedView === 'settings') {
      return hasRelevantStateChange(oldHass.states, newHass.states, isUpdateEntityStateChange);
    }

    const showsAirAdvice = this.config.settings?.air_advice_enabled === true;
    const airChanged = (oldState?: HassEntity, newState?: HassEntity) => showsAirAdvice
      && (Boolean(oldState?.entity_id.startsWith('weather.') || newState?.entity_id.startsWith('weather.'))
        || isAirAdviceStateChange(oldState) || isAirAdviceStateChange(newState));

    // The Now playing bar shows media players from every room.
    const nowPlaying = this._nowPlayingShown();

    if (this._selectedView === 'area' && this._selectedArea) {
      const areaEntityIds = this._areaRelevantEntityIds(this._selectedArea);
      const showsHouseStatus = !this._isMobile || this._mobileNavOpen;
      return hasRelevantStateChange(oldHass.states, newHass.states, (entityId, oldState, newState) =>
        !oldState ||
        !newState ||
        areaEntityIds.has(entityId) ||
        airChanged(oldState, newState) ||
        isUpdateEntityStateChange(entityId, oldState, newState) ||
        (showsHouseStatus && isHomeRelevantStateChange(entityId, oldState, newState, areaEntityIds)) ||
        (nowPlaying && isNowPlayingRelevantStateChange(entityId, oldState, newState))
      );
    }

    if (this._selectedView === 'home') {
      const explicitEntityIds = this._homeExplicitEntityIds(
        this.config,
        newHass.areas,
        this._suggestedFavoriteEntities
      );
      return hasRelevantStateChange(oldHass.states, newHass.states, (entityId, oldState, newState) =>
        entityId === this._personal.nightEntity ||
        newState?.attributes.device_class === 'battery' || oldState?.attributes.device_class === 'battery' ||
        ((this._homeDialog?.key === 'sleep' || this._homeDialog?.key === 'away') && Boolean((oldState && checkKind(oldState)) || (newState && checkKind(newState)))) ||
        airChanged(oldState, newState) ||
        isHomeRelevantStateChange(entityId, oldState, newState, explicitEntityIds) ||
        (nowPlaying && isNowPlayingRelevantStateChange(entityId, oldState, newState))
      );
    }

    return true;
  }

  /** Entities of the selected area, its temperature and humidity sensors and the alarm. */
  private _areaRelevantEntityIds(areaId: string): ReadonlySet<string> {
    const area = getAreaConfigMap(this.config).get(areaId);
    const areaRegistry = this.hass?.areas?.[areaId] as any;
    return this._areaRelevantEntityIdSet(
      this._getAreaEntities(areaId),
      areaRegistry?.temperature_entity_id || area?.temperature_entity_id || '',
      areaRegistry?.humidity_entity_id || area?.humidity_entity_id || '',
      this.config.settings?.alarm_entity_id || ''
    );
  }

  private _areaRelevantEntityIdSet = memoizeOne((
    entities: EntityConfig[],
    temperatureEntityId: string,
    humidityEntityId: string,
    alarmEntityId: string
  ): ReadonlySet<string> => {
    const ids = new Set(entities.map(entity => entity.entity_id));
    if (temperatureEntityId) ids.add(temperatureEntityId);
    if (humidityEntityId) ids.add(humidityEntityId);
    // A triggered alarm turns the header chips and sidebar badges red.
    if (alarmEntityId) ids.add(alarmEntityId);
    return ids;
  });

  /**
   * Entities the Home view shows directly, whatever their domain: favorites
   * (manual and suggested), the picked scenes and scripts, the weather and
   * alarm entities and the temperature and humidity sensors of every area.
   */
  private _homeExplicitEntityIds = memoizeOne((
    config: DwainsDashboardConfig,
    areasRegistry: HomeAssistant['areas'] | undefined,
    suggestedFavorites: string[]
  ): ReadonlySet<string> => {
    const ids = new Set<string>([
      ...(config.favorites || []),
      ...suggestedFavorites,
      ...normalizeHomeScenes(config.settings?.home_scenes),
      ...normalizeNotices(config.settings?.notices).map(notice => notice.entity),
      ...(config.settings?.calendars || []),
    ]);
    if (config.settings?.weather_entity_id) ids.add(config.settings.weather_entity_id);
    if (config.settings?.alarm_entity_id && config.settings.show_alarm !== false) ids.add(config.settings.alarm_entity_id);
    const addSensor = (entityId: unknown) => {
      if (typeof entityId === 'string' && entityId) ids.add(entityId);
    };
    (config.areas || []).forEach(area => {
      addSensor(area.temperature_entity_id);
      addSensor(area.humidity_entity_id);
    });
    Object.values(areasRegistry || {}).forEach((area: any) => {
      addSensor(area?.temperature_entity_id);
      addSensor(area?.humidity_entity_id);
    });
    return ids;
  });

  private _debouncedUpdate = () => {
    if (this._updateDebounceTimer) {
      clearTimeout(this._updateDebounceTimer);
    }
    this._updateDebounceTimer = window.setTimeout(() => {
      this.requestUpdate();
    }, 100);
  };

  render() {
    if (!this.hass || !this.config) {
      return html`<div class="loading">${this._t('common.loading')}</div>`;
    }

    // Desktop shows the Now playing bar inline below the page header, mobile
    // floats it just above the bottom navigation.
    const floatingNowPlaying = this._isMobile && !this._editMode && this._getNowPlayingPlayers().length > 0;
    const layoutClasses = {
      'layout-container': true,
      'sidebar-resizing': this._isResizingSidebar,
      'sidebar-collapsed': this._isDesktopAreaSidebarCollapsed(),
      'has-floating-now-playing': floatingNowPlaying,
      [tileActiveClass(this.config.settings)]: true,
    };

    return html`
      <div
        class=${classMap(layoutClasses)}
        style=${`--area-sidebar-width: ${this._areaSidebarWidth}px;`}
      >
        ${this._renderMobileOverlay()}
        ${this._renderSidebar()}
        ${!this._isMobile ? this._renderSidebarResizeHandle() : nothing}
        <div class="main-content" ?inert=${this._isMobile && this._mobileNavOpen}>
          ${this._selectedView === 'area' && !this._isMobile ? this._renderGlobalHeader() : nothing}
          <div
            class="content-area ${this._selectedView === 'home' ? 'home-content-area' : ''} ${this._selectedView === 'area' ? 'area-content-area' : ''} ${this._selectedView === 'settings' ? 'settings-content-area' : ''}"
            tabindex="-1"
            @scroll=${this._handleContentScroll}
          >
            ${this._selectedView === 'home'
              ? this._renderHomeView()
              : this._selectedView === 'area' && this._selectedArea
                ? this._renderAreaView()
                : this._selectedView === 'settings'
                  ? this._renderSettingsView()
                  : nothing}
          </div>
        </div>
      </div>
      ${floatingNowPlaying ? this._renderNowPlayingBar(true) : nothing}
      ${this._renderNotificationsPanel()}
    `;
  }

  private _renderSidebarResizeHandle() {
    const collapsed = this._isDesktopAreaSidebarCollapsed();

    return html`
      <button
        class="sidebar-collapse-toggle ${collapsed ? 'is-collapsed' : ''}"
        type="button"
        title=${collapsed ? this._t('sidebar.show') : this._t('sidebar.collapse')}
        aria-label=${collapsed ? this._t('sidebar.show') : this._t('sidebar.collapse')}
        aria-expanded=${String(!collapsed)}
        aria-controls="dd-areas-sidebar"
        @click=${this._toggleAreaSidebarCollapsed}
      >
        <ha-icon icon=${collapsed ? 'mdi:chevron-right' : 'mdi:chevron-left'}></ha-icon>
      </button>
      ${collapsed ? nothing : html`
      <button
        class="sidebar-resize-handle"
        type="button"
        role="separator"
        aria-label=${this._t('sidebar.resize')}
        aria-orientation="vertical"
        aria-valuemin=${SIDEBAR_MIN_WIDTH}
        aria-valuemax=${SIDEBAR_MAX_WIDTH}
        aria-valuenow=${this._areaSidebarWidth}
        title=${this._t('sidebar.resize_drag')}
        @pointerdown=${this._startSidebarResize}
        @keydown=${this._handleSidebarResizeKeydown}
      ></button>
      `}
    `;
  }

  private _renderMobileOverlay() {
    if (!this._isMobile) return nothing;

    return html`
      <div
        class="mobile-nav-overlay ${this._mobileNavOpen ? 'open' : ''}"
        @click=${() => this._closeMobileNav()}
      ></div>
    `;
  }

  /** Whether the Now playing settings include the current view. */
  private _nowPlayingShown(): boolean {
    return isNowPlayingShownOn(this.config?.settings, this._selectedView);
  }

  /** Players for the Now playing bar on the current view, most relevant first. */
  private _getNowPlayingPlayers(): NowPlayingPlayer[] {
    if (!this.hass || !this._nowPlayingShown()) return [];
    // The clock text changes every minute, so paused players drop out of the
    // bar within a minute after their grace period ends.
    return this._nowPlayingPlayers(this.hass, this.hass.states, this.config, getEntityRegistry(this.hass), this._currentTime);
  }

  private _nowPlayingPlayers = memoizeOne((
    hass: HomeAssistant,
    states: HomeAssistant['states'],
    config: DwainsDashboardConfig,
    _registry: unknown,
    _clock: string
  ): NowPlayingPlayer[] => pickNowPlayingEntityIds(getDomainStates(states, 'media_player'), {
    now: Date.now(),
    isVisible: (entityId) => isNowPlayingPlayerVisible(hass, config, entityId),
  }).map((entityId) => ({ entityId, roomName: nowPlayingRoomName(hass, config, entityId) })));

  private _renderNowPlayingBar(floating: boolean) {
    const players = this._getNowPlayingPlayers();
    if (!players.length) return nothing;
    return html`
      <dwains-dashboard-next-now-playing
        class=${floating ? 'floating' : 'inline'}
        .hass=${this.hass}
        .players=${players}
        .settings=${this.config?.settings}
        .floating=${floating}
      ></dwains-dashboard-next-now-playing>
    `;
  }

  private _renderNotificationsPanel() {
    if (!this._showNotificationsUi()) return nothing;

    const count = this._persistentNotifications.length;
    const hasNotifications = count > 0;

    return html`
      <div
        class="notifications-overlay ${this._notificationsOpen ? 'open' : ''}"
        @click=${this._closeNotifications}
      ></div>
      <section
        class="notifications-panel ${this._notificationsOpen ? 'open' : ''}"
        role="dialog"
        aria-modal="true"
        aria-label=${this._t('home.notifications')}
        aria-hidden=${String(!this._notificationsOpen)}
        ?inert=${!this._notificationsOpen}
        @keydown=${this._handleNotificationsKeydown}
      >
        <div class="notifications-head">
          <div class="notifications-title">
            <div class="notifications-title-row">
              <ha-icon icon="mdi:bell-outline"></ha-icon>
              <span>${this._t('home.notifications')}</span>
            </div>
            <div class="notifications-subtitle">
              ${hasNotifications
                ? `${count} ${this._t(count === 1 ? 'home.notification' : 'home.notifications').toLocaleLowerCase()}`
                : this._t('home.notifications_description')}
            </div>
          </div>
          <div class="notifications-actions">
            ${hasNotifications ? html`
              <button
                class="notifications-icon-button"
                type="button"
                title=${this._t('common.dismiss_all')}
                @click=${this._dismissAllPersistentNotifications}
              >
                <ha-icon icon="mdi:delete-sweep-outline"></ha-icon>
              </button>
            ` : nothing}
            <button
              class="notifications-icon-button"
              type="button"
              title=${this._t('common.refresh')}
              @click=${() => this._loadPersistentNotifications(true)}
            >
              <ha-icon icon="mdi:refresh"></ha-icon>
            </button>
            <button
              class="notifications-icon-button notifications-close"
              type="button"
              title=${this._t('common.close')}
              @click=${this._closeNotifications}
            >
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
        </div>

        <div class="notifications-list">
          ${this._notificationsLoading && !hasNotifications
            ? html`
                <div class="notifications-loading">
                  <ha-icon icon="mdi:loading"></ha-icon>
                  <span>${this._t('home.notifications_loading')}</span>
                </div>
              `
            : this._notificationsError
              ? html`
                  <div class="notifications-error">
                    <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
                    <span>${this._notificationsError}</span>
                  </div>
                `
              : hasNotifications
                ? this._persistentNotifications.map((notification) =>
                    this._renderPersistentNotification(notification)
                  )
                : html`
                    <div class="notifications-empty">
                      <ha-icon icon="mdi:bell-check-outline"></ha-icon>
                      <span>${this._t('home.notifications_empty')}</span>
                    </div>
                  `}
        </div>
      </section>
    `;
  }

  private _renderPersistentNotification(notification: PersistentNotification) {
    return html`
      <article class="notification-row">
        <div class="notification-icon">
          <ha-icon icon="mdi:bell-badge-outline"></ha-icon>
        </div>
        <div class="notification-copy">
          <div class="notification-title">${notification.title || this._t('home.notification')}</div>
          <div class="notification-message">${this._renderNotificationMessage(notification.message)}</div>
          ${notification.created_at ? html`
            <div class="notification-date">${this._formatNotificationDate(notification.created_at)}</div>
          ` : nothing}
        </div>
        <button
          class="notification-dismiss"
          type="button"
          title=${this._t('common.dismiss')}
          @click=${() => this._dismissPersistentNotification(notification.notification_id)}
        >
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </article>
    `;
  }

  /**
   * Notification messages are markdown (links like [text](url) are common).
   * Home Assistant's own <ha-markdown> renders and sanitizes them; it is not
   * always loaded yet, so fall back to plain text and re-render once it is.
   */
  private _renderNotificationMessage(message: string) {
    if (customElements.get('ha-markdown')) {
      return html`<ha-markdown class="notification-markdown" breaks .content=${message}></ha-markdown>`;
    }
    if (!this._waitingForHaMarkdown) {
      this._waitingForHaMarkdown = true;
      void customElements.whenDefined('ha-markdown').then(() => this.requestUpdate());
    }
    return message;
  }

  private _renderSidebar() {
    const classes = {
      sidebar: true,
      open: this._isMobile && this._mobileNavOpen
    };
    const showNotifications = this._showNotificationsUi();
    const hasNotifications = showNotifications && this._persistentNotifications.length > 0;

    return html`
      <nav
        class=${classMap(classes)}
        id="dd-areas-sidebar"
        tabindex="-1"
        aria-label=${this._t('home.areas')}
        ?inert=${(this._isMobile && !this._mobileNavOpen) || this._isDesktopAreaSidebarCollapsed()}
        @scroll=${this._handleSidebarScroll}
        @keydown=${this._handleMobileNavKeydown}
      >
        <div class="area-list" ${ref(this._sidebarListRef)}>
          <div
            class="area-button home-button ${this._selectedView === 'home' ? 'selected' : ''} ${hasNotifications ? 'has-notifications' : ''}"
          >
            <button
              class="area-button-action"
              type="button"
              aria-label=${this._t('sidebar.home')}
              aria-current=${this._selectedView === 'home' ? 'page' : nothing}
              @click=${() => this._selectView('home')}
            ></button>
            <div class="area-icon" aria-hidden="true">
              <ha-icon icon="mdi:home"></ha-icon>
            </div>
            <div class="area-info" aria-hidden="true">
              <div class="area-name">${this._t('sidebar.home')}</div>
            </div>
            ${this._renderHomeNotificationShortcut()}
            <ha-icon class="area-menu-chevron" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </div>

          ${this._renderAreaButtons()}
        </div>
      </nav>
    `;
  }

  /** Called by Lit when the sidebar area list is rendered or removed. */
  private _sidebarListRef = (element?: Element): void => {
    if (element === this._sidebarListEl) return;
    this._sidebarListResizeObserver?.disconnect();
    this._sidebarListEl = element instanceof HTMLElement ? element : undefined;
    if (!this._sidebarListEl) return;
    this._sidebarListResizeObserver ??= new ResizeObserver(entries => {
      const width = entries[entries.length - 1]?.contentRect.width ?? 0;
      const limits = sidebarAreaBadgeLimits(width);
      const current = this._sidebarBadgeLimits;
      // Only render again when the number of badges that fit changes.
      if (limits.length !== current.length || limits.some((limit, index) => limit !== current[index])) {
        this._sidebarBadgeLimits = limits;
      }
    });
    this._sidebarListResizeObserver.observe(this._sidebarListEl);
  };

  private _renderHomeNotificationShortcut() {
    if (!this._showNotificationsUi()) return nothing;

    const count = this._persistentNotifications.length;
    if (!count) return nothing;

    const label = `${count} ${this._t(count === 1 ? 'home.notification' : 'home.notifications').toLocaleLowerCase()}`;
    const displayCount = count > 99 ? '99+' : String(count);

    return html`
      <button
        class="home-notification-shortcut"
        type="button"
        title=${label}
        aria-label=${label}
        @click=${this._openNotificationsFromHomeShortcut}
      >
        <ha-icon icon="mdi:bell-outline"></ha-icon>
        <span class="home-notification-count">${displayCount}</span>
      </button>
    `;
  }

  private _groupAreasByFloor(areas: any[]): Record<string, any[]> {
    const grouped: Record<string, any[]> = {};

    areas.forEach(area => {
      // Use floor_id from the area itself
      let floorName = 'no_floor';

      if (area.floor_id && this.config?.floors) {
        const floor = this.config.floors.find((f: any) => f.floor_id === area.floor_id);
        if (floor?.name) {
          floorName = floor.name;
        }
      }

      if (!grouped[floorName]) {
        grouped[floorName] = [];
      }
      grouped[floorName]!.push(area);
    });

    return grouped;
  }

  private _getVisibleSortedAreas(): AreaConfig[] {
    if (!this.config?.areas) return [];

    // Use the sortAreas helper from the area-entities utils. The result is shared, do not mutate it.
    return this._visibleSortedAreas(this.config.areas, visibleAreasDisplay(this.config), ddLocale(this.hass));
  }

  private _visibleSortedAreas = memoizeOne((
    areas: AreaConfig[],
    areasDisplay: DwainsDashboardConfig['areas_display'],
    locale: string
  ): AreaConfig[] => sortAreas(areas, areasDisplay, locale));

  private _renderAreaButtons() {
    if (!this.config?.areas) return nothing;

    // Get visible areas (filtered and sorted)
    const visibleAreas = this._getVisibleSortedAreas();

    // Group areas by floor
    const groupedAreas = this._groupAreasByFloor(visibleAreas);

    // The floor registry is returned in Home Assistant's configured order.
    // Keep an explicit DD floor order when one exists, and place unassigned last.
    const configuredFloors = [...(this.config.floors || [])];
    const explicitFloorOrder = this.config.floors_display?.order || [];
    if (explicitFloorOrder.length) {
      const orderIndex = new Map(explicitFloorOrder.map((id, index) => [id, index]));
      configuredFloors.sort((a, b) =>
        (orderIndex.get(a.floor_id) ?? Number.MAX_SAFE_INTEGER) -
        (orderIndex.get(b.floor_id) ?? Number.MAX_SAFE_INTEGER)
      );
    }
    const floorNameIndex = new Map(configuredFloors.map((floor, index) => [floor.name, index]));
    const floorCollator = getCollator(ddLocale(this.hass), { numeric: true, sensitivity: 'base' });
    const sortedFloors = Object.entries(groupedAreas).sort(([a], [b]) => {
      if (a === 'no_floor') return 1;
      if (b === 'no_floor') return -1;
      const aIndex = floorNameIndex.get(a);
      const bIndex = floorNameIndex.get(b);
      if (aIndex !== undefined || bIndex !== undefined) {
        return (aIndex ?? Number.MAX_SAFE_INTEGER) - (bIndex ?? Number.MAX_SAFE_INTEGER);
      }
      return floorCollator.compare(a, b);
    });

    return sortedFloors.map(([floorName, areas]) => {
      const floorTitle = floorName === 'no_floor' ?
        this.hass.localize('ui.components.area-picker.no_floor') || this._t('home.unassigned_spaces') :
        floorName;

      return html`
        <div class="floor-section">
          <div class="floor-header">
            <h3>${floorTitle}</h3>
          </div>
          <div class="floor-areas">
            ${this._editMode && this._editor && this._selectedView === 'home' && !this._isMobile
              ? this._editor.sidebarList(floorName, areas, area => this._renderAreaButton(area, areas.length))
              : repeat(
                  areas,
                  area => area.area_id,
                  area => this._renderAreaButton(area, areas.length)
                )}
          </div>
        </div>
      `;
    });
  }

  private _renderAreaButton(area: any, areasInFloor = 1) {
    const areaData = this._getCachedAreaData(area);
    const isSelected = this._selectedArea === area.area_id;
    const hasPicture = area.picture ? true : false;
    const pictureContrastClass = hasPicture ? this._getPictureContrastClass(area.picture) : '';

    const sensors = [
      areaData.temperature,
      areaData.humidity,
      areaData.wattage
    ].filter(Boolean);
    const sensorsText = sensors.join(' • ');
    const areaBadges = getAreaStatusBadges(areaData, this._isAlarmTriggered());
    const urgentStatuses = this._areaUrgentStatusText(areaBadges);
    // Mobile: four places like the area cards. Desktop: as many as fit on
    // the tile, at most eight badges.
    const { visible: badges, hidden: hiddenBadges } = this._isMobile
      ? limitAreaStatusBadges(areaBadges, MOBILE_AREA_BADGE_LIMIT)
      : limitAreaStatusBadges(
          areaBadges,
          sidebarAreaBadgeLimit(this._sidebarBadgeLimits, areasInFloor),
          SIDEBAR_AREA_BADGE_MAX
        );

    // All badges are status indicators. The whole photo opens the room.
        return html`
          <div
            class="area-button ${isSelected ? 'selected' : ''} ${hasPicture ? 'has-picture' : ''} ${pictureContrastClass}"
          >
            <button
              class="area-button-action"
              type="button"
              aria-label=${[area.name, ...sensors, ...urgentStatuses].join(', ')}
              aria-current=${this._selectedView === 'area' && isSelected ? 'page' : nothing}
              @click=${() => this._selectArea(area.area_id)}
            ></button>
            ${hasPicture ? html`
              <div class="area-background">${(!this._isMobile || this._mobileNavOpen) && !this._isDesktopAreaSidebarCollapsed()
                ? this._roomPhoto(area.picture) : nothing}</div>
            ` : nothing}

            <div class="area-content">
              <!-- Top section: Name and sensors -->
              <div class="area-top-section" aria-hidden="true">
              <div class="area-name">${area.name}</div>
              ${sensorsText ? html`
                <div class="area-sensors">${sensorsText}</div>
              ` : nothing}
            </div>

              <!-- Bottom section: Icon and badges -->
              <div class="area-bottom-section">
                <!-- Left: Main area icon -->
                <div class="area-main-icon" aria-hidden="true">
                  <ha-icon icon=${getAreaIcon(area)}></ha-icon>
                </div>

                <!-- Right: status badges, urgent ones first -->
                <div class="area-info-badges">
                  ${badges.map(badge => html`
                    <span
                      aria-hidden="true"
                      class="info-badge status-badge ${badge.className} ${badge.urgent ? 'urgent' : ''}"
                      style=${this._areaBadgeStyle(badge)}
                    >
                      <ha-icon icon=${badge.icon}></ha-icon>
                      <span class="badge-count">${badge.count}</span>
                    </span>
                  `)}
                  ${hiddenBadges ? html`
                    <span
                      aria-hidden="true"
                      class="info-badge status-badge more"
                      title=${this._t('sidebar.more_status')}
                      @click=${() => this._selectArea(area.area_id)}
                    >+${hiddenBadges}</span>
                  ` : nothing}
                </div>
              </div>
            </div>
            <ha-icon class="area-menu-chevron" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </div>
        `;
  }

  private _areaBadgeStyle(badge: AreaStatusBadge): string {
    return `--badge-color: ${badge.color}; --area-badge-color: ${badge.color};`;
  }

  private _renderGlobalHeader() {
    const classes = {
      'global-header': true,
      'compact': this._headerCompact,
      'expanded': this._headerExpanded,
      'mobile': this._isMobile
    };

    return html`
      <header class=${classMap(classes)}>
        <div class="header-content">
          ${this._renderHeaderStatusCards()}

          ${!this._isMobile ? html`
            <div class="header-time-weather">
              ${this.config?.settings?.show_time !== false ? html`
                <div class="header-time-section" data-dd-wall-tablet-hold>
              <div class="header-time">${this._currentTime}</div>
              <div class="header-date">${this._currentDate}</div>
            </div>
          ` : nothing}
          ${this._renderWeatherDisplay()}
            </div>
          ` : nothing}
        </div>

        <!-- Expanded content section (always in DOM to avoid Lit marker invalidation) -->
        <div class="header-expanded-content" style=${this._headerExpanded ? '' : 'display:none'}>
          <div class="header-favorites">
            ${this._renderFavoritesSection()}
          </div>
        </div>

        ${this._selectedView !== 'home' ? this._renderHeaderExpandButton() : nothing}
      </header>
    `;
  }

  private _renderWeatherDisplay() {
    if (!this._weatherDisplayEnabled()) return nothing;

    const weatherEntity = this._getWeatherEntity();
    if (!weatherEntity) return nothing;
    const temperature = this._formatWeatherTemperature(weatherEntity);
    if (!temperature) return nothing;

    return html`
      <button
        class="weather-compact"
        type="button"
        title=${this._weatherTitle(weatherEntity)}
        aria-label=${this._weatherTitle(weatherEntity)}
        @click=${() => void this._openWeather(weatherEntity.entity_id)}
      >
        <span class="weather-icon-compact">
          <ha-icon icon=${weatherEntity.attributes.icon || 'mdi:weather-cloudy'}></ha-icon>
        </span>
        <span class="weather-temp-compact">
          ${temperature}
        </span>
      </button>
    `;
  }

  private _renderHeaderStatusCards() {
    const domains = this._getStatusDomains();

    return html`
      <div class="header-status-section">
        ${this._headerStatusCanScrollLeft ? html`
          <button
            class="header-status-scroll-button previous"
            type="button"
            title=${this._t('status.scroll_previous')}
            aria-label=${this._t('status.scroll_previous')}
            @click=${() => this._scrollHeaderStatus(-1)}
          >
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
        ` : nothing}
        <div
          class="header-status-scroll"
          ${ref(this._headerStatusScrollRef)}
          @scroll=${this._headerStatusScrollListener}
          @wheel=${this._handleHeaderStatusWheel}
        >
          <div class="header-status-track">
            ${repeat(
              domains,
              d => `${d.domain}-${d.statusKind || d.deviceClass || d.name}`,
              domain => html`
                <div
                  class="status-card-compact ${domain.domain} ${domain.value ? 'has-value' : ''} ${domain.urgent ? 'urgent' : ''} header-card"
                  style=${this._statusChipStyle(domain)}
                  role="button"
                  tabindex="0"
                  @click=${() => this._handleStatusCardClick(domain)}
                  @keydown=${(event: KeyboardEvent) => this._handleActivationKeydown(event, () => this._handleStatusCardClick(domain))}
                  data-domain=${domain.domain}
                  title=${this._statusCardTitle(domain)}
                  aria-label=${this._statusCardAccessibleLabel(domain)}
                >
                  <div class="status-card-icon-compact">
                    <ha-icon icon=${domain.icon}></ha-icon>
                    ${domain.count > 0 ? html`
                      <div class="status-card-badge-compact">${domain.count}</div>
                    ` : nothing}
                  </div>
                  <div class="status-card-title-compact">${domain.value || this._statusCardTitle(domain)}</div>
                  ${domain.value ? html`<div class="status-card-subtitle-compact">${domain.name}</div>` : nothing}
                </div>
              `
            )}
          </div>
        </div>
        ${this._headerStatusCanScrollRight ? html`
          <button
            class="header-status-scroll-button next"
            type="button"
            title=${this._t('status.scroll_next')}
            aria-label=${this._t('status.scroll_next')}
            @click=${() => this._scrollHeaderStatus(1)}
          >
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        ` : nothing}
      </div>
    `;
  }

  /**
   * Called by Lit when the status row is rendered or removed. The row itself
   * (width changes) and its track (chips added or removed) are observed.
   */
  private _headerStatusScrollRef = (element?: Element): void => {
    if (element === this._headerStatusScrollEl) return;
    this._headerStatusResizeObserver?.disconnect();
    this._headerStatusScrollEl = element instanceof HTMLElement ? element : undefined;
    if (this._headerStatusScrollEl) {
      this._headerStatusResizeObserver ??= new ResizeObserver(() => this._scheduleHeaderStatusScrollState());
      this._headerStatusResizeObserver.observe(this._headerStatusScrollEl);
      const track = this._headerStatusScrollEl.firstElementChild;
      if (track) this._headerStatusResizeObserver.observe(track);
    }
    // Lit calls refs while it renders; update the buttons afterwards.
    this._scheduleHeaderStatusScrollState();
  };

  private _headerStatusScrollListener = {
    handleEvent: () => this._scheduleHeaderStatusScrollState(),
    passive: true,
  };

  private _scheduleHeaderStatusScrollState(): void {
    if (this._headerStatusScrollRaf !== undefined) return;
    this._headerStatusScrollRaf = requestAnimationFrame(() => {
      this._headerStatusScrollRaf = undefined;
      this._updateHeaderStatusScrollState();
    });
  }

  private _updateHeaderStatusScrollState(): void {
    const scroller = this._headerStatusScrollEl;
    let canScrollLeft = false;
    let canScrollRight = false;
    if (scroller?.isConnected) {
      const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
      canScrollLeft = scroller.scrollLeft > 1;
      canScrollRight = scroller.scrollLeft < maxScrollLeft - 1;
    }
    if (this._headerStatusCanScrollLeft !== canScrollLeft) this._headerStatusCanScrollLeft = canScrollLeft;
    if (this._headerStatusCanScrollRight !== canScrollRight) this._headerStatusCanScrollRight = canScrollRight;
  }

  // A vertical mouse wheel scrolls the row sideways. Trackpads that already
  // scroll horizontally keep their own axis, and at the end of the row the
  // wheel is left alone.
  private _handleHeaderStatusWheel = (event: WheelEvent): void => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const canScroll = event.deltaY > 0 ? this._headerStatusCanScrollRight : this._headerStatusCanScrollLeft;
    const scroller = event.currentTarget as HTMLElement | null;
    if (!canScroll || !scroller) return;
    event.preventDefault();
    scroller.scrollLeft += event.deltaY;
  };

  private _scrollHeaderStatus(direction: -1 | 1): void {
    const scroller = this._headerStatusScrollEl;
    if (!scroller) return;
    scroller.scrollBy({ left: direction * Math.max(120, scroller.clientWidth * 0.7), behavior: 'smooth' });
  }

  private _renderHeaderExpandButton() {
    const extraCount = this._getHiddenStatusCount();

    return html`
      <button
        class="header-expand-button"
        type="button"
        aria-expanded=${this._headerExpanded ? 'true' : 'false'}
        aria-label=${this._t(this._headerExpanded ? 'favorites.hide_header' : 'favorites.show_header')}
        title=${this._t(this._headerExpanded ? 'favorites.hide_header' : 'favorites.show_header')}
        @click=${this._toggleHeader}
        data-extra-count=${ifDefined(extraCount || undefined)}
      >
        <ha-icon icon=${this._headerExpanded ? 'mdi:chevron-up' : 'mdi:chevron-down'}></ha-icon>
      </button>
    `;
  }

  private _statusChipStyle(domain: DomainCount): string {
    return `--status-color: ${statusColor(domain, Boolean(domain.urgent))};`;
  }

  private _statusCardTitle(domain: DomainCount): string {
    const activeLabel = this._statusCardActiveLabel(domain);
    if (activeLabel) {
      if (domain.count === 1 && domain.entities?.length === 1) {
        const areaName = this._entityAreaName(domain.entities[0]!);
        return areaName ? `${activeLabel.singular} · ${areaName}` : activeLabel.singular;
      }
      return activeLabel.plural(Math.max(domain.count, 2));
    }

    // Bij precies 1 actief: toon de ruimte ("Motion in Slaapkamer").
    if (domain.domain !== 'person' && domain.count === 1 && domain.entities?.length === 1) {
      const areaName = this._entityAreaName(domain.entities[0]!);
      if (areaName) return `${domain.name} · ${areaName}`;
    }
    return domain.name;
  }

  // The card title plus the value or count that is only shown visually.
  private _statusCardAccessibleLabel(domain: DomainCount): string {
    const title = this._statusCardTitle(domain);
    if (domain.value) return `${title}: ${domain.value}`;
    if (domain.count > 0) return `${title}: ${domain.count}`;
    return title;
  }

  private _statusLabel(key: string, count: number, plural = true): string {
    const localized = plural ? this._tp(key, count) : this._t(key, { count });
    const prefix = String(count);
    if (!localized.startsWith(prefix)) return localized;
    // "{count} lights on" becomes "Lights on"; the count is shown in its own badge.
    const label = localized.slice(prefix.length).trim();
    return label.charAt(0).toLocaleUpperCase() + label.slice(1);
  }

  // The plural label follows the actual count, so languages with several plural
  // forms (Russian) match the number shown in the badge.
  private _statusPair(key: string, plural = true): { singular: string; plural: (count: number) => string } {
    return {
      singular: this._statusLabel(key, 1, plural),
      plural: (count) => this._statusLabel(key, count, plural),
    };
  }

  private _statusCardActiveLabel(domain: DomainCount): { singular: string; plural: (count: number) => string } | undefined {
    if (domain.domain === 'person') return undefined;

    if (domain.domain === 'light') return this._statusPair('status.light_on');
    if (domain.domain === 'switch') return this._statusPair('status.switch_on');
    if (domain.domain === 'cover') {
      switch (domain.statusKind) {
        case 'window': return this._statusPair('status.window_open');
        case 'door': return this._statusPair('status.door_open');
        case 'gate': return this._statusPair('status.gate_open');
        case 'shading': return this._statusPair('status.shading_closed');
        default: return this._statusPair('status.cover_open');
      }
    }
    if (domain.domain === 'fan') return this._statusPair('status.fan_on');
    if (domain.domain === 'lock') return this._statusPair('status.lock_unlocked');
    if (domain.domain === 'climate') return this._statusPair('status.climate_active');
    if (domain.domain === 'media_player') return this._statusPair('status.media_playing');
    if (domain.domain === 'vacuum') return this._statusPair('status.vacuum_cleaning');
    if (domain.domain === 'alarm_control_panel') return this._statusPair('status.alarm_armed');

    if (domain.domain === 'binary_sensor') {
      switch (domain.deviceClass) {
        case 'door': return this._statusPair('status.door_open');
        case 'window': return this._statusPair('status.window_open');
        case 'opening': return this._statusPair('status.opening_open');
        case 'motion': return this._statusPair('status.motion_detected', false);
        case 'smoke': return this._statusPair('status.smoke_detected', false);
        case 'gas': return this._statusPair('status.gas_detected', false);
        case 'moisture': return this._statusPair('status.moisture_detected', false);
        case 'occupancy': return this._statusPair('status.occupancy_detected', false);
        case 'presence': return this._statusPair('status.presence_detected', false);
        case 'tamper': return this._statusPair('status.tamper_detected', false);
        case 'vibration': return this._statusPair('status.vibration_detected', false);
        case 'safety': return this._statusPair('status.safety_active', false);
        default: return undefined;
      }
    }

    return undefined;
  }

  private _entityAreaName(entityId: string): string | undefined {
    const areaId = resolveStatusEntityAreaId(this.hass, this.config, entityId);
    return areaId ? getAreaConfigMap(this.config).get(areaId)?.name : undefined;
  }

  private _homeDialog?: { key: HomeShortcut; refresh: () => void; close: () => void };
  private _openingHomeDialog = false;
  @state() private _personal = readPersonalHome();
  private _personalKey?: string;
  private _periodHour = 12;
  private _syncPersonal() {
    const key = personalHomeKey(this._dashSegment(), this.hass?.user?.id);
    if (key === this._personalKey) return;
    this._personalKey = key;
    try { this._personal = readPersonalHome(key ? localStorage.getItem(key) : null); }
    catch { this._personal = readPersonalHome(); }
  }

  private _savePersonal(patch: Partial<PersonalHome>): boolean {
    if (!this._personalKey || this._childLocked()) return false;
    const profile = { ...this._personal, ...patch };
    try {
      localStorage.setItem(this._personalKey, JSON.stringify(profile));
    } catch {
      return false;
    }
    const navChanged = this._personal.navigation !== profile.navigation;
    this._personal = profile;
    if (navChanged) window.dispatchEvent(new Event(HOME_PREFERENCES_CHANGED));
    return true;
  }

  private _period(): Period | undefined {
    const id = this._personal.nightEntity;
    const signal = id && this._isFavoriteEntityVisible(id) ? this.hass.states[id]?.state : undefined;
    return currentPeriod(this._personal, this._periodHour, signal);
  }

  private _personalChoices() {
    const sections = this._getVisibleHomeSections().filter(key =>
      (key !== 'areas' || this._isMobile || this._isDesktopAreaSidebarCollapsed()) &&
      (key !== 'now_playing' || !this._isMobile));
    const favorites = sections.includes('favorites') ? this._getEffectiveFavoriteEntities() : [];
    const registry = getEntityRegistry(this.hass);
    const signals = ['input_boolean', 'binary_sensor', 'sun'].flatMap(domain => getDomainStates(this.hass.states, domain))
      .filter(s => this._isFavoriteEntityVisible(s.entity_id) && !registry[s.entity_id]?.disabled_by)
      .map(s => ({ id: s.entity_id, name: s.attributes.friendly_name || s.entity_id }));
    return { sections, favorites, signals };
  }

  private _routineScenes() {
    return this._getVisibleHomeSections().includes('scenes') ? this._getHomeSceneItems() : [];
  }

  private async _openHomeDialog(key: HomeShortcut, opener: HTMLButtonElement) {
    if (this._openingHomeDialog || this._homeDialog || this._childLocked()) return;
    const owner = this._personalKey;
    const areaId = this._selectedArea || '';
    const active = () => this.isConnected && !this._editMode &&
      (key === 'history' ? this._selectedView === 'area' && this._selectedArea === areaId && Boolean(areaId) &&
        !getViewerHiddenAreaIdSet(this.config).has(areaId) && getAreaConfigMap(this.config).has(areaId)
        : this._selectedView === 'home') &&
      owner === this._personalKey && owner === personalHomeKey(this._dashSegment(), this.hass.user?.id) &&
      !this._childLocked();
    const bind: HomeDialogParams['bind'] = (refresh, close) => {
      this._homeDialog = { key, refresh, close };
      return () => {
        if (this._homeDialog?.refresh !== refresh) return;
        this._homeDialog = undefined;
        if (active() && opener.isConnected) opener.focus({ preventScroll: true });
      };
    };
    const params: HomeDialogParams = key === 'history' ? {
      key, active, bind,
      room: () => this._activityRoom(areaId),
      details: id => {
        if (active() && this._activityRoom(areaId).names.has(id)) this._showMoreInfo(id);
      },
    } : {
      key, active, bind,
      profile: () => this._personal,
      period: () => this._period(),
      choices: () => this._personalChoices(),
      entities: () => this._checkEntities(),
      scenes: () => this._routineScenes().map(item => ({
        ...item, name: this._homeSceneName(item.entityId), feedback: this._homeSceneFeedback[item.entityId],
      })),
      save: patch => active() && this._savePersonal(patch),
      details: id => {
        if (active() && this._checkEntities().some(row => row.state.entity_id === id)) this._showMoreInfo(id);
      },
      run: async id => {
        if (key === 'personal' || !active() || this._personal[key] !== id) return;
        const item = this._routineScenes().find(scene => scene.entityId === id);
        if (item && !item.unavailable) await this._runHomeScene(item);
      },
    };
    this._openingHomeDialog = true;
    try {
      await showHomeDialog(this, params);
    } finally {
      this._openingHomeDialog = false;
    }
  }

  private _checkEntities() {
    const excluded = getStatusExcludedEntityIdSet(this.config);
    const seen = new Set<string>();
    const rows: {state: HassEntity; area: AreaConfig}[] = [];
    for (const area of this._getVisibleSortedAreas()) {
      const hidden = getAreaHiddenEntityIdSet(this.config,area.area_id);
      for (const entity of filterHiddenDeviceEntities(this.hass,this.config,this._getAreaEntities(area.area_id))) {
        const id = entity.entity_id;
        const state = this.hass.states[id];
        if (!state || seen.has(id) || hidden.has(id) || excluded.has(id) ||
            isHiddenForViewer(this.hass,this.config,id) || !checkKind(state)) continue;
        seen.add(id);
        rows.push({ state, area });
      }
    }
    return rows;
  }

  private _primaryStatus(d: DomainCount) {
    return !d.urgent && (d.domain === 'light' || d.domain === 'lock' ||
      ['window','door','opening','garage_door','gate'].includes(d.deviceClass || d.statusKind || ''));
  }

  private _renderSmartHome(summary: TemplateResult | typeof nothing) {
    const status = this._homeInformationCardVisible('device_groups') && this._getVisibleHomeSections().includes('devices');
    const groups = status ? this._getStatusDomains().filter(d => this._primaryStatus(d)) : [];
    const checks: [Routine | 'personal',string][] = [['away','mdi:exit-run'],['sleep','mdi:weather-night'],['personal','mdi:tune-variant']];
    const unlocked = !this._childLocked();
    const batteries = status ? ['sensor', 'binary_sensor'].reduce((count, domain) => {
      for (const state of getDomainStates(this.hass.states, domain)) {
        const id = state.entity_id;
        if (!isLowBattery(state) || getStatusExcludedEntityIdSet(this.config).has(id) ||
            isHiddenForViewer(this.hass, this.config, id)) continue;
        const area = resolveStatusEntityAreaId(this.hass, this.config, id);
        if (isEntityVisibleInArea(this.hass, this.config, id, area, getEntityConfigMap(this.config).get(id), true)) count++;
      }
      return count;
    }, 0) : 0;
    const notices = this._renderNotices();
    if (!groups.length && !unlocked && !batteries && summary === nothing && notices === nothing) return nothing;
    return html`<section class="dd-smart" aria-label=${this._t('home.house_information')}>
      ${summary}
      ${notices}
      ${groups.length || batteries ? html`<div class="dd-overview">
        ${groups.map(d => html`<button type="button" data-domain=${d.domain} @click=${() => this._handleStatusCardClick(d)}>
          <ha-icon icon=${d.icon} style=${this._statusChipStyle(d)}></ha-icon>
          ${this._statusCardAccessibleLabel(d)}
        </button>`)}
        ${batteries ? html`<button type="button" @click=${() => this._openDeviceDomain('__maintenance__')}>
          <ha-icon icon="mdi:battery-low"></ha-icon>${this._tp('devices.low_battery',batteries)}
        </button>` : nothing}
      </div>` : nothing}
      ${unlocked ? html`<div class="dd-shortcuts">
        ${checks.map(([key, icon]) => html`<button type="button" aria-haspopup="dialog"
          @click=${(e: MouseEvent) => this._openHomeDialog(key, e.currentTarget as HTMLButtonElement)}>
          <ha-icon icon=${icon}></ha-icon>${this._t('smart.' + key)}</button>`)}
      </div>` : nothing}
    </section>`;
  }

  private _activityRoom(areaId: string) {
    const area = getAreaConfigMap(this.config).get(areaId);
    const names = new Map<string, string>();
    const registry = getEntityRegistry(this.hass);
    const visible = areaPageEntities(this._getFilteredAreaEntities(areaId), this.hass, this.config, areaId);
    for (const { entity_id: id, device_id } of visible) {
      const entity = this.hass.states[id];
      if (!entity || isHiddenForViewer(this.hass, this.config, id)) continue;
      const name = entity.attributes.friendly_name || registry[id]?.name || id;
      // Avoid repeating a motion sensor's measurement name after the device name.
      const motion = id.startsWith('binary_sensor.') && ['motion', 'occupancy', 'presence'].includes(entity.attributes.device_class);
      const device = motion && device_id ? this._entityDeviceName(id) || getDeviceConfigMap(this.config).get(device_id)?.name : undefined;
      const label = device && name === device + ' ' + registry[id]?.original_name ? device : name;
      names.set(id, registryEntityDisplayName(label, area?.name, this.config.settings, registry[id]?.name));
    }
    return { name: area?.name || areaId, names };
  }

  private _renderActivity() {
    return html`<div class="dd-activity">
      <button type="button" class="dd-secondary" aria-haspopup="dialog"
        @click=${(e: MouseEvent) => this._openHomeDialog('history', e.currentTarget as HTMLButtonElement)}>
        <ha-icon icon="mdi:history"></ha-icon>${this._t('smart.history')}
        <ha-icon icon="mdi:chevron-right"></ha-icon>
      </button>
    </div>`;
  }

  private _renderHomeView() {
    if (this._editMode && this._editor) return this._editor.renderHome();
    const period = this._period();
    const first = period && this._personal[period].first;
    const sections = prioritize(this._getVisibleHomeSections(), first ? [first] : []);

    return html`
      <div class="home-view" @pointerdown=${this._handleHomePointerDown}>
        ${this._renderHomeWelcome()}
        ${this._renderHomeAirAdvice()}
        ${sections.map(section => this._renderHomeSection(section))}
      </div>
    `;
  }

  private _buildAirAdvice = createAirAdviceCache();

  private _airAdviceRooms(): RoomAirAdvice[] {
    return this.config?.settings?.air_advice_enabled === true
      ? this._buildAirAdvice(this.hass, this.config, this._getWeatherEntity())
      : [];
  }

  private _airAdviceStatus(room: RoomAirAdvice): string {
    return room.shop ? this._t(`air.shop_${room.shop.state}`)
      : this._t(`air.basic_${room.basic || 'no_readings'}`);
  }

  private _airMinutes(value: number): string {
    return this._t('air.minutes', { value: new Intl.NumberFormat(ddLocale(this.hass), { maximumFractionDigits: 1 }).format(value) });
  }

  private _renderHomeAirAdvice() {
    const rooms = homeAirAdvice(this._airAdviceRooms());
    if (!rooms.length) return nothing;
    return html`
      <section class="air-advice air-advice-home" aria-labelledby="dd-home-air-advice">
        <h2 class="air-advice-title" id="dd-home-air-advice">
          <ha-icon icon="mdi:weather-windy" aria-hidden="true"></ha-icon>
          ${this._t('air.title')}
        </h2>
        <ul>
          ${rooms.map(room => {
            const minutes = room.shop?.remaining ?? room.shop?.minutes;
            return html`
              <li>
                <button type="button" @click=${() => this._selectArea(room.area.area_id)}>
                  <span><strong>${room.area.name}</strong> ${this._airAdviceStatus(room)}
                    ${minutes !== undefined && minutes > 0 ? html`<small>${this._airMinutes(minutes)}</small>` : nothing}
                  </span>
                  <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
                </button>
              </li>
            `;
          })}
        </ul>
      </section>
    `;
  }

  private _airAdviceReading(room: RoomAirAdvice, metric: typeof AIR_SENSOR_METRICS[number]): string | undefined {
    if (!room.shop) {
      const reading = room.readings[metric];
      return reading ? formatEntityStateWithUnit(this.hass, reading) : undefined;
    }
    const value = room.shop.readings[metric];
    if (value === undefined) return undefined;
    const fahrenheit = metric === 'temperature' && this.hass.config.unit_system.temperature === '°F';
    const unit = metric === 'co2' ? 'ppm' : metric === 'humidity' ? '%' : fahrenheit ? '°F' : '°C';
    const shown = new Intl.NumberFormat(ddLocale(this.hass), { maximumFractionDigits: 1 })
      .format(fahrenheit ? value * 9 / 5 + 32 : value);
    return formatValueWithUnit(shown, unit);
  }

  private _renderRoomAirAdvice(room: RoomAirAdvice) {
    const { shop } = room;
    const readings = AIR_SENSOR_METRICS.flatMap(metric => {
      const value = this._airAdviceReading(room, metric);
      return value ? [html`<span>${this._t(`air.metric_${metric}`)} ${value}</span>`] : [];
    });
    const roomId = shop?.roomId;
    const related = shop ? this._airAdviceRooms().flatMap(item =>
      item.shop?.roomId && item.area.area_id !== room.area.area_id
        ? [{ id: item.shop.roomId, name: item.area.name, via: item.shop.via }]
        : []
    ) : [];
    const names = (ids: string[]) => related.filter(item => ids.includes(item.id)).map(item => item.name).join(', ');
    const via = shop ? names(shop.via) : '';
    const shared = shop ? names(shop.shared) : '';
    const throughHere = shop && roomId ? related
      .filter(item => item.via.includes(roomId) && shop.shared.includes(item.id))
      .map(item => item.name).join(', ') : '';
    const duration = shop?.remaining ?? shop?.minutes;
    const running = Boolean(shop?.started || shop?.state === 'airing');
    const progress = running && shop?.minutes && shop.remaining !== undefined
      ? { max: shop.minutes, value: Math.max(0, shop.minutes - shop.remaining) }
      : undefined;
    const reason = shop?.reason && ['co2', 'humidity', 'mould', 'cooling'].includes(shop.reason)
      ? this._t(`air.reason_${shop.reason}`) : '';
    const actions: AirAdviceAction[] = [];
    if (shop?.roomId) {
      if (running) actions.push('end_airing');
      else if (['air', 'air_briefly', 'window_needed'].includes(shop.state)) actions.push('mark_aired', 'snooze');
    }
    return html`
      <section class="air-advice air-advice-room" aria-labelledby="dd-room-air-advice">
        <h2 class="air-advice-title" id="dd-room-air-advice">
          <ha-icon icon="mdi:weather-windy" aria-hidden="true"></ha-icon>
          ${this._t('air.title')}
        </h2>
        <p class="air-advice-line" aria-live="polite">
          <strong>${this._airAdviceStatus(room)}</strong>
          ${duration !== undefined && duration > 0 && room.priority > 0 ? html`<span>${this._t(running ? 'air.remaining' : 'air.estimated', { time: this._airMinutes(duration) })}</span>` : nothing}
        </p>
        ${reason ? html`<p class="air-advice-detail">${reason}</p>` : nothing}
        ${via && room.priority > 0 ? html`<p class="air-advice-detail">${this._t(shop && shop.routeDoors > 0 ? 'air.via_doors' : 'air.via', { rooms: via })}</p>` : nothing}
        ${room.priority > 0 && !via && (throughHere || shared) ? html`
          <p class="air-advice-detail">${this._t(throughHere ? 'air.shared_doors' : 'air.shared', { rooms: throughHere || shared })}</p>
        ` : nothing}
        ${progress ? html`<progress max=${progress.max} value=${progress.value} aria-label=${this._t('air.shop_airing')}></progress>` : nothing}
        ${readings.length ? html`<p class="air-advice-readings">${readings}</p>` : nothing}
        ${shop ? html`<p class="air-advice-source">SmartHomeShop</p>` : nothing}
        ${actions.length ? html`
          <div class="air-advice-actions">
            ${actions.map(action => html`
              <button type="button" ?disabled=${this._airActionBusy} @click=${() => void this._sendAirAdviceAction(room, action)}>
                ${this._t(`air.action_${action}`)}
              </button>
            `)}
          </div>
        ` : nothing}
      </section>
    `;
  }

  private async _sendAirAdviceAction(room: RoomAirAdvice, action: AirAdviceAction): Promise<void> {
    const shop = room.shop;
    if (!shop?.roomId || this._airActionBusy) return;
    if (this._childLocked()) {
      this._showToast(this._t('child_lock.blocked'));
      return;
    }
    this._airActionBusy = true;
    try {
      await this.hass.callWS({ type: `smarthomeshop/air/${action}`, room_id: shop.roomId });
      this._showToast(this._t('action.command_sent'));
    } catch (error) {
      const open = typeof error === 'object' && error && 'code' in error && error.code === 'window_open';
      this._showToast(this._t(open ? 'air.window_open' : 'air.action_failed'));
    } finally {
      this._airActionBusy = false;
    }
  }

  private _getHomeSectionsOrder(): HomeSectionKey[] {
    return normalizeHomeSectionsOrder(this.config?.settings?.home_sections_order);
  }

  private _getVisibleHomeSections(): HomeSectionKey[] {
    const hidden = new Set(resolveHiddenHomeSections(this.config?.settings));
    const forceAreas = this._isDesktopAreaSidebarCollapsed();
    return this._getHomeSectionsOrder().filter(section => !hidden.has(section) || (forceAreas && section === 'areas'));
  }

  private _homeInformationCardVisible(card: HomeInformationCardKey): boolean {
    const hidden = new Set(normalizeHiddenHomeInformationCards(this.config?.settings?.home_information_cards_hidden));
    return !hidden.has(card);
  }

  private _renderHomeSection(section: HomeSectionKey) {
    switch (section) {
      case 'now_playing':
        // Phones float the bar above the bottom navigation instead.
        return !this._isMobile ? this._renderNowPlayingBar(false) : nothing;
      case 'today':
        return this._renderHomeToday();
      case 'summaries':
        return this._renderHomeSummaries();
      case 'cameras':
        return this._renderHomeCameras();
      case 'areas':
        return this._renderMobileHomeAreas();
      case 'devices':
        return this._renderHomeStatusCards();
      case 'todos':
        return this._renderHomeTodos();
      case 'custom_cards':
        return this._renderHomeCustomCards();
      case 'favorites':
        return this._renderFavorites();
      case 'scenes':
        return this._renderHomeScenes();
      default:
        return nothing;
    }
  }

  /**
   * Mobile heading of a Home section: the section's own icon and title, with
   * the grid/carousel toggle and "See all" as small buttons at the end.
   */
  private _renderMobileSectionHeading(
    section: HomeSectionKey,
    title: string,
    options: {
      toggle?: { gridMode: boolean; title: string; label: string; onToggle: (event: Event) => void };
      onSeeAll?: (event: Event) => void;
    } = {}
  ) {
    const { toggle, onSeeAll } = options;
    return html`
      <div class="mobile-section-heading">
        <div class="mobile-section-title">
          <span class="mobile-section-icon" aria-hidden="true">
            <ha-icon icon=${HOME_SECTION_META[section].icon}></ha-icon>
          </span>
          <span class="mobile-section-title-label">${title}</span>
        </div>
        ${toggle || onSeeAll ? html`
          <div class="mobile-section-tools">
            ${toggle ? html`
              <button
                class="mobile-section-toggle"
                type="button"
                title=${toggle.title}
                aria-label=${toggle.label}
                @click=${toggle.onToggle}
              >
                <ha-icon icon=${toggle.gridMode ? 'mdi:view-carousel-outline' : 'mdi:view-grid-outline'}></ha-icon>
              </button>
            ` : nothing}
            ${onSeeAll ? html`
              <button
                class="mobile-section-action"
                type="button"
                aria-label=${`${this._t('common.see_all')} · ${title}`}
                @click=${onSeeAll}
              >
                <span>${this._t('common.see_all')}</span>
                <ha-icon icon="mdi:chevron-right"></ha-icon>
              </button>
            ` : nothing}
          </div>
        ` : nothing}
      </div>
    `;
  }

  private _renderHomeSummaries() {
    const summaries = this._getHomeSummaryCards();
    if (!summaries.length) return nothing;

    return html`
      <section class="home-summaries-section">
        <div class="home-status-heading">
          <ha-icon icon="mdi:clipboard-list-outline"></ha-icon>
          <span>${this._t('home.summaries')}</span>
        </div>
        ${this._renderMobileSectionHeading('summaries', this._t('home.summaries'))}
        <div class="home-summary-list">
          ${repeat(
            summaries,
            summary => summary.key,
            summary => html`
              <button
                class="home-summary-card ${summary.key}"
                type="button"
                style=${`--summary-color: ${summary.color};`}
                @click=${() => this._openHomeAssistantPage(summary.path)}
              >
                <span class="home-summary-icon">
                  <ha-icon icon=${summary.icon}></ha-icon>
                </span>
                <span class="home-summary-copy">
                  <span class="home-summary-title">${summary.label}</span>
                  <span class="home-summary-subtitle">${summary.subtitle}</span>
                </span>
                <span class="home-summary-chevron">
                  <ha-icon icon="mdi:chevron-right"></ha-icon>
                </span>
              </button>
            `
          )}
        </div>
      </section>
    `;
  }

  private _renderHomeTodos() {
    const todoEntities = this._getHomeTodoEntities();
    if (!todoEntities.length) return nothing;

    const sectionTitle = this._t('home_section.todos.label');

    return html`
      <section class="home-todos-section">
        <div class="home-status-heading">
          <ha-icon icon="mdi:format-list-checks"></ha-icon>
          <span>${sectionTitle}</span>
        </div>
        ${this._renderMobileSectionHeading('todos', sectionTitle)}
        <div class="home-todos-grid">
          ${repeat(
            todoEntities,
            entityId => entityId,
            entityId => html`
              <div class="home-todo-card" data-entity=${entityId}>
                <dwains-dashboard-next-card-host
                  eager
                  .hass=${this.hass}
                  .config=${{
                    type: 'todo-list',
                    entity: entityId,
                    title: this.hass.states[entityId]?.attributes?.friendly_name ||
                      getEntityRegistry(this.hass)[entityId]?.name ||
                      entityId,
                  }}
                ></dwains-dashboard-next-card-host>
              </div>
            `
          )}
        </div>
      </section>
    `;
  }

  private _getHomeCustomCards(): HomeCustomCard[] {
    const cards = this.config?.home_custom_cards;
    if (!Array.isArray(cards)) return [];

    return cards.filter(entry =>
      Boolean(entry?.id) &&
      Boolean(entry?.card) &&
      typeof entry.card === 'object' &&
      typeof entry.card.type === 'string'
    );
  }

  private _renderHomeCustomCards() {
    const cards = this._getHomeCustomCards();
    if (!cards.length) return nothing;

    const sectionTitle = this._t('home_section.custom_cards.label');
    return html`
      <section class="home-custom-cards-section">
        <div class="home-status-heading">
          <ha-icon icon="mdi:cards-outline"></ha-icon>
          <span>${sectionTitle}</span>
        </div>
        ${this._renderMobileSectionHeading('custom_cards', sectionTitle)}
        <div class="home-custom-cards-grid">
          ${repeat(
            cards,
            entry => entry.id,
            entry => html`
              <div class="home-custom-card">
                <dwains-dashboard-next-card-host
                  eager
                  .hass=${this.hass}
                  .config=${entry.card}
                ></dwains-dashboard-next-card-host>
              </div>
            `
          )}
        </div>
      </section>
    `;
  }

  /** The to-do lists on Home in the chosen order; with `all` also the ones that are left out. */
  private _getHomeTodoEntities(all = false): string[] {
    const entities = this._visibleTodoEntities();
    return all ? entities : arrangeTodos(entities, this.config?.settings);
  }

  private _visibleTodoEntities(): string[] {
    if (!this.hass) return [];
    const entities = this._homeTodoEntities(this.hass.states, getEntityRegistry(this.hass) as unknown as HomeAssistant['entities'], this.hass.language);
    return this.config?.viewer
      ? entities.filter(entityId => !isHiddenForViewer(this.hass, this.config, entityId))
      : entities;
  }

  private _homeTodoEntities = memoizeOne((
    states: HomeAssistant['states'],
    registry: HomeAssistant['entities'],
    language: string
  ): string[] => {
    // Same order as `a.localeCompare(b, language)`.
    const collator = getCollator(language);
    return getDomainStates(states, 'todo')
      .map(state => state.entity_id)
      .filter(entityId => entityId.startsWith('todo.'))
      .filter(entityId => {
        const state = states[entityId];
        const entry = registry?.[entityId] as any;
        if (!state) return false;
        return !['unavailable', 'unknown'].includes(String(state.state).toLowerCase()) &&
          !entry?.hidden_by &&
          !entry?.disabled_by &&
          entry?.entity_category !== 'diagnostic' &&
          entry?.entity_category !== 'config';
      })
      .sort((left, right) => {
        const leftName = states[left]?.attributes?.friendly_name || registry?.[left]?.name || left;
        const rightName = states[right]?.attributes?.friendly_name || registry?.[right]?.name || right;
        return collator.compare(String(leftName), String(rightName));
      });
  });

  /**
   * Repairs, updates and discovered devices all open /config pages that only
   * administrators can use. Other users do not see them, and they do not count
   * towards the "items need attention" line in the greeting either.
   */
  private _getHomeSummaryCards(): HomeSummaryCard[] {
    if (!this.hass?.user?.is_admin) return [];

    const cards: HomeSummaryCard[] = [];
    const updateCount = this._getUpdateEntityCount();

    if (this._repairsIssueCount > 0) {
      cards.push({
        key: 'repairs',
        label: this._t('home.repairs'),
        subtitle: this._tp('summary.issue', this._repairsIssueCount),
        icon: 'mdi:wrench',
        color: '#f59e0b',
        count: this._repairsIssueCount,
        path: '/config/repairs',
      });
    }

    if (updateCount > 0) {
      cards.push({
        key: 'updates',
        label: this._t('home.updates'),
        subtitle: this._tp('summary.update_available', updateCount),
        icon: 'mdi:package-up',
        color: '#0ea5e9',
        count: updateCount,
        path: '/config/updates',
      });
    }

    if (this._discoveredDeviceCount > 0) {
      cards.push({
        key: 'discovered',
        label: this._t('home.devices_discovered'),
        subtitle: this._tp('summary.device_to_add', this._discoveredDeviceCount),
        icon: 'mdi:devices',
        color: '#1494aa',
        count: this._discoveredDeviceCount,
        path: '/config/integrations',
      });
    }

    return cards;
  }

  private _openHomeAssistantPage(path: string): void {
    this._closeMobileNav();
    navigateHomeAssistant(path);
  }

  private _renderHomeWelcome() {
    const userName = this.hass?.user?.name || 'User';
    const greeting = this._getGreeting();
    const weatherEntity = this._weatherDisplayEnabled() ? this._getWeatherEntity() : undefined;
    const weatherTemperature = this._formatWeatherTemperature(weatherEntity);
    const userPicture = this._getWelcomeUserPicture(userName);
    const userInitials = this._userInitials(this.hass?.user?.name || '');
    const alarmContent = this._renderHomeAlarm();
    const urgentStatuses = this._homeUrgentStatuses();
    const snapshot = this._getHomeSnapshotText();

    return html`
      <div class="home-welcome">
        <div class="welcome-content">
          <div class="welcome-alert-announcement" role="status">
            ${urgentStatuses.map(domain => this._statusCardAccessibleLabel(domain)).join('. ')}
          </div>
          <div class="welcome-header">
            <div class="welcome-user">
              <button
                class="welcome-avatar"
                type="button"
                title=${this._t('navigation.profile_settings')}
                aria-label=${this._t('navigation.profile_settings')}
                @click=${this._openProfileSettings}
              >
                ${userPicture
                  ? html`<img src=${userPicture} alt=${userName} />`
                  : userInitials
                    ? html`<span class="welcome-avatar-initials" aria-hidden="true">${userInitials}</span>`
                    : html`<ha-icon icon="mdi:account"></ha-icon>`}
              </button>
              <div class="welcome-copy" data-dd-wall-tablet-hold>
                <div class="welcome-text">
                  <span class="welcome-greeting">${greeting},</span>
                  <span class="welcome-name">${userName}</span>
                  <span class="welcome-title">${greeting}, ${userName}</span>
                </div>
                ${snapshot ? html`<div class="welcome-return">${snapshot}</div>` : nothing}
              </div>
            </div>
            <div class="welcome-actions">
              ${this._renderChildLock()}
              ${this._canEditLayout() ? html`
                <button
                  class="welcome-action"
                  type="button"
                  data-edit-button
                  title=${this._t('edit.home')}
                  aria-label=${this._t('edit.home')}
                  @click=${this._startEdit}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>
              ` : nothing}
              ${this._canManageDashboard() ? html`
                <button
                  class="welcome-action"
                  type="button"
                  title=${this._t('sidebar.dashboard_settings')}
                  @click=${this._openDashboardSettings}
                >
                  <ha-icon icon="mdi:cog-outline"></ha-icon>
                </button>
              ` : nothing}
              ${this._showNotificationsUi() ? html`
                <button
                  class="welcome-action"
                  type="button"
                  title=${this._t('home.notifications')}
                  aria-label=${this._t('home.notifications')}
                  @click=${(event: Event) => this._openNotifications(event.currentTarget as HTMLElement)}
                >
                  <ha-icon icon="mdi:bell-outline"></ha-icon>
                  ${this._persistentNotifications.length
                    ? html`<span class="welcome-action-badge">${this._persistentNotifications.length}</span>`
                    : nothing}
                </button>
              ` : nothing}
            </div>
            <div class="welcome-time-section" data-dd-wall-tablet-hold>
              <div class="welcome-time">${this._currentTime}</div>
              <div class="welcome-date">${this._currentDate}</div>
            </div>
          </div>
          ${this._renderSmartHome(alarmContent !== nothing || weatherTemperature ? html`
            <div class="welcome-subheader">
              ${alarmContent}
              ${weatherEntity && weatherTemperature ? html`
                <button
                  class="welcome-weather"
                  type="button"
                  title=${this._weatherTitle(weatherEntity)}
                  aria-label=${this._weatherTitle(weatherEntity)}
                  @click=${() => void this._openWeather(weatherEntity.entity_id)}
                >
                  <ha-icon icon=${weatherEntity.attributes.icon || 'mdi:weather-cloudy'}></ha-icon>
                  <span class="weather-temp">${weatherTemperature}</span>
                  <span class="weather-label">${this._t('home.outside')}</span>
                </button>
              ` : nothing}
            </div>
          ` : nothing)}
          ${urgentStatuses.length ? html`
            <div class="welcome-alerts">
              ${urgentStatuses.map(domain => html`
                <button
                  class="welcome-alert"
                  type="button"
                  aria-label=${this._statusCardAccessibleLabel(domain)}
                  @click=${() => this._handleStatusCardClick(domain)}
                >
                  <ha-icon icon=${domain.icon} aria-hidden="true"></ha-icon>
                  <span>${this._statusCardTitle(domain)}</span>
                  ${domain.count > 1 ? html`<span class="welcome-alert-count" aria-hidden="true">${domain.count}</span>` : nothing}
                </button>
              `)}
            </div>
          ` : nothing}
        </div>
      </div>
    `;
  }

  private _renderNotices() {
    const notices = activeNotices(this.config?.settings, this.hass?.states, this._dismissedNotices)
      .filter(({ notice }) => !isHiddenForViewer(this.hass, this.config, notice.entity));
    if (!notices.length) return nothing;
    return html`
      <div class="welcome-notices">
        ${repeat(notices, ({ notice }) => notice.id, active => this._renderNotice(active))}
      </div>
    `;
  }

  private _renderNotice({ notice, state }: ActiveNotice) {
    const domain = notice.entity.split('.')[0] || '';
    const icon = notice.icon || getEntityRegistry(this.hass)[notice.entity]?.icon || state.attributes?.icon ||
      getDeviceClassIcon(domain, state.attributes?.device_class) || getDomainIcon(domain);
    const name = this._entityDisplayName(state);
    const value = this._formatFavoriteState(state);
    const dismiss = notice.tap === 'dismiss';
    const label = notice.text || `${name} · ${value}`;
    return html`
      <button
        class="welcome-notice"
        type="button"
        style=${`--notice-color: ${getDomainColor(domain, state.attributes?.device_class)};`}
        title=${dismiss ? this._t('notices.dismiss_named', { name: label }) : label}
        aria-label=${dismiss ? this._t('notices.dismiss_named', { name: label }) : label}
        @click=${() => {
          if (!dismiss) {
            this._showMoreInfo(notice.entity);
            return;
          }
          this._dismissedNotices = dismissNotice(noticeOccurrence(notice, state));
          this.requestUpdate();
        }}
      >
        <ha-icon icon=${icon} aria-hidden="true"></ha-icon>
        <span class="welcome-notice-text">${notice.text || name}</span>
        ${notice.text ? nothing : html`<span class="welcome-notice-value">${value}</span>`}
        ${dismiss ? html`<ha-icon class="welcome-notice-close" icon="mdi:close" aria-hidden="true"></ha-icon>` : nothing}
      </button>
    `;
  }

  private _renderHomeToday() {
    const hass = this.hass;
    const calendars = chosenCalendars(this.config?.settings, hass?.states)
      .filter(id => !isHiddenForViewer(hass, this.config, id));
    // The section appears once a calendar was chosen.
    if (!calendars.length) return nothing;
    const lists = this.config?.settings?.today_todos === false ? [] : this._getHomeTodoEntities(true);
    const title = this._t('home_section.today.label');
    return html`
      <section class="home-today-section">
        <div class="home-status-heading">
          <ha-icon icon="mdi:calendar-today"></ha-icon>
          <span>${title}</span>
        </div>
        ${this._renderMobileSectionHeading('today', title, {
          onSeeAll: () => void showCalendarDialog(this, { calendars }),
        })}
        <dwains-dashboard-next-today-card
          .hass=${hass}
          .calendars=${this._stableList('calendars', calendars)}
          .lists=${this._stableList('lists', lists)}
          @dd-open-calendar=${(event: CustomEvent<{ day?: Date }>) => void showCalendarDialog(this, {
            calendars,
            ...(event.detail.day ? { day: event.detail.day } : {}),
          })}
        ></dwains-dashboard-next-today-card>
      </section>
    `;
  }

  private _stableLists = new Map<string, string[]>();

  /** The same array while its contents are the same, so the child does not render again. */
  private _stableList(key: string, list: string[]): string[] {
    const known = this._stableLists.get(key);
    if (known && known.length === list.length && known.every((id, index) => id === list[index])) return known;
    this._stableLists.set(key, list);
    return list;
  }

  private _homeUrgentStatuses(): DomainCount[] {
    if (!this._homeInformationCardVisible('device_groups') ||
        !this._getVisibleHomeSections().includes('devices')) return [];
    return this._getStatusDomains().filter(domain => domain.urgent && domain.domain !== 'alarm_control_panel');
  }

  private _renderHomeStatusCards() {
    const domains = this._getStatusDomains();
    const visibleDomains = this._homeInformationCardVisible('device_groups')
      ? domains.filter(d =>
          d.domain !== 'person' &&
          d.domain !== 'wattage' &&
          d.domain !== 'camera' && !this._primaryStatus(d) &&
          (!d.urgent || d.domain === 'alarm_control_panel')
        )
      : [];
    const gridMode = this._mobileHomeDevicesLayout === 'grid';
    const domainCards = () => visibleDomains.map(domain => html`
        <div
          class="home-status-card ${domain.domain} ${domain.value ? 'has-value' : ''} ${domain.urgent ? 'urgent' : ''}"
          style=${this._statusChipStyle(domain)}
          role="button"
          tabindex="0"
          @click=${() => this._handleStatusCardClick(domain)}
          @keydown=${(event: KeyboardEvent) => this._handleActivationKeydown(event, () => this._handleStatusCardClick(domain))}
          data-domain=${domain.domain}
          title=${this._statusCardTitle(domain)}
          aria-label=${this._statusCardAccessibleLabel(domain)}
        >
          <div class="status-card-icon">
            <ha-icon icon=${domain.icon}></ha-icon>
            ${domain.count > 0 ? html`
              <div class="status-card-badge">${domain.count}</div>
            ` : nothing}
          </div>
          ${domain.value ? html`<div class="status-card-value">${domain.value}</div>` : nothing}
          <div class="status-card-title">${this._statusCardTitle(domain)}</div>
        </div>
      `);
    const cards = normalizeHomeInformationOrder(this.config?.settings?.home_information_cards_order)
      .filter(key => this._homeInformationCardVisible(key))
      .flatMap(key => (key === 'device_groups' ? domainCards() : [this._renderInformationCard(key)]))
      .filter(card => card !== nothing);

    if (!cards.length) return nothing;

    return html`
      <div class="home-status-section layout-${this._mobileHomeDevicesLayout}">
        <div class="home-status-heading">
          <ha-icon icon="mdi:view-dashboard-outline"></ha-icon>
          <span>${this._t('home.house_information')}</span>
        </div>
        ${this._renderMobileSectionHeading('devices', this._t('home.house_information'), {
          toggle: {
            gridMode,
            title: gridMode ? this._t('home.swipe_house_information') : this._t('home.show_all_house_information'),
            label: gridMode ? this._t('home.switch_house_information_swipe') : this._t('home.show_all_house_information'),
            onToggle: this._toggleMobileHomeDevicesLayout,
          },
          onSeeAll: this._openMobileDeviceSwitcher,
        })}
        <div class="home-status-grid">
          ${cards}
        </div>
      </div>
    `;
  }

  /** One of the fixed house information cards; the device groups are a card each. */
  private _renderInformationCard(key: HomeInformationCardKey) {
    switch (key) {
      case 'people': return this._renderHousePersonsStatusCard();
      case 'climate': return this._renderHouseClimateStatusCard('indoor');
      case 'outdoor_climate': return this._renderHouseClimateStatusCard('outdoor');
      case 'power': return this._renderHousePowerStatusCard();
      default: return nothing;
    }
  }

  private _renderHomeCameras() {
    const cameras = this._getHomeAreaCameras();
    if (!cameras.length) return nothing;
    const gridMode = this._mobileHomeCamerasLayout === 'grid';

    return html`
      <section class="home-camera-section layout-${this._mobileHomeCamerasLayout}">
        <div class="home-status-heading">
          <ha-icon icon="mdi:cctv"></ha-icon>
          <span>${this._t('home.cameras')}</span>
        </div>
        ${this._renderMobileSectionHeading('cameras', this._t('home.cameras'), {
          toggle: {
            gridMode,
            title: gridMode ? this._t('home.swipe_cameras') : this._t('home.show_all_cameras'),
            label: gridMode ? this._t('home.switch_cameras_swipe') : this._t('home.show_all_cameras'),
            onToggle: this._toggleMobileHomeCamerasLayout,
          },
        })}
        <div class="home-camera-grid">
          ${repeat(
            cameras,
            camera => `${camera.areaId}-${camera.entityId}`,
            camera => this._renderHomeCameraCard(camera)
          )}
        </div>
      </section>
    `;
  }

  private _renderHomeCameraCard(camera: HomeAreaCamera) {
    return html`
      <button
        class="home-camera-card ${isWideTile(this.config?.settings, 'cameras', camera.entityId) ? 'wide' : ''}"
        type="button"
        title=${camera.name}
        @click=${() => this._showMoreInfo(camera.entityId)}
      >
        ${camera.imageUrl
          ? html`<div class="home-camera-image"><img class="dd-room-img" loading="lazy" decoding="async" alt="" src=${camera.imageUrl}></div>`
          : html`
              <div class="home-camera-placeholder">
                <ha-icon icon="mdi:cctv"></ha-icon>
              </div>
            `}
        <div class="home-camera-content">
          <div class="home-camera-top">
            <div class="home-camera-area-icon">
              <ha-icon icon=${camera.areaIcon}></ha-icon>
            </div>
          </div>
          <div class="home-camera-copy">
            <div class="home-camera-name">${camera.name}</div>
            <div class="home-camera-meta">${camera.areaName} · ${camera.state}</div>
          </div>
        </div>
      </button>
    `;
  }

  /** The cameras on Home, or the ones that were hidden there. */
  private _getHomeAreaCameras(hiddenOnes = false): HomeAreaCamera[] {
    const cameras: HomeAreaCamera[] = [];
    const hiddenCameras = new Set(this.config?.settings?.home_cameras_hidden || []);
    const configuredOrder = this.config?.settings?.home_camera_order || [];
    const orderIndex = new Map(configuredOrder.map((entityId, index) => [entityId, index]));

    this._getVisibleSortedAreas().forEach(area => {
      const cameraEntities = this._getFilteredAreaEntities(area.area_id)
        .filter(entity => entity.entity_id.startsWith('camera.'))
        .filter(entity => hiddenCameras.has(entity.entity_id) === hiddenOnes)
        .filter(entity => {
          const state = this.hass?.states?.[entity.entity_id]?.state;
          return Boolean(state && state !== 'unavailable' && state !== 'unknown');
        });

      cameraEntities.forEach(cameraEntity => {
        const stateObj = this.hass.states[cameraEntity.entity_id];
        const name = stateObj?.attributes?.friendly_name || cameraEntity.entity_id;
        const state = stateObj ? this.hass.formatEntityState(stateObj) : this._t('common.unknown');
        const imageUrl = this._getCameraImageUrl(cameraEntity.entity_id);
        const camera: HomeAreaCamera = {
          areaId: area.area_id,
          areaName: area.name,
          areaIcon: getAreaIcon(area),
          entityId: cameraEntity.entity_id,
          name,
          state,
        };

        if (imageUrl) camera.imageUrl = imageUrl;
        cameras.push(camera);
      });
    });

    return cameras.sort((a, b) => {
      const ai = orderIndex.get(a.entityId);
      const bi = orderIndex.get(b.entityId);
      if (ai !== undefined || bi !== undefined) {
        return (ai ?? Number.MAX_SAFE_INTEGER) - (bi ?? Number.MAX_SAFE_INTEGER);
      }
      return 0;
    });
  }

  private _getCameraImageUrl(entityId: string): string | undefined {
    const stateObj = this.hass?.states?.[entityId];
    if (!stateObj) return undefined;

    const entityPicture = stateObj.attributes?.entity_picture;
    const token = stateObj.attributes?.access_token;
    const baseUrl = typeof entityPicture === 'string' && entityPicture
      ? entityPicture
      : token
        ? `/api/camera_proxy/${entityId}?token=${encodeURIComponent(token)}`
        : '';

    if (!baseUrl) return undefined;

    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}dd_cache=${encodeURIComponent(stateObj.last_updated || stateObj.last_changed || '')}`;
  }

  private _renderHousePowerStatusCard() {
    const powerUsage = this._getHousePowerUsage();
    if (!powerUsage.sensorCount) return nothing;

    const subtitle = powerUsage.sensorCount
      ? powerSensorCountLabel(this.hass, powerUsage)
      : this._t('home.no_live_power_sensors');

    return html`
      <div
        class="home-status-card house-power-card wattage ${powerUsage.sensorCount ? 'has-power' : 'is-empty'}"
        @click=${this._showHousePower}
        @keydown=${this._handleHousePowerKeydown}
        data-domain="wattage"
        role="button"
        tabindex="0"
        aria-label=${`${this._t('home.house_power_usage')}: ${powerUsage.formattedTotal}`}
      >
        <div class="house-power-head">
          <div class="status-card-icon house-power-icon">
            <ha-icon icon="mdi:flash"></ha-icon>
          </div>
          <div class="house-power-copy">
            <div class="house-power-title">${this._t('home.house_power_usage')}</div>
            <div class="house-power-subtitle">${subtitle}</div>
          </div>
          <div class="house-power-total">${powerUsage.formattedTotal}</div>
        </div>
        ${powerUsage.rooms.length ? html`
          <div class="house-power-list" aria-label=${this._t('home.house_power_usage')}>
            ${repeat(
              powerUsage.rooms,
              room => room.areaId,
              room => this._renderHousePowerRoom(room)
            )}
          </div>
        ` : html`
          <div class="house-power-empty">${this._t('home.no_room_power_usage')}</div>
        `}
      </div>
    `;
  }

  private _houseClimateTitle(scope: HouseClimateScope): string {
    return scope === 'outdoor' ? this._t('home.outdoor_climate') : this._t('home.indoor_climate');
  }

  private _renderHouseClimateStatusCard(scope: HouseClimateScope) {
    const climate = this._getHouseClimateSummary(scope);
    if (!climate.metrics.length) return nothing;
    const title = this._houseClimateTitle(scope);

    return html`
      <div
        class="home-status-card house-climate-card sensor ${scope}"
        @click=${() => this._showHouseClimateEntities(undefined, scope)}
        @keydown=${(event: KeyboardEvent) => this._handleHouseClimateKeydown(event, scope)}
        data-domain="sensor"
        role="button"
        tabindex="0"
        aria-label=${title}
      >
        <div class="house-climate-head">
          <div class="status-card-icon house-climate-icon">
            <ha-icon icon=${scope === 'outdoor' ? 'mdi:sun-thermometer-outline' : 'mdi:home-thermometer-outline'}></ha-icon>
          </div>
          <div class="house-climate-copy">
            <div class="house-climate-title">${title}</div>
            <div class="house-climate-subtitle">
              ${this._tp('common.sensor', climate.sensorCount)}
            </div>
          </div>
        </div>
        <div class="house-climate-grid">
          ${climate.metrics.map(metric => html`
            <button
              class="house-climate-metric ${metric.kind}"
              style=${`--metric-color: ${metric.color};`}
              type="button"
              @click=${(event: Event) => {
                event.stopPropagation();
                this._showHouseClimateEntities(metric.kind, scope);
              }}
            >
              <span class="house-climate-metric-icon">
                <ha-icon icon=${metric.icon}></ha-icon>
              </span>
              <span class="house-climate-metric-copy">
                <span class="house-climate-metric-value">${metric.value}</span>
                <span class="house-climate-metric-label">${metric.label}</span>
              </span>
            </button>
          `)}
        </div>
      </div>
    `;
  }

  private _renderHousePowerRoom(room: HousePowerRoom) {
    return html`
      <div class="house-power-room">
        <span class="house-power-room-icon">
          <ha-icon icon=${room.icon}></ha-icon>
        </span>
        <span class="house-power-room-name">${room.name}</span>
        <span class="house-power-room-value">${room.formatted}</span>
        <span
          class="house-power-bar"
          aria-hidden="true"
          style=${`--power-width: ${room.percentage}%`}
        >
          <span class="house-power-bar-fill"></span>
        </span>
      </div>
    `;
  }

  private _handleHousePowerKeydown = (event: KeyboardEvent): void => {
    this._handleActivationKeydown(event, this._showHousePower);
  };

  private _showHousePower = (): void => {
    showHousePowerDialog(this, {
      config: this.config,
      onViewEnergy: () => this._openDeviceDomain('energy'),
    });
  };

  private _handleHouseClimateKeydown(event: KeyboardEvent, scope: HouseClimateScope): void {
    this._handleActivationKeydown(event, () => this._showHouseClimateEntities(undefined, scope));
  }

  // Enter/Space activation for role="button" cards. Keys pressed on a nested
  // control (a real button inside the card) are left to that control.
  private _handleActivationKeydown(event: KeyboardEvent, action: () => void): void {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    action();
  }

  private _showHouseClimateEntities(kind?: HouseClimateMetric['kind'], scope: HouseClimateScope = 'indoor'): void {
    const climate = this._getHouseClimateSummary(scope);
    const metrics = kind
      ? climate.metrics.filter(metric => metric.kind === kind)
      : climate.metrics;
    const entityIds = metrics.flatMap(metric => metric.entityIds);

    if (!entityIds.length) {
      this._openDeviceDomain('sensor');
      return;
    }

    const title = kind
      ? metrics[0]?.label || this._houseClimateTitle(scope)
      : this._houseClimateTitle(scope);

    showDomainEntitiesDialog(this, {
      domain: 'sensor',
      config: this.config,
      entityIds,
      entityAreas: Object.assign({}, ...metrics.map(metric => metric.entityAreas)),
      customTitle: title,
      homeInformation: true,
      homeInformationPresentation: 'devices',
      deviceViewKey: kind ? `sensor.${kind}` : 'sensor',
      viewAllLabel: this._t('navigation.open_devices'),
      onViewAll: () => this._openDeviceDomain('sensor'),
    });
  }

  private _renderHousePersonsStatusCard() {
    const personEntities = this._getVisiblePersonEntities();
    const subtitle = personEntities.length
      ? this._personPresenceSummary(personEntities) || this._t('person.no_location')
      : this._t('home.no_people');
    // People without location data go last, so the visible slots show useful states.
    const orderedPersons = [
      ...personEntities.filter(person => !this._isPersonLocationUnknown(person)),
      ...personEntities.filter(person => this._isPersonLocationUnknown(person)),
    ];
    // Four slots: with more people, show three and a "+N" chip in the last slot.
    const maxVisible = 4;
    const visiblePersons = orderedPersons.length > maxVisible
      ? orderedPersons.slice(0, maxVisible - 1)
      : orderedPersons;
    const hiddenCount = orderedPersons.length - visiblePersons.length;

    return html`
      <div
        class="home-status-card house-persons-card person"
        role="button"
        tabindex="0"
        aria-label=${`${this._t('home.people')}: ${subtitle}`}
        @click=${() => this._showPersonEntities()}
        @keydown=${(event: KeyboardEvent) => this._handleActivationKeydown(event, () => this._showPersonEntities())}
        data-domain="person"
      >
        <div class="house-persons-head">
          <div class="status-card-icon house-persons-icon">
            <ha-icon icon="mdi:account-group"></ha-icon>
          </div>
          <div class="house-persons-copy">
            <div class="house-persons-title">${this._t('home.people')}</div>
            <div class="house-persons-subtitle">${subtitle}</div>
          </div>
        </div>
        ${personEntities.length ? html`
          <div class="house-persons-grid">
            ${repeat(
              visiblePersons,
              person => person.entity_id,
              person => this._renderHousePersonMini(person)
            )}
            ${hiddenCount > 0 ? html`
              <button
                class="house-persons-more"
                type="button"
                title=${this._tp('home.more_people', hiddenCount)}
                aria-label=${this._tp('home.more_people', hiddenCount)}
                @click=${(event: Event) => {
                  event.stopPropagation();
                  this._showPersonEntities();
                }}
              >+${hiddenCount}</button>
            ` : nothing}
          </div>
        ` : html`
          <div class="house-persons-empty">${this._t('home.no_visible_people')}</div>
        `}
      </div>
    `;
  }

  private _renderHousePersonMini(person: any) {
    const name = person.attributes?.friendly_name || person.entity_id.split('.')[1];
    const picture = person.attributes?.entity_picture;
    const stateLabel = this._formatPersonState(person);
    const presenceClass = this._isPersonLocationUnknown(person)
      ? 'is-unknown'
      : person.state === 'home'
        ? 'is-home'
        : person.state === 'not_home'
          ? 'is-away'
          : 'is-zone';

    return html`
      <button
        class="house-person-mini ${presenceClass}"
        type="button"
        aria-label=${`${name}: ${stateLabel}`}
        @click=${(event: Event) => this._handleHousePersonClick(event, person.entity_id)}
      >
        <span class="house-person-avatar">
          ${picture ? html`
            <img src=${picture} alt=${name}>
          ` : html`
            <ha-icon icon="mdi:account"></ha-icon>
          `}
        </span>
        <span class="house-person-mini-copy">
          <span class="house-person-mini-name">${name}</span>
          <span class="house-person-mini-state">${stateLabel}</span>
        </span>
      </button>
    `;
  }

  private _handleHousePersonClick(event: Event, entityId: string) {
    event.stopPropagation();
    this._showMoreInfo(entityId);
  }

  private _getVisiblePersonEntities(): any[] {
    if (!this.hass || !this.config) return [];
    return this._visiblePersonEntities(this.hass.states, getEntityRegistry(this.hass) as unknown as HomeAssistant['entities'], getHiddenPersonIdSet(this.config));
  }

  private _visiblePersonEntities = memoizeOne((
    states: HomeAssistant['states'],
    registry: HomeAssistant['entities'],
    hiddenPersons: ReadonlySet<string>
  ): HassEntity[] => getDomainStates(states, 'person').filter(
    entity =>
      entity.entity_id.startsWith('person.') &&
      !hiddenPersons.has(entity.entity_id) &&
      !registry?.[entity.entity_id]?.hidden_by
  ));

  /** A person without a (working) device tracker reports unknown or unavailable. */
  private _isPersonLocationUnknown(person: any): boolean {
    const state = String(person?.state ?? '').toLowerCase();
    return !state || state === 'unknown' || state === 'unavailable';
  }

  /**
   * "x/y home" where y only counts people with a known location. People
   * without location data are neither home nor away, so counting them would
   * make the house look emptier than it is. Returns '' when nobody has a
   * known location.
   */
  private _personPresenceSummary(personEntities: any[]): string {
    const known = personEntities.filter(person => !this._isPersonLocationUnknown(person));
    if (!known.length) return '';
    const homeCount = known.filter(person => person.state === 'home').length;
    return `${homeCount}/${known.length} ${this._t('person.home')}`;
  }

  private _formatPersonState(person: any): string {
    if (this._isPersonLocationUnknown(person)) return this._t('person.no_location');
    if (person.state === 'home') return this._t('person.home');
    if (person.state === 'not_home') return this._t('person.away');

    return String(person.state)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }

  private _getHomeSnapshotText(): string {
    const parts: string[] = [];
    const personEntities = this._getVisiblePersonEntities();

    const presence = this._personPresenceSummary(personEntities);
    if (presence) {
      parts.push(presence);
    }

    if (this._showNotificationsUi() && this._persistentNotifications.length) {
      const count = this._persistentNotifications.length;
      const notificationLabel = this._t(count === 1 ? 'home.notification' : 'home.notifications');
      const localizedNotification = notificationLabel
        ? notificationLabel.charAt(0).toLocaleLowerCase() + notificationLabel.slice(1)
        : notificationLabel;
      parts.push(`${count} ${localizedNotification}`);
    }

    const attentionCount = this._getHomeSummaryCards()
      .reduce((total, summary) => total + summary.count, 0);
    if (attentionCount) {
      parts.push(this._tp('home.attention', attentionCount));
    }

    return parts.slice(0, 3).join(' · ');
  }

  private _weatherDisplayEnabled(): boolean {
    return this.config?.settings?.show_weather !== false &&
      this.config?.global_options?.show_weather !== false;
  }

  private _formatWeatherTemperature(weatherEntity?: any): string {
    if (!weatherEntity) return '';

    const attributes = weatherEntity.attributes || {};
    const temperature = attributes.temperature ??
      attributes.current_temperature ??
      attributes.apparent_temperature ??
      attributes.native_temperature;

    if (temperature === undefined || temperature === null || temperature === '') return '';

    const unit = attributes.temperature_unit ||
      attributes.native_temperature_unit ||
      this.hass?.config?.unit_system?.temperature ||
      '';

    const value = Number(temperature);
    return formatValueWithUnit(Number.isFinite(value)
      ? new Intl.NumberFormat(ddLocale(this.hass), { maximumFractionDigits: 1 }).format(value) : temperature, unit);
  }

  private _weatherTitle(weatherEntity?: any): string {
    const temperature = this._formatWeatherTemperature(weatherEntity);
    const condition = this._formatWeatherCondition(weatherEntity?.state);

    const outside = this._t('home.outside').toLocaleLowerCase(ddLocale(this.hass));
    if (temperature && condition) return `${temperature} ${outside}, ${condition}`;
    if (temperature) return `${temperature} ${outside}`;
    return condition || this._t('home.outside_weather');
  }

  private _formatWeatherCondition(state?: string): string {
    if (!state || state === 'unknown' || state === 'unavailable') return '';

    return state
      .replace(/_/g, ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }

  private _getHousePowerUsage(): HousePowerUsage {
    const powerUsage = this._housePowerUsage(this.hass, this.config, getEnergyPowerConfig(this.hass));
    const rooms = powerUsage.areas.slice(0, 4).map(area => ({
      areaId: area.areaId,
      name: area.name,
      icon: area.icon,
      watts: area.totalWatts,
      formatted: area.formattedTotal,
      percentage: area.percentage,
    }));

    return {
      totalWatts: powerUsage.totalWatts,
      formattedTotal: powerUsage.formattedTotal,
      sensorCount: powerUsage.sensorCount,
      basis: powerUsage.basis,
      energySettingsDevicesOnly: powerUsage.energySettingsDevicesOnly,
      rooms,
    };
  }

  private _getHouseClimateSummary(scope: HouseClimateScope = 'indoor'): HouseClimateSummary {
    const values: Record<HouseClimateMetric['kind'], HouseClimateValue[]> = { temperature: [], humidity: [] };
    const excludedAreas = new Set(this.config?.settings?.home_climate_excluded_areas || []);
    const outdoorAreas = new Set(this.config?.settings?.home_outdoor_climate_areas || []);
    // Outdoor areas never count for the indoor average. They are often hidden
    // from the dashboard, so the outdoor card looks at every area.
    const areas = scope === 'outdoor'
      ? (this.config?.areas || []).filter(area => outdoorAreas.has(area.area_id) && !getViewerHiddenAreaIdSet(this.config).has(area.area_id))
      : this._getVisibleSortedAreas().filter(area => !excludedAreas.has(area.area_id) && !outdoorAreas.has(area.area_id));
    areas.forEach(area => {
      const areaRegistry = this.hass?.areas?.[area.area_id] as any;
      (['temperature', 'humidity'] as const).forEach(kind => {
        const entityId = kind === 'temperature' ? areaRegistry?.temperature_entity_id : areaRegistry?.humidity_entity_id;
        if (!entityId || isHiddenForViewer(this.hass, this.config, entityId)) return;
        const state = this.hass?.states?.[entityId];
        if (!state || state.state === 'unavailable' || state.state === 'unknown') return;
        const value = Number.parseFloat(state.state);
        if (!Number.isFinite(value)) return;
        values[kind].push({ value, unit: String(state.attributes?.unit_of_measurement || (kind === 'temperature' ? this.hass?.config?.unit_system?.temperature || '°C' : '%')), entityId, areaId: area.area_id });
      });
    });
    const metrics: HouseClimateMetric[] = [];
    const temperature = this._houseClimateMetric('temperature', values.temperature, scope);
    const humidity = this._houseClimateMetric('humidity', values.humidity, scope);
    if (temperature) metrics.push(temperature);
    if (humidity) metrics.push(humidity);
    return { sensorCount: values.temperature.length + values.humidity.length, metrics };
  }

  private _houseClimateMetric(
    kind: HouseClimateMetric['kind'],
    values: HouseClimateValue[],
    scope: HouseClimateScope = 'indoor'
  ): HouseClimateMetric | undefined {
    if (!values.length) return undefined;
    // A single outdoor sensor is not an average.
    const averaged = scope === 'indoor' || values.length > 1;

    const average = values.reduce((total, item) => total + item.value, 0) / values.length;
    const unit = values[0]?.unit || (kind === 'temperature' ? '°C' : '%');
    const value = formatValueWithUnit(
      kind === 'temperature' ? average.toFixed(1) : Math.round(average),
      unit
    );

    return {
      kind,
      label: kind === 'temperature'
        ? this._t(averaged ? 'home.average_temperature' : 'home.temperature')
        : this._t(averaged ? 'home.average_humidity' : 'home.humidity'),
      value,
      count: values.length,
      icon: kind === 'temperature' ? getDeviceClassIcon('sensor', 'temperature') : getDeviceClassIcon('sensor', 'humidity'),
      color: kind === 'temperature' ? getDomainColor('sensor', 'temperature') : getDomainColor('sensor', 'humidity'),
      entityIds: [...new Set(values.map(item => item.entityId))],
      entityAreas: Object.fromEntries(values.map(item => [item.entityId, item.areaId])),
    };
  }

  private _renderMobileHomeAreas() {
    const areas = this._getVisibleSortedAreas();
    if (!areas.length) {
      // Only when Home Assistant has no areas at all; areas hidden in the
      // dashboard settings are a choice, not something to fix.
      return this.config?.areas?.length ? nothing : this._renderNoAreasHint();
    }
    const desktopCollapsed = this._isDesktopAreaSidebarCollapsed();
    const layout = desktopCollapsed ? 'grid' : this._mobileHomeAreasLayout;
    const gridMode = layout === 'grid';
    const renderedAreas = this._isMobile && !this._renderAllMobileHomeAreas && areas.length > MOBILE_INITIAL_HOME_AREAS
      ? areas.slice(0, MOBILE_INITIAL_HOME_AREAS)
      : areas;

    return html`
      <section class="mobile-home-section mobile-home-areas layout-${layout}">
        ${this._renderMobileSectionHeading('areas', this._t('home.areas'), desktopCollapsed ? {} : {
          toggle: {
            gridMode,
            title: gridMode ? this._t('home.swipe_areas') : this._t('home.show_all_areas'),
            label: gridMode ? this._t('home.switch_areas_swipe') : this._t('home.show_all_areas'),
            onToggle: this._toggleMobileHomeAreasLayout,
          },
          onSeeAll: this._openMobileAreaSwitcher,
        })}
        <div class="mobile-area-rail">
          ${repeat(
            renderedAreas,
            area => area.area_id,
            area => this._renderMobileHomeAreaCard(area)
          )}
        </div>
      </section>
    `;
  }

  private _renderNoAreasHint() {
    const isAdmin = Boolean(this.hass?.user?.is_admin);
    return html`
      <section class="home-no-areas">
        <div class="home-no-areas-icon" aria-hidden="true">
          <ha-icon icon="mdi:floor-plan"></ha-icon>
        </div>
        <div class="home-no-areas-copy">
          <div class="home-no-areas-title">${this._t('home.no_areas_title')}</div>
          <div class="home-no-areas-text">${this._t('home.no_areas_text')}</div>
        </div>
        ${isAdmin ? html`
          <button class="dd-empty-state-button" type="button" @click=${() => this._openHomeAssistantPage('/config/areas')}>
            <span>${this._t('home.set_up_areas')}</span>
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        ` : nothing}
      </section>
    `;
  }

  private _renderMobileHomeAreaCard(area: AreaConfig) {
    const entities = this._getFilteredAreaEntities(area.area_id);
    const areaData = this._getCachedAreaData(area);
    const deviceCount = this._getAreaDeviceCount(area.area_id, entities);
    const hasPicture = Boolean(area.picture);
    const sensorSummary = [
      areaData.temperature,
      areaData.humidity,
      areaData.wattage
    ].filter(Boolean).join(' • ');
    const meta = sensorSummary || this._tp('common.device', deviceCount);
    const pictureContrastClass = hasPicture ? this._getPictureContrastClass(area.picture) : '';
    const areaBadges = getAreaStatusBadges(areaData, this._isAlarmTriggered());
    const urgentStatuses = this._areaUrgentStatusText(areaBadges);
    const { visible: badges, hidden: hiddenBadges } = limitAreaStatusBadges(
      areaBadges,
      MOBILE_AREA_BADGE_LIMIT
    );

    return html`
      <button
        class="mobile-area-card ${hasPicture ? 'has-picture' : ''} ${pictureContrastClass} ${isWideTile(this.config?.settings, 'areas', area.area_id) ? 'wide' : ''}"
        type="button"
        aria-label=${[area.name, ...urgentStatuses, meta].join(', ')}
        @click=${() => this._selectArea(area.area_id)}
      >
        ${hasPicture ? html`
          <div class="mobile-area-picture">${this._roomPhoto(area.picture)}</div>
        ` : nothing}
        <div class="mobile-area-top">
          <div class="mobile-area-icon">
            <ha-icon icon=${getAreaIcon(area)}></ha-icon>
          </div>
          <div class="mobile-area-badges" aria-hidden="true">
            ${badges.map(badge => html`
              <span
                class="mobile-area-badge ${badge.className} ${badge.urgent ? 'urgent' : ''}"
                style=${`--area-badge-color: ${badge.color};`}
              >
                <ha-icon icon=${badge.icon}></ha-icon>
                <span>${badge.count}</span>
              </span>
            `)}
            ${hiddenBadges ? html`
              <span class="mobile-area-badge more" aria-hidden="true" title=${this._t('sidebar.more_status')}>+${hiddenBadges}</span>
            ` : nothing}
          </div>
        </div>
        <div class="mobile-area-copy">
          <div class="mobile-area-name">${area.name}</div>
          <div class="mobile-area-meta">${meta}</div>
        </div>
      </button>
    `;
  }

  private _areaUrgentStatusText(badges: readonly AreaStatusBadge[]): string[] {
    return badges.flatMap(({ urgent, deviceClass, count }) =>
      urgent && deviceClass ? [`${getDeviceClassName(this.hass, deviceClass)}: ${count}`] : []);
  }

  private _getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return this._t('home.good_morning');
    if (hour < 18) return this._t('home.good_afternoon');
    return this._t('home.good_evening');
  }

  private _renderHomeAlarm() {
    const alarm = this._getAlarmEntity();
    if (!alarm) return nothing;

    // Triggered is red and pulses, armed is blue, disarmed green and every
    // state in between (arming, pending, unknown) neutral.
    const state = alarm?.state || '';
    const isTriggered = state === 'triggered';
    const isArmed = state.startsWith('armed_');
    const isDisarmed = state === 'disarmed';

    const getAlarmIcon = () => {
      if (isTriggered) return 'mdi:shield-alert';
      if (isArmed) return 'mdi:shield-check';
      if (isDisarmed) return 'mdi:shield-off';
      return 'mdi:shield-outline';
    };

    const getAlarmText = () => {
      if (isArmed) return this._t('home.alarm_armed');
      if (isDisarmed) return this._t('home.alarm_disarmed');
      // Home Assistant's own name for the state, like Triggered or Arming.
      return (state && this.hass.formatEntityState?.(alarm)) || this._t('domain.alarm_control_panel');
    };

    const getAlarmClass = () => {
      if (isTriggered) return 'alarm-triggered';
      if (isArmed) return 'alarm-armed';
      if (isDisarmed) return 'alarm-disarmed';
      return 'alarm-pending';
    };

    return html`
      <button
        class="welcome-alarm ${getAlarmClass()}"
        type="button"
        @click=${() => this._showMoreInfo(alarm?.entity_id || '')}
      >
        <ha-icon icon=${getAlarmIcon()}></ha-icon>
        <span class="alarm-text">${getAlarmText()}</span>
      </button>
    `;
  }

  private _getHomeSceneItems(): HomeSceneItem[] {
    if (!this.hass) return [];
    const items = this._homeSceneItems(
      this.config?.settings?.home_scenes,
      this.hass.states,
      getEntityRegistry(this.hass),
      this.config?.settings?.hide_unavailable_entities !== false
    );
    return this.config?.viewer
      ? items.filter(item => !isHiddenForViewer(this.hass, this.config, item.entityId))
      : items;
  }

  private _homeSceneItems = memoizeOne(resolveHomeSceneItems);

  private _homeSceneName(entityId: string): string {
    const state = this.hass?.states?.[entityId];
    return state?.attributes?.friendly_name || getEntityRegistry(this.hass)[entityId]?.name || entityId;
  }

  private _renderHomeScenes() {
    const items = this._getHomeSceneItems();
    if (!items.length) return nothing;
    const gridMode = this._mobileHomeScenesLayout === 'grid';
    const title = this._t('home_section.scenes.label');

    return html`
      <section class="home-scenes-section layout-${this._mobileHomeScenesLayout}">
        <div class="home-status-heading">
          <ha-icon icon=${HOME_SECTION_META.scenes.icon}></ha-icon>
          <span>${title}</span>
        </div>
        ${this._renderMobileSectionHeading('scenes', title, items.length > 1 ? {
          toggle: {
            gridMode,
            title: gridMode ? this._t('scenes.swipe') : this._t('scenes.show_all'),
            label: gridMode ? this._t('scenes.switch_swipe') : this._t('scenes.show_all'),
            onToggle: this._toggleMobileHomeScenesLayout,
          },
        } : {})}
        <div class="home-scenes-list">
          ${repeat(
            items,
            item => item.entityId,
            item => this._renderHomeSceneChip(item)
          )}
        </div>
        <span class="dd-visually-hidden" role="status">${this._homeSceneAnnouncement}</span>
      </section>
    `;
  }

  private _renderHomeSceneChip(item: HomeSceneItem) {
    const { entityId, domain, unavailable } = item;
    const state = this.hass.states[entityId];
    if (!state) return nothing;

    const registry = getEntityRegistry(this.hass)[entityId];
    const name = this._homeSceneName(entityId);
    const feedback = unavailable ? undefined : this._homeSceneFeedback[entityId];
    const running = !unavailable && domain === 'script' && state.state === 'on';
    const icon = feedback === 'success'
      ? 'mdi:check'
      : registry?.icon || state.attributes?.icon || getDomainIcon(domain);
    let meta: string;
    if (unavailable) {
      meta = this._t('common.unavailable');
    } else if (feedback === 'success') {
      meta = this._t(domain === 'scene' ? 'scenes.activated' : 'scenes.started');
    } else if (running) {
      meta = this._t('scenes.running');
    } else {
      meta = domain === 'scene' ? this._sceneLastActivatedText(state) : this._scriptLastRunText(state);
    }
    const label = this._t(domain === 'scene' ? 'scenes.activate_named' : 'scenes.run_named', { name });
    const metaId = `dd-scene-meta-${entityId}`;
    const classes = {
      'home-scene-chip': true,
      [`home-scene-${domain}`]: true,
      'is-pending': feedback === 'pending',
      'is-success': feedback === 'success',
      'is-running': running && !feedback,
    };

    return html`
      <button
        class=${classMap(classes)}
        type="button"
        data-entity=${entityId}
        title=${label}
        aria-label=${label}
        aria-describedby=${metaId}
        aria-busy=${feedback === 'pending' ? 'true' : 'false'}
        ?disabled=${unavailable}
        @click=${() => this._runHomeScene(item)}
      >
        <span class="home-scene-icon" aria-hidden="true">
          <ha-icon icon=${icon}></ha-icon>
        </span>
        <span class="home-scene-copy">
          <span class="home-scene-name">${name}</span>
          <span class="home-scene-meta" id=${metaId}>
            ${running && !feedback ? html`<span class="home-scene-running-dot" aria-hidden="true"></span>` : nothing}
            <span class="home-scene-meta-text">${meta}</span>
          </span>
        </span>
      </button>
    `;
  }

  private _scriptLastRunText(state: any): string {
    const timestamp = Date.parse(state?.attributes?.last_triggered || '');
    return Number.isFinite(timestamp) ? this._formatRelativeTime(timestamp) : this._t('scenes.not_run');
  }

  private async _runHomeScene(item: HomeSceneItem): Promise<void> {
    const { entityId, domain, unavailable } = item;
    if (unavailable || !this.hass || this._homeSceneFeedback[entityId] === 'pending') return;
    if (!this._mayControl(entityId, 'activate')) return;

    const name = this._homeSceneName(entityId);
    this._setHomeSceneFeedback(entityId, 'pending');
    try {
      // script.turn_on starts the script without waiting for it to finish.
      await this.hass.callService(domain, 'turn_on', { entity_id: entityId });
      if (!this.isConnected) return;
      this._setHomeSceneFeedback(entityId, 'success');
      this._homeSceneAnnouncement = this._t(
        domain === 'scene' ? 'scenes.activated_named' : 'scenes.started_named',
        { name }
      );
      this._homeSceneFeedbackTimers.set(entityId, window.setTimeout(() => {
        this._homeSceneFeedbackTimers.delete(entityId);
        this._setHomeSceneFeedback(entityId, undefined);
        this._homeSceneAnnouncement = '';
      }, HOME_SCENE_SUCCESS_MS));
    } catch (err) {
      console.warn(`Failed to run ${entityId}:`, err);
      this._setHomeSceneFeedback(entityId, undefined);
      this._showToast(this._t(domain === 'scene' ? 'scenes.scene_failed' : 'scenes.script_failed', { name }));
    }
  }

  private _setHomeSceneFeedback(entityId: string, feedback: 'pending' | 'success' | undefined): void {
    const timer = this._homeSceneFeedbackTimers.get(entityId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      this._homeSceneFeedbackTimers.delete(entityId);
    }
    if (this._homeSceneFeedback[entityId] === feedback) return;
    const next = { ...this._homeSceneFeedback };
    if (feedback) next[entityId] = feedback;
    else delete next[entityId];
    this._homeSceneFeedback = next;
  }

  private _renderFavorites() {
    const period = this._period();
    const available = prioritize(this._getEffectiveFavoriteEntities(), period ? this._personal[period].favorites : []);
    if (available.length === 0) return nothing;
    const gridMode = this._mobileHomeFavoritesLayout === 'grid';

    return html`
      <div class="favorites-section home-favorites-section layout-${this._mobileHomeFavoritesLayout}">
        <div class="favorites-header">
          <ha-icon icon="mdi:star"></ha-icon>
          <span>${this._t('favorites.title')}</span>
        </div>
        ${this._renderMobileSectionHeading('favorites', this._t('favorites.title'), {
          toggle: {
            gridMode,
            title: gridMode ? this._t('favorites.swipe') : this._t('favorites.show_all'),
            label: gridMode ? this._t('favorites.switch_swipe') : this._t('favorites.show_all'),
            onToggle: this._toggleMobileHomeFavoritesLayout,
          },
        })}
        <div class="favorites-grid">
          ${repeat(
            available,
            entityId => entityId,
            entityId => this._renderFavoriteCard(entityId)
          )}
        </div>
      </div>
    `;
  }

  private _renderFavoriteCard(entityId: string) {
    const rawState = this.hass.states[entityId];
    const registry = getEntityRegistry(this.hass)[entityId];
    if (!rawState || registry?.hidden_by) return nothing;
    const replacement = entityCardReplacement(this.config, 'favorites', entityId);
    if (replacement) return this._renderEntityReplacementCard(entityId, replacement, true);

    const state = this._getEffectiveEntityState(rawState);
    const domain = entityId.split('.')[0] || 'unknown';
    const deviceClass = state.attributes?.device_class;
    const name = state.attributes?.friendly_name || registry?.name || entityId;
    const reportedState = this._formatFavoriteState(state);
    const formattedState = this._deviceCommands.isPending(entityId)
      ? `${reportedState} · ${this._t('common.loading')}` : reportedState;
    const areaName = this._entityAreaName(entityId);
    const icon = registry?.icon || state.attributes?.icon || getDeviceClassIcon(domain, deviceClass) || getDomainIcon(domain);
    const activeState = this._favoriteActiveState(state, domain);
    const supportsToggle = this._favoriteSupportsQuickToggle(domain);
    const tapToggles = !isHiddenAsUnavailable(state) && tileTapToggles(this.config?.settings, entityId);
    const detailsLabel = this._t('action.entity_action', { action: this._t('action.more_info'), name });
    const classes = [
      'favorite-card-wrapper',
      `favorite-${domain}`,
      deviceClass ? `favorite-${deviceClass}` : '',
      activeState,
      supportsToggle ? 'can-toggle' : 'info-only',
      tapToggles ? 'tap-toggles' : '',
      tileLightsUp(domain) ? 'lights-up' : '',
      isWideTile(this.config?.settings, 'favorites', entityId) ? 'wide' : '',
      ...this._guardClasses(entityId),
    ].filter(Boolean).join(' ');
    const graph = this._renderSensorGraph(state);

    return html`
      <article
        class=${classes}
        data-entity=${entityId}
      >
        <button
          class="tile-surface"
          type="button"
          role=${ifDefined(tapToggles ? 'switch' : undefined)}
          aria-checked=${ifDefined(tapToggles ? String(activeState === 'is-active') : undefined)}
          aria-label=${tapToggles ? name : detailsLabel}
          aria-description=${formattedState}
          ${tileTap(this._tileTapOptions(entityId, tapToggles))}
        ></button>
        <div class="favorite-top">
          <div class="favorite-icon" aria-hidden="true">
            <ha-icon icon=${icon}></ha-icon>
          </div>
          ${tapToggles ? html`
            <button
              class="favorite-quick-action favorite-details"
              type="button"
              title=${detailsLabel}
              aria-label=${detailsLabel}
              @click=${() => this._showMoreInfo(entityId)}
            ><ha-icon icon="mdi:information-outline"></ha-icon></button>
          ` : supportsToggle ? html`<button
            class="favorite-quick-action"
            type="button"
            title=${this._favoriteQuickTitle(state, domain)}
            role=${ifDefined(this._isOnOffDomain(domain) ? 'switch' : undefined)}
            aria-checked=${ifDefined(this._isOnOffDomain(domain) ? String(this._isEntityActiveForUi(state, domain)) : undefined)}
            aria-label=${this._isOnOffDomain(domain)
              ? name
              : this._t('action.entity_action', { action: this._favoriteQuickTitle(state, domain), name })}
            ?disabled=${isHiddenAsUnavailable(state)}
            aria-disabled=${this._favoriteCommandUnavailable(state, domain) ? 'true' : nothing}
            @click=${(event: Event) => this._handleFavoriteQuickAction(event, state, domain)}
          >
            <ha-icon icon=${this._favoriteQuickIcon(state, domain)}></ha-icon>
          </button>` : html`
            <span class="favorite-quick-action" aria-hidden="true"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
          `}
        </div>
        <div class="favorite-body" aria-hidden="true">
          <div class="favorite-name">${name}</div>
          <div class="favorite-state">${this._guardStatus(entityId, formattedState)}</div>
          ${areaName ? html`<div class="favorite-area">${areaName}</div>` : nothing}
        </div>
        ${graph}
      </article>
    `;
  }

  private _formatFavoriteState(state: any): string {
    const effectiveState = this._getEffectiveEntityState(state);

    return formatEntityStateWithUnit(this.hass, effectiveState);
  }

  private _getEffectiveEntityState<T extends { entity_id?: string; state?: string } | null | undefined>(state: T): T {
    const entityId = state?.entity_id;
    if (!entityId) return state;

    const optimistic = this._optimisticEntityStates[entityId];
    if (!optimistic || optimistic.expiresAt <= Date.now()) return state;

    const actualState = String(state?.state || '').toLowerCase();
    if (actualState === 'unavailable' || actualState === 'unknown' || actualState === optimistic.state.toLowerCase()) return state;

    return {
      ...(state as NonNullable<T>),
      state: optimistic.state,
    } as T;
  }

  private _setOptimisticEntityState(entityId: string, state: string): void {
    this._setOptimisticEntityStates([entityId], state);
  }

  private _setOptimisticEntityStates(entityIds: string[], state: string): void {
    const uniqueEntityIds = [...new Set(entityIds.filter(Boolean))];
    if (!uniqueEntityIds.length) return;

    const expiresAt = Date.now() + OPTIMISTIC_ENTITY_STATE_TTL;
    const next = { ...this._optimisticEntityStates };
    uniqueEntityIds.forEach((entityId) => {
      next[entityId] = { state, expiresAt };
    });
    this._optimisticEntityStates = next;
    this._scheduleOptimisticCleanup();
  }

  private _clearOptimisticEntityStates(entityIds: string[]): void {
    const uniqueEntityIds = [...new Set(entityIds.filter(Boolean))];
    if (!uniqueEntityIds.length) return;

    const next = { ...this._optimisticEntityStates };
    let changed = false;
    uniqueEntityIds.forEach((entityId) => {
      if (next[entityId]) {
        delete next[entityId];
        changed = true;
      }
    });

    if (changed) this._optimisticEntityStates = next;
  }

  private _reconcileOptimisticEntityStates(): void {
    const entries = Object.entries(this._optimisticEntityStates);
    if (!entries.length) return;

    const now = Date.now();
    const next = { ...this._optimisticEntityStates };
    let changed = false;

    entries.forEach(([entityId, optimistic]) => {
      const actual = this.hass?.states?.[entityId]?.state;
      if (
        !actual ||
        optimistic.expiresAt <= now ||
        String(actual).toLowerCase() === optimistic.state.toLowerCase()
      ) {
        delete next[entityId];
        changed = true;
      }
    });

    if (changed) this._optimisticEntityStates = next;
  }

  private _scheduleOptimisticCleanup(): void {
    if (this._optimisticCleanupTimer !== undefined) return;

    const expiries = Object.values(this._optimisticEntityStates).map(entry => entry.expiresAt);
    if (!expiries.length) return;

    const nextExpiry = Math.min(...expiries);
    if (!Number.isFinite(nextExpiry)) return;

    const delay = Math.max(80, nextExpiry - Date.now() + 50);
    this._optimisticCleanupTimer = window.setTimeout(() => {
      this._optimisticCleanupTimer = undefined;
      this._reconcileOptimisticEntityStates();
      if (Object.keys(this._optimisticEntityStates).length) {
        this._scheduleOptimisticCleanup();
      }
    }, delay);
  }

  private _favoriteActiveState(state: any, domain: string): string {
    const value = String(state?.state || '').toLowerCase();
    if (['unavailable', 'unknown'].includes(value)) return 'is-idle';
    if (domain === 'cover') return ['open', 'opening'].includes(value) ? 'is-active' : 'is-off';
    if (domain === 'lock') return value === 'unlocked' ? 'is-active' : 'is-off';
    if (domain === 'climate') {
      const action = state?.attributes?.hvac_action;
      return action && action !== 'idle' && action !== 'off' ? 'is-active' : 'is-idle';
    }
    if (['off', 'closed', 'locked', 'not_home', 'idle'].includes(value)) return 'is-off';
    return 'is-active';
  }

  private _isOnOffDomain(domain: string): boolean {
    return ['light', 'switch', 'fan', 'input_boolean'].includes(domain);
  }

  private _entityDisplayName(state: any): string {
    const entityId = String(state?.entity_id || '');
    return state?.attributes?.friendly_name || getEntityRegistry(this.hass)[entityId]?.name || entityId;
  }

  private _favoriteSupportsQuickToggle(domain: string): boolean {
    return ['light', 'switch', 'fan', 'input_boolean', 'cover', 'lock'].includes(domain);
  }

  private _renderStaticIcon(path: string): TemplateResult {
    return html`
      <svg class="dd-static-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d=${path}></path>
      </svg>
    `;
  }

  private _favoriteQuickIcon(state: any, domain: string): string {
    const value = String(state?.state || '').toLowerCase();
    if (domain === 'cover') return ['open', 'opening'].includes(value) ? 'mdi:arrow-down' : 'mdi:arrow-up';
    if (domain === 'lock') return value === 'unlocked' ? 'mdi:lock-open-variant-outline' : 'mdi:lock-outline';
    if (['light', 'switch', 'fan', 'input_boolean'].includes(domain)) return 'mdi:power';
    return 'mdi:chevron-right';
  }

  private _favoriteQuickTitle(state: any, domain: string): string {
    const value = String(state?.state || '').toLowerCase();
    if (domain === 'cover') return this._t(['open', 'opening'].includes(value) ? 'action.close' : 'action.open');
    if (domain === 'lock') return this._t(value === 'locked' ? 'action.unlock' : 'action.lock');
    if (['light', 'switch', 'fan', 'input_boolean'].includes(domain)) return this._t(value === 'off' ? 'action.turn_on' : 'action.turn_off');
    return this._t('action.more_info');
  }

  private _favoriteDeviceCommand(state: HassEntity, domain: string): DeviceCommand | undefined {
    if (domain === 'cover') return ['open', 'opening'].includes(state.state) ? 'close_cover' : 'open_cover';
    if (domain === 'lock') return state.state === 'locked' ? 'unlock' : 'lock';
    return undefined;
  }

  private _favoriteCommandUnavailable(state: HassEntity, domain: string): boolean {
    const command = this._favoriteDeviceCommand(state, domain);
    return command !== undefined && !this._deviceCommands.canSend(state, command);
  }

  private async _handleFavoriteQuickAction(event: Event, state: any, domain: string): Promise<void> {
    event.stopPropagation();
    const entityId = state?.entity_id;
    if (!entityId) return;
    const command = this._favoriteDeviceCommand(state, domain);
    if (command) {
      await this._sendDeviceCommand(entityId, command);
      return;
    }
    if (!this._mayControl(entityId, 'toggle')) return;
    const affectedEntityIds = [entityId];

    try {
      if (['light', 'switch', 'fan', 'input_boolean'].includes(domain)) {
        const turnOn = !this._isEntityActiveForUi(state, domain);
        this._setOptimisticEntityState(entityId, turnOn ? 'on' : 'off');
        await this.hass.callService(domain, turnOn ? 'turn_on' : 'turn_off', { entity_id: entityId });
        return;
      }
    } catch (err) {
      this._clearOptimisticEntityStates(affectedEntityIds);
      console.warn(`Failed to run favorite quick action for ${entityId}:`, err);
      this._showToast(this._t('entity.update_failed'));
      return;
    }

    this._showMoreInfo(entityId);
  }



  private _renderAreaView() {
    if (!this._selectedArea) return nothing;

    const area = this.config?.areas?.find(a => a.area_id === this._selectedArea);
    if (!area || getViewerHiddenAreaIdSet(this.config).has(area.area_id)) return this._renderAreaNotFound();

    const visibleAreaEntities = this._getFilteredAreaEntities(this._selectedArea);
    // The cards of the room page can leave out power and energy sensors; the
    // header, badges and power numbers keep using every visible entity.
    const pageEntities = areaPageEntities(visibleAreaEntities, this.hass, this.config, area.area_id);
    const hiddenEnergySensorCount = visibleAreaEntities.length - pageEntities.length;
    const areaData = this._getCachedAreaData(area);
    const airAdvice = this._airAdviceRooms().find(room => room.area.area_id === area.area_id);
    const hasPicture = area.picture ? true : false;
    const pictureContrastClass = hasPicture ? this._getPictureContrastClass(area.picture) : '';
    const deviceCount = this._getAreaDeviceCount(area.area_id, visibleAreaEntities);
    // With one available climate entity the header gets a thermostat, which
    // replaces the climate quick control.
    const thermostatEntityId = this._areaThermostatEntityId(visibleAreaEntities);
    const quickControlEntities = thermostatEntityId
      ? visibleAreaEntities.filter(entity => entity.entity_id !== thermostatEntityId)
      : visibleAreaEntities;
    const deviceLabel = this._tp('common.device', deviceCount);
    const tiles = this._renderAreaQuickTiles(area.area_id, quickControlEntities);
    const hasStrip = tiles !== nothing || Boolean(thermostatEntityId);
    const backButton = html`
      <button
        class="dd-page-header-button dd-page-header-back"
        type="button"
        title=${this._t('navigation.back_home')}
        aria-label=${this._t('navigation.back_home')}
        @click=${() => this._selectView('home')}
      >
        ${this._renderStaticIcon(ICON_ARROW_LEFT)}
      </button>
    `;
    const actions = html`
      ${this._renderAreaMobileCameraAction(visibleAreaEntities)}
      ${this._renderUnavailableEntitiesIcon(area.area_id)}
      ${this._canEditLayout() ? html`
        <button
          class="dd-page-header-button ${this._editMode ? 'is-active' : ''}"
          type="button"
          data-edit-button
          aria-pressed=${this._editMode ? 'true' : 'false'}
          title=${this._editMode ? this._t('layout.done_editing') : this._t('edit.room')}
          aria-label=${this._editMode ? this._t('layout.done_editing') : this._t('edit.room')}
          @click=${this._editMode ? () => void this._endEdit(true) : this._startEdit}
        >
          <ha-icon icon=${this._editMode ? 'mdi:check' : 'mdi:pencil'}></ha-icon>
        </button>
      ` : nothing}
    `;
    const headerClasses = [
      'dd-page-header',
      'room-header',
      hasPicture ? 'has-picture' : '',
      pictureContrastClass,
    ].filter(Boolean).join(' ');

    return html`
      <div class="area-view">
        ${this._isMobile
          ? this._renderAreaCompactBar(area, areaData, deviceLabel, backButton, actions, tiles)
          : nothing}
        <header class=${headerClasses}>
          ${hasPicture ? html`
            <div class="dd-page-header-media">${this._roomPhoto(area.picture, true)}</div>
          ` : nothing}
          <div class="dd-page-header-top">
            ${backButton}
            <div class="dd-page-header-identity">
              <span class="dd-page-header-icon">
                <ha-icon icon=${getAreaIcon(area)}></ha-icon>
              </span>
              <div class="dd-page-header-copy">
                <h1 class="dd-page-header-title">${area.name}</h1>
                <div class="dd-page-header-subtitle">
                  <span>${deviceLabel}</span>
                  ${this._renderAreaHeaderReadings(areaData)}
                </div>
              </div>
            </div>
            <div class="dd-page-header-actions">${actions}</div>
          </div>
          ${hasStrip ? html`
            <div class="dd-page-header-strip" ?inert=${this._editMode}>
              ${tiles}
              ${thermostatEntityId ? html`
                <dwains-dashboard-next-area-thermostat
                  .hass=${this.hass}
                  .entityId=${thermostatEntityId}
                  .roomName=${area.name}
                ></dwains-dashboard-next-area-thermostat>
              ` : nothing}
            </div>
          ` : nothing}
        </header>

        ${this._editMode && this._editor ? this._editor.renderRoom(area) : html`
        ${!this._isMobile ? this._renderNowPlayingBar(false) : nothing}
        ${airAdvice ? this._renderRoomAirAdvice(airAdvice) : nothing}
        ${!this._editMode && !this._childLocked() ? this._renderActivity() : nothing}
        ${this._renderAreaFavorites(area)}
        ${this._renderCustomCardSlot(area.area_id, 'top')}
        ${this._renderMobileEntitiesSection(area, pageEntities)}
        ${this._renderCustomCardSlot(area.area_id, 'bottom')}
        ${!airAdvice && !pageEntities.length && !this._getAreaCustomCards(area.area_id).length &&
          !this._getAreaFavoriteEntities(area.area_id).length
          ? this._renderAreaEmptyState(area, hiddenEnergySensorCount)
          : nothing}
        `}
      </div>
    `;
  }

  /** The dashboard favorites, manual and suggested, that belong to this room. */
  private _getAreaFavoriteEntities(areaId: string): string[] {
    if (this.config?.settings?.show_area_favorites === false) return [];
    return this._getEffectiveFavoriteEntities().filter(entityId =>
      resolveStatusEntityAreaId(this.hass, this.config, entityId) === areaId
    );
  }

  /** Foldable group with the favorites of this room, above the generated groups. */
  private _renderAreaFavorites(area: AreaConfig) {
    const favorites = this._getAreaFavoriteEntities(area.area_id);
    if (!favorites.length) return nothing;

    const collapsed = this._areaFavoritesCollapsed;
    const railId = `dd-area-favorites-${area.area_id}`;
    return html`
      <section class="mobile-entities-section area-favorites-section layout-${this._mobileEntityLayout}">
        <div class="mobile-domain-group area-favorites-group ${collapsed ? 'is-collapsed' : ''}">
          <div class="mobile-domain-header">
            <button
              class="area-favorites-toggle"
              type="button"
              aria-expanded=${collapsed ? 'false' : 'true'}
              aria-controls=${railId}
              title=${this._t(collapsed ? 'favorites.show_header' : 'favorites.hide_header')}
              @click=${this._toggleAreaFavoritesCollapsed}
            >
              <span class="mobile-section-icon" aria-hidden="true">
                <ha-icon icon="mdi:star"></ha-icon>
              </span>
              <span class="mobile-domain-title-copy">
                <span class="mobile-domain-title-label">${this._t('favorites.title')}</span>
                <span class="mobile-domain-count">(${this._tp('common.item', favorites.length)})</span>
              </span>
              <ha-icon class="area-favorites-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
            </button>
          </div>
          ${collapsed ? nothing : html`
            <div class="mobile-entity-rail" id=${railId}>
              ${repeat(
                favorites,
                entityId => entityId,
                entityId => this._renderMobileEntityCard(area, this._favoriteEntityConfig(entityId), 'favorites')
              )}
            </div>
          `}
        </div>
      </section>
    `;
  }

  private _favoriteEntityConfig(entityId: string): EntityConfig {
    return getEntityConfigMap(this.config).get(entityId) || { entity_id: entityId };
  }

  private _renderEmptyState(icon: string, title: string, text: string, actions: unknown = nothing) {
    return html`
      <div class="dd-empty-state" role="status">
        <div class="dd-empty-state-icon" aria-hidden="true">
          <ha-icon icon=${icon}></ha-icon>
        </div>
        <div class="dd-empty-state-title">${title}</div>
        <div class="dd-empty-state-text">${text}</div>
        ${actions !== nothing ? html`<div class="dd-empty-state-actions">${actions}</div>` : nothing}
      </div>
    `;
  }

  /** Unavailable/unknown entities the "hide unavailable" setting keeps off this area page. */
  private _hiddenUnavailableEntityCount(areaId: string): number {
    if (this.config?.settings?.hide_unavailable_entities === false) return 0;
    const hidden = this._getUnavailableAreaEntities(areaId);
    return hidden.unavailable.length + hidden.unknown.length;
  }

  /**
   * Shown when a room page has nothing to show. With `hiddenEnergySensorCount`
   * (power and energy sensors the room page leaves out) it says so, and people
   * who may change the dashboard can show them in this room right away.
   */
  private _renderAreaEmptyState(area: AreaConfig, hiddenEnergySensorCount = 0) {
    const hiddenCount = this._hiddenUnavailableEntityCount(area.area_id);
    const isAdmin = Boolean(this.hass?.user?.is_admin);
    const canShowEnergySensors = hiddenEnergySensorCount > 0 && this._canManageDashboard();
    const actions = hiddenCount || isAdmin || canShowEnergySensors ? html`
      ${canShowEnergySensors ? html`
        <button
          class="dd-empty-state-button primary"
          type="button"
          @click=${() => void this._saveAreaOptionsPatch(area.area_id, { show_energy_sensors: true })}
        >
          <ha-icon icon="mdi:flash-outline"></ha-icon>
          <span>${this._t('layout.show_energy_sensors_in_room')}</span>
        </button>
      ` : nothing}
      ${hiddenCount ? html`
        <button
          class="dd-empty-state-button"
          type="button"
          @click=${() => this._showUnavailableEntitiesModal(area.area_id)}
        >
          <ha-icon icon="mdi:eye-outline"></ha-icon>
          <span>${this._t('settings.hidden_unavailable_count', { count: hiddenCount })}</span>
        </button>
      ` : nothing}
      ${isAdmin ? html`
        <button
          class="dd-empty-state-button"
          type="button"
          @click=${() => this._openHomeAssistantPage(`/config/areas/area/${encodeURIComponent(area.area_id)}`)}
        >
          <ha-icon icon="mdi:cog-outline"></ha-icon>
          <span>${this._t('layout.area_settings')}</span>
        </button>
      ` : nothing}
    ` : nothing;

    return this._renderEmptyState(
      hiddenEnergySensorCount ? 'mdi:flash-outline' : 'mdi:devices',
      this._t('layout.area_empty_title'),
      hiddenEnergySensorCount
        ? this._tp('layout.area_energy_sensors_hidden_text', hiddenEnergySensorCount)
        : this._t('layout.area_empty_text'),
      actions
    );
  }

  private _renderAreaNotFound() {
    const isAdmin = Boolean(this.hass?.user?.is_admin);
    return html`
      <div class="area-view area-view-missing">
        ${this._renderEmptyState(
          'mdi:map-marker-question-outline',
          this._t('layout.area_not_found_title'),
          this._t('layout.area_not_found_text'),
          html`
            <button class="dd-empty-state-button primary" type="button" @click=${() => this._selectView('home')}>
              <ha-icon icon="mdi:home-outline"></ha-icon>
              <span>${this._t('navigation.back_home')}</span>
            </button>
            ${isAdmin ? html`
              <button class="dd-empty-state-button" type="button" @click=${() => this._openHomeAssistantPage('/config/areas')}>
                <ha-icon icon="mdi:cog-outline"></ha-icon>
                <span>${this._t('layout.manage_areas')}</span>
              </button>
            ` : nothing}
          `
        )}
      </div>
    `;
  }

  // ---- Edit mode -----------------------------------------------------------------

  /** Home Assistant only lets administrators store a dashboard, and not one in YAML. */
  private _canEditLayout(): boolean {
    if (!this.hass?.user?.is_admin || !this._canManageDashboard()) return false;
    const panel = (this.hass as any).panels?.[this._getDashboardUrlPath() || 'lovelace'];
    return panel?.config?.mode !== 'yaml';
  }

  private _startEdit = async (): Promise<void> => {
    if (this._editMode || this._editorLoading || this._selectedView === 'settings' || !this._canEditLayout()) return;
    this._editorLoading = true;
    try {
      const urlPath = this._getDashboardUrlPath();
      const loaded = await loadLater(this, async () => (this._editorModule = await import('./layout-editor')));
      if (!loaded) return;
      const stored = await this.hass.callWS<any>({ type: 'lovelace/config', ...(urlPath ? { url_path: urlPath } : {}) })
        .catch(() => undefined);
      if (!this.isConnected || !this._canEditLayout() || urlPath !== this._getDashboardUrlPath()) return;
      if (!canStoreSetup(stored)) {
        this._showToast(this._t('edit.not_possible'));
        return;
      }
      this._closeMobileNav();
      this._editUrlPath = urlPath;
      this._openEditor(this.config);
      await this.updateComplete;
      this.renderRoot.querySelector<HTMLElement>('.edit-bar-button.done')?.focus({ preventScroll: true });
    } finally {
      this._editorLoading = false;
    }
  };

  /** `start` is how everything was: what differs from it is stored in the end. */
  private _openEditor(start: DwainsDashboardConfig): void {
    if (!this._editorModule || this._editMode) return;
    this._editStart = start;
    this._editor = new this._editorModule.LayoutEditor(this._editorHost());
    this._editMode = true;
    const editor = this._editor;
    void this.updateComplete.then(() => {
      if (this._editor === editor) editor.attach();
    });
  }

  private async _openSettingsAfterEdit(page: string): Promise<void> {
    const stored = this._endEdit(true);
    // Home Assistant builds the dashboard again after saving, so the settings open after that.
    const wait = stored ? SETTINGS_AFTER_SAVE_MS : 0;
    await stored;
    window.setTimeout(() => {
      rememberSettingsPage(page);
      window.dispatchEvent(new CustomEvent('dwains-dashboard-next-open-settings', { cancelable: true }));
    }, wait);
  }

  /**
   * Leaves the edit mode, and stores what was changed or goes back to how it
   * was. Returns the saving, when there is something to save.
   */
  private _endEdit(save: boolean): Promise<void> | undefined {
    if (!this._editMode) return undefined;
    const start = this._editStart;
    this._editor?.detach();
    this._editor = undefined;
    this._editStart = undefined;
    this._editMode = false;
    if (!start) return undefined;
    if (!save) {
      this.config = withLiveData(start, this.config);
      return undefined;
    }
    return this._storeChanges(start, this.config, this._editUrlPath);
  }

  /** Stores what differs between two configs, on top of what is stored now. */
  private _storeChanges(from: DwainsDashboardConfig, to: DwainsDashboardConfig, urlPath: string | undefined): Promise<void> | undefined {
    const draft = createDashboardSettingsDraft(settingsEditorConfig(from), settingsEditorConfig(to));
    return draft ? this._saveEdit(draft, urlPath, from) : undefined;
  }

  private async _saveEdit(draft: DashboardSettingsDraft, urlPath: string | undefined, start: DwainsDashboardConfig, tries = 0): Promise<void> {
    // After leaving the dashboard this card is gone, but Home Assistant is still there.
    const root = document.querySelector('home-assistant') as (HTMLElement & { hass?: HomeAssistant }) | null;
    try {
      const saved = await updateStoredDashboardStrategy(root?.hass ?? this.hass, urlPath, strategy =>
        applyDashboardSettingsDraft(strategy ?? {}, draft, true));
      if (saved?.strategy && this.isConnected && !this._editMode) this._applyStoredSettings(saved.strategy);
    } catch (err) {
      console.error('Failed to save the layout:', err);
      // The connection can be gone for a moment.
      if (tries < EDIT_SAVE_RETRIES_MS.length) {
        await new Promise(resolve => setTimeout(resolve, EDIT_SAVE_RETRIES_MS[tries]));
        return this._saveEdit(draft, urlPath, start, tries + 1);
      }
      fireEvent(root ?? this, 'hass-notification', { message: this._t('error.settings_save', { error: errorText(err) }), duration: 10_000 });
      // Back in the edit mode with everything that was changed, to try again or to cancel.
      if (this.isConnected && !this._editMode && this._selectedView !== 'settings' && this._canEditLayout() &&
        urlPath === this._getDashboardUrlPath()) this._openEditor(start);
    }
  }

  private _handleVisibilityChange = (): void => {
    if (document.visibilityState === 'hidden' && this._editor?.changes) void this._endEdit(true);
  };

  /** Closing the tab does not leave time to save. */
  private _handleBeforeUnload = (event: BeforeUnloadEvent): void => {
    if (!this._editor?.changes) return;
    event.preventDefault();
    event.returnValue = '';
  };

  /** Hold an empty place, or the name of a section, to start editing, like the icons of a phone. */
  private _handleHomePointerDown = (event: PointerEvent): void => {
    this._cancelEditHold();
    if (!event.isPrimary || event.button !== 0 || this._editMode || !this._canEditLayout()) return;
    for (const target of event.composedPath()) {
      if (target === event.currentTarget) break;
      if (!(target instanceof Element)) continue;
      if (target.matches('button, a, input, select, textarea, article, [role="button"], [tabindex], [data-dd-wall-tablet-hold], dwains-dashboard-next-card-host, dwains-dashboard-next-today-card, dwains-dashboard-next-now-playing')) return;
    }
    const start = { x: event.clientX, y: event.clientY };
    const move = (moved: PointerEvent) => {
      if (Math.hypot(moved.clientX - start.x, moved.clientY - start.y) > EDIT_HOLD_SLOP_PX) this._cancelEditHold();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', this._cancelEditHold);
    window.addEventListener('pointercancel', this._cancelEditHold);
    this._editHoldStop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', this._cancelEditHold);
      window.removeEventListener('pointercancel', this._cancelEditHold);
    };
    this._editHoldTimer = window.setTimeout(() => {
      this._cancelEditHold();
      navigator.vibrate?.(18);
      void this._startEdit();
    }, EDIT_HOLD_MS);
  };

  private _editHoldStop?: () => void;

  private _cancelEditHold = (): void => {
    if (this._editHoldTimer !== undefined) window.clearTimeout(this._editHoldTimer);
    this._editHoldTimer = undefined;
    this._editHoldStop?.();
    this._editHoldStop = undefined;
  };

  private _editorHost(): EditorHost {
    const card = this;
    const area = (areaId: string) => this.config?.areas?.find(entry => entry.area_id === areaId);
    return {
      element: this,
      root: this.renderRoot as ShadowRoot,
      get hass() { return card.hass; },
      get config() { return card.config; },
      get isMobile() { return card._isMobile; },
      get updateComplete() { return card.updateComplete; },
      t: (key, vars) => this._t(key, vars),
      requestUpdate: () => this.requestUpdate(),
      setConfig: config => { this.config = config; },
      scroller: () => (this._isMobile ? null : this.renderRoot.querySelector<HTMLElement>('.content-area')),
      finish: save => {
        void this._endEdit(save);
        void this.updateComplete.then(() =>
          this.renderRoot?.querySelector<HTMLElement>('[data-edit-button]')?.focus({ preventScroll: true }));
      },
      store: (from, to) => void this._storeChanges(from, to, this._editUrlPath),
      confirm: (title, message, confirmLabel) => this._showConfirmation(title, message, { confirmLabel, destructive: true }),
      openSettings: page => void this._openSettingsAfterEdit(page),
      addCard: (name, onAdd, entityId) => this._addLovelaceCard(name, onAdd, entityId),
      editCard: (entry, name, onSave) => this._editLovelaceCard(entry, name, onSave),
      entityName: entityId => this.hass.states[entityId]?.attributes?.friendly_name || getEntityRegistry(this.hass)[entityId]?.name || entityId,

      sectionShown: section => section !== 'areas' || this._isMobile || this._isDesktopAreaSidebarCollapsed(),
      areas: () => this._getVisibleSortedAreas(),
      allAreaIds: () => this._visibleSortedAreas(
        this.config.areas || [], this._setupAreasDisplay(this.config.areas_display), ddLocale(this.hass)
      ).map(entry => entry.area_id),
      favorites: () => this._getManualFavoriteEntities(),
      suggestedFavorites: () => {
        const manual = new Set(this.config.favorites || []);
        return this._getEffectiveFavoriteEntities().filter(entityId => !manual.has(entityId));
      },
      scenes: () => this._getHomeSceneItems(),
      cameras: () => this._getHomeAreaCameras().map(camera => ({ id: camera.entityId, name: camera.name })),
      hiddenCameras: () => this._getHomeAreaCameras(true).map(camera => ({ id: camera.entityId, name: camera.name })),
      todos: () => this._getHomeTodoEntities(true),
      favoriteCard: entityId => this._renderFavoriteCard(entityId),
      areaCard: entry => this._renderMobileHomeAreaCard(entry),
      sceneChip: item => this._renderHomeSceneChip(item),
      cameraCard: entityId => {
        const camera = this._getHomeAreaCameras().find(entry => entry.entityId === entityId);
        return camera ? this._renderHomeCameraCard(camera) : nothing;
      },
      informationCard: key => this._renderEditInformationCard(key),
      customCard: entry => html`<dwains-dashboard-next-card-host eager .hass=${this.hass} .config=${entry}></dwains-dashboard-next-card-host>`,
      todoCard: entityId => html`<dwains-dashboard-next-card-host
        eager .hass=${this.hass} .config=${{ type: 'todo-list', entity: entityId, title: this.hass.states[entityId]?.attributes?.friendly_name || entityId }}
      ></dwains-dashboard-next-card-host>`,

      groups: entry => this._sortAreaEntityGroups(entry.area_id, this._mobileEntityGroups(entry.area_id, this._editAreaEntities(entry.area_id))),
      ungrouped: entry => (this.config.areas_options?.[entry.area_id]?.entity_layout === 'ungrouped'
        ? this._editAreaEntities(entry.area_id)
        : undefined),
      groupOf: entityId => this._mobileEntityTypeKey(entityId) || 'other',
      entityCard: (entry, entity) => this._renderMobileEntityCard(entry, entity),
      entityHidden: (areaId, entityId) => this._isAreaEntityHidden(areaId, entityId),
      toggleEntityPatch: (areaId, entityId) => this._toggleEntityPatch(areaId, entityId),
      entityOrderPatch: (areaId, group, order) => this._entityOrderPatch(areaId, group, order),
      customCards: areaId => (area(areaId) ? this._getAreaCustomCards(areaId) : []),
      cardGridStyle: entry => this._customCardGridStyle(entry),
      newCardId: () => this._customCardId(),
    };
  }

  /** The entities of a room as the edit mode lists them: in their order, with the hidden ones. */
  private _editAreaEntities(areaId: string): EntityConfig[] {
    return this._sortAreaEntities(areaId, areaPageEntities(this._getEditableAreaEntities(areaId), this.hass, this.config, areaId));
  }

  /** A house information card in the edit mode; the cards of the device groups are one tile there. */
  private _renderEditInformationCard(key: HomeInformationCardKey) {
    const card = this._renderInformationCard(key);
    if (card !== nothing) return card;
    const meta = HOME_INFORMATION_CARD_META[key];
    return html`
      <div class="home-status-card">
        <div class="status-card-icon"><ha-icon icon=${meta.icon}></ha-icon></div>
        <div class="status-card-title">${this._t(meta.labelKey)}</div>
      </div>
    `;
  }

  // Area custom cards, grouped by placement around the standard area sections.
  private _renderCustomCardSlot(areaId: string, placement: string) {
    const cards = this._getAreaCustomCards(areaId).filter(entry => entry.placement === placement);
    if (!cards.length) return nothing;

    return html`
      <div class="dd-custom-section">
        <div class="dd-custom-slot-head">
          <div class="dd-custom-slot-title">
            <ha-icon icon="mdi:cards-outline"></ha-icon>
            <span>${this._t('layout.custom_cards')}</span>
          </div>
        </div>
        <div class="dd-custom-grid">
          ${repeat(cards, entry => entry.id, entry => this._renderCustomCard(entry))}
        </div>
      </div>
    `;
  }

  private _renderCustomCard(entry: NormalizedAreaCustomCard) {
    const classes = {
      'dd-custom-card-wrap': true,
      'dd-grid-full': entry.card?.grid_options?.columns === 'full',
    };

    // dwains-dashboard-next-card-host manages the HA card in its own light DOM.
    return html`
      <div class=${classMap(classes)} style=${styleMap(this._customCardGridStyle(entry.card))}>
        <dwains-dashboard-next-card-host .hass=${this.hass} .config=${entry.card}></dwains-dashboard-next-card-host>
      </div>
    `;
  }

  private _customCardGridStyle(card: any): Record<string, string> {
    const options = card?.grid_options;
    if (!options || typeof options !== 'object') return {};

    const styles: Record<string, string> = {};
    if (options.columns === 'full') {
      styles['--dd-card-grid-column'] = '1 / -1';
    } else if (typeof options.columns === 'number' && Number.isFinite(options.columns)) {
      const columns = Math.max(1, Math.min(12, Math.round(options.columns)));
      styles['--dd-card-grid-column'] = `span ${columns}`;
    }

    if (typeof options.rows === 'number' && Number.isFinite(options.rows)) {
      const rows = Math.max(1, Math.min(12, Math.round(options.rows)));
      styles['--dd-card-grid-min-height'] = `${rows * 56 + (rows - 1) * 8}px`;
    }

    return styles;
  }

  private _getDomainSlotCustomCards(
    areaId: string,
    groupKey: string,
    slotIndex: number,
    entityCount: number
  ): NormalizedAreaCustomCard[] {
    const placement = this._customCardPlacementInDomain(groupKey, slotIndex);
    const legacyAfterPlacement = this._customCardPlacementAfter(groupKey);

    return this._getAreaCustomCards(areaId).filter(entry => {
      if (entry.placement === placement) return true;
      const domainPlacementIndex = this._domainCustomCardPlacementIndex(entry.placement, groupKey);
      if (slotIndex === entityCount && domainPlacementIndex !== undefined && domainPlacementIndex > entityCount) {
        return true;
      }
      return slotIndex === entityCount && entry.placement === legacyAfterPlacement;
    });
  }

  private _domainCustomCardPlacementIndex(placement: string, groupKey: string): number | undefined {
    const prefix = `domain:${groupKey}:`;
    if (!placement.startsWith(prefix)) return undefined;
    const index = Number(placement.slice(prefix.length));
    return Number.isFinite(index) && index >= 0 ? index : undefined;
  }

  private _renderDomainCustomCardSlot(areaId: string, groupKey: string, slotIndex: number, entityCount: number) {
    const cards = this._getDomainSlotCustomCards(areaId, groupKey, slotIndex, entityCount);
    return cards.length ? cards.map(entry => this._renderCustomCard(entry)) : nothing;
  }

  private _renderUngroupedCustomCardSlot(areaId: string, slotIndex: number) {
    const placement = `ungrouped:${Math.max(0, slotIndex)}`;
    const cards = this._getAreaCustomCards(areaId).filter((entry) => entry.placement === placement);
    return cards.length ? cards.map(entry => this._renderCustomCard(entry)) : nothing;
  }

  private _customCardPlacementAfter(groupKey: string): string {
    return `after:${groupKey}`;
  }

  private _customCardPlacementInDomain(groupKey: string, index: number): string {
    return `domain:${groupKey}:${Math.max(0, index)}`;
  }

  private _customCardId(): string {
    return `area-card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  private _getAreaCustomCards(areaId: string): NormalizedAreaCustomCard[] {
    const options: any = this.config?.areas_options?.[areaId] || {};
    return Array.isArray(options.custom_cards)
      ? options.custom_cards
          .map((entry: any, index: number) => ({
            id: String(entry?.id || `generated-${index}`),
            // Cards in a group that was split or merged follow its entities.
            placement: migrateAreaCardPlacement(String(entry?.placement || 'bottom')),
            card: entry?.card,
          }))
          .filter((entry: NormalizedAreaCustomCard) => entry.card && typeof entry.card === 'object')
      : [];
  }

  private _addLovelaceCard(name: string, onAdd: (card: LovelaceCardConfig) => void, entityId?: string): void {
    if (!this._canManageDashboard()) return;
    showCardEditorDialog(this, { areaName: name, onSave: onAdd, entityId });
  }

  private _editLovelaceCard(card: LovelaceCardConfig, name: string, onSave: (card: LovelaceCardConfig) => void): void {
    if (!this._canManageDashboard()) return;
    showCardEditorDialog(this, { card, areaName: name, onSave });
  }

  private _getDashboardUrlPath(): string | undefined {
    const seg = window.location.pathname.split('/')[1];
    if (!seg || seg === 'lovelace') return undefined;
    return seg;
  }

  private async _saveAreaOptionsPatch(areaId: string, patch: Record<string, any>): Promise<void> {
    if (!this._canManageDashboard()) return;
    const options = this.config.areas_options || {};
    // Shown right away, without waiting for Home Assistant.
    this.config = { ...this.config, areas_options: { ...options, [areaId]: { ...options[areaId], ...patch } } };
    try {
      await updateStoredDashboardStrategy(this.hass, this._getDashboardUrlPath(), strategy => strategy ? {
        ...strategy,
        areas_options: { ...strategy.areas_options, [areaId]: { ...strategy.areas_options?.[areaId], ...patch } },
      } : null);
    } catch (e) {
      console.error('Saving area options failed:', e);
      this._showToast(this._t('layout.save_card_failed', { error: String(e) }));
    }
  }

  /** "On", "Off", "2 of 3 on" or the open and closed variants for covers. */
  private _areaTileState(active: number, total: number, kind: 'on' | 'open'): string {
    if (kind === 'open') {
      if (total === 1) return this._t(active ? 'common.open' : 'common.closed');
      return active ? this._t('area_header.open_count', { active, total }) : this._t('common.closed');
    }
    if (total === 1) return this._t(active ? 'common.on' : 'common.off');
    return active ? this._t('area_header.on_count', { active, total }) : this._t('common.off');
  }

  /** Closed is the resting state of every cover group; the icon shows when something is open. */
  private _areaCoverTileIcon(groupKey: AreaCoverGroup, isOpen: boolean): string {
    if (groupKey === 'cover_openings') return isOpen ? 'mdi:door-open' : 'mdi:door-closed';
    if (groupKey === 'cover_gates') return isOpen ? 'mdi:gate-open' : 'mdi:gate';
    return isOpen ? 'mdi:blinds-horizontal' : 'mdi:blinds-horizontal-closed';
  }

  private _renderAreaQuickTiles(areaId: string, entities: EntityConfig[]) {
    const lights = entities.filter(e => e.entity_id.startsWith('light.'));
    const switches = entities.filter(e => e.entity_id.startsWith('switch.'));
    // One tile per cover group, for example blinds apart from the garage door.
    const coverGroups = groupAreaCovers(entities, this.hass.states);
    const hasCovers = AREA_COVER_GROUPS.some(groupKey => coverGroups[groupKey].length > 0);
    const fans = entities.filter(e => e.entity_id.startsWith('fan.'));
    const climates = entities.filter(e => e.entity_id.startsWith('climate.'));

    if (!lights.length && !switches.length && !hasCovers && !fans.length && !climates.length) {
      return nothing;
    }

    const toggleTile = (
      kind: 'light' | 'switch' | 'fan',
      group: EntityConfig[],
      icons: [string, string],
      actionKey: [string, string],
      onClick: () => void
    ) => {
      const available = group.filter(entity => isEntityActionAvailable(this.hass.states[entity.entity_id]));
      const total = available.length;
      const offline = group.length - total;
      const active = this._countActiveEntities(available, kind);
      const isOn = active > 0;
      const label = this._t(`area_header.room_${kind}`);
      const state = [
        total ? this._areaTileState(active, total, 'on') : this._t('common.unavailable'),
        total && offline ? this._tp('devices.unavailable_device', offline) : '',
      ].filter(Boolean).join(' · ');
      const action = this._t(isOn ? actionKey[1] : actionKey[0], { active, total });
      return html`
        <button
          class="dd-room-tile ${kind} ${isOn ? 'is-on' : ''}"
          type="button"
          ?disabled=${total === 0}
          aria-pressed=${isOn ? 'true' : 'false'}
          title=${total ? action : state}
          aria-label=${total ? `${label}: ${state}. ${action}` : `${label}: ${state}`}
          @click=${onClick}
        >
          <span class="dd-room-tile-icon">
            <ha-icon icon=${isOn ? icons[1] : icons[0]}></ha-icon>
          </span>
          <span class="dd-room-tile-copy">
            <span class="dd-room-tile-label">${label}</span>
            <span class="dd-room-tile-state">${state}</span>
          </span>
          <span class="dd-room-tile-switch" aria-hidden="true"></span>
        </button>
      `;
    };

    const coverTile = (groupKey: AreaCoverGroup, covers: EntityConfig[]) => {
      if (!covers.length) return nothing;
      const available = covers.filter(entity => isEntityActionAvailable(this.hass.states[entity.entity_id]));
      const openCovers = available.filter(entity => this._isEntityActiveForUi(this.hass.states[entity.entity_id], 'cover')).length;
      const isOpen = openCovers > 0;
      const label = this._mobileGroupName(groupKey);
      const pending = this._pendingAreaCoverActions.has(`${areaId}:${groupKey}`);
      const moving = available.map(entity => this.hass.states[entity.entity_id]!)
        .find(entity => entity.state === 'opening' || entity.state === 'closing');
      const state = moving
        ? this.hass.formatEntityState?.(moving) || moving.state
        : available.length
          ? this._areaTileState(openCovers, available.length, 'open')
          : this._t('common.unavailable');
      const offline = covers.length - available.length;
      const openTargets = available.filter(entity => supportsDeviceCommand(this.hass.states[entity.entity_id], 'open_cover'));
      const closeTargets = available.filter(entity => supportsDeviceCommand(this.hass.states[entity.entity_id], 'close_cover'));
      const openLabel = this._t('action.entity_action', {
        action: this._t('action.covers_open_summary', { total: openTargets.length }), name: label,
      });
      const closeLabel = this._t('action.entity_action', {
        action: this._t('action.covers_close_summary', {
          active: closeTargets.filter(entity => this._isEntityActiveForUi(this.hass.states[entity.entity_id], 'cover')).length,
          total: closeTargets.length,
        }),
        name: label,
      });
      return html`
        <div class="dd-room-tile cover ${groupKey} has-actions ${isOpen ? 'is-on' : ''}" aria-busy=${String(pending)}>
          <span class="dd-room-tile-icon">
            <ha-icon icon=${this._areaCoverTileIcon(groupKey, isOpen)}></ha-icon>
          </span>
          <span class="dd-room-tile-copy">
            <span class="dd-room-tile-label">${label}</span>
            <span class="dd-room-tile-state">
              ${state}
              ${offline && available.length ? ` · ${this._tp('devices.unavailable_device', offline)}` : nothing}
              ${pending ? ` · ${this._t('common.loading')}` : nothing}
            </span>
          </span>
          <span class="dd-room-tile-actions">
            <button
              class="dd-room-tile-action"
              type="button"
              title=${openLabel}
              aria-label=${openLabel}
              ?disabled=${!openTargets.length}
              aria-disabled=${pending || !openTargets.some(entity => this._deviceCommands.canSend(this.hass.states[entity.entity_id], 'open_cover')) ? 'true' : nothing}
              @click=${() => void this._setAreaCoverState(areaId, true, groupKey)}
            >
              <ha-icon icon="mdi:arrow-up"></ha-icon>
            </button>
            <button
              class="dd-room-tile-action"
              type="button"
              title=${closeLabel}
              aria-label=${closeLabel}
              ?disabled=${!closeTargets.length}
              aria-disabled=${pending || !closeTargets.some(entity => this._deviceCommands.canSend(this.hass.states[entity.entity_id], 'close_cover')) ? 'true' : nothing}
              @click=${() => void this._setAreaCoverState(areaId, false, groupKey)}
            >
              <ha-icon icon="mdi:arrow-down"></ha-icon>
            </button>
          </span>
        </div>
      `;
    };

    const activeClimates = this._countActiveEntities(climates, 'climate');
    const singleClimateState = climates.length === 1 ? this.hass.states[climates[0]!.entity_id] : undefined;
    const currentTemperature = singleClimateState?.attributes?.current_temperature;
    const temperatureUnit = (this.hass.config as any)?.unit_system?.temperature || '°';
    const climateValue = currentTemperature !== undefined && currentTemperature !== null
      ? formatValueWithUnit(currentTemperature, temperatureUnit)
      : this._tp('common.entity', climates.length);

    return html`
      <div class="dd-room-tiles">
        ${lights.length ? toggleTile(
          'light',
          lights,
          ['mdi:lightbulb-outline', 'mdi:lightbulb'],
          ['action.lights_on_summary', 'action.lights_off_summary'],
          () => this._setAreaLights(areaId)
        ) : nothing}
        ${switches.length ? toggleTile(
          'switch',
          switches,
          ['mdi:power-plug-off-outline', 'mdi:power-plug'],
          ['action.switches_on_summary', 'action.switches_off_summary'],
          () => this._toggleAreaSwitches(areaId)
        ) : nothing}
        ${AREA_COVER_GROUPS.map(groupKey => coverTile(groupKey, coverGroups[groupKey]))}
        ${fans.length ? toggleTile(
          'fan',
          fans,
          ['mdi:fan-off', 'mdi:fan'],
          ['action.fans_on_summary', 'action.fans_off_summary'],
          () => this._toggleAreaFans(areaId)
        ) : nothing}
        ${climates.length ? html`
          <button
            class="dd-room-tile climate ${activeClimates > 0 ? 'is-on' : ''}"
            type="button"
            title=${this._t('action.open_climate_controls')}
            aria-label=${`${this._t('domain.climate')}: ${climateValue}. ${this._t('action.open_climate_controls')}`}
            @click=${() => this._openAreaClimateControls(areaId, climates)}
          >
            <span class="dd-room-tile-icon">
              <ha-icon icon=${getDomainIcon('climate')}></ha-icon>
            </span>
            <span class="dd-room-tile-copy">
              <span class="dd-room-tile-label">${this._t('domain.climate')}</span>
              <span class="dd-room-tile-state">${climateValue}</span>
            </span>
            <ha-icon class="dd-room-tile-chevron" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
          </button>
        ` : nothing}
      </div>
    `;
  }

  /**
   * Phone only: a slim bar with the room name that slides in once the large
   * header has scrolled away. Scrolling up a little also shows the room tiles.
   */
  private _renderAreaCompactBar(
    area: AreaConfig,
    areaData: AreaData,
    deviceLabel: string,
    backButton: unknown,
    actions: unknown,
    tiles: unknown
  ) {
    const visible = this._areaHeaderStuck;
    const readings = [areaData.temperature, areaData.humidity].filter(Boolean).join(' · ');
    return html`
      <div class="dd-room-compact ${visible ? 'is-visible' : ''}" ?inert=${!visible} aria-hidden=${visible ? 'false' : 'true'}>
        <div class="dd-room-compact-panel">
          <div class="dd-room-compact-bar">
            ${backButton}
            <div class="dd-room-compact-title">
              <strong>${area.name}</strong>
              <span>${readings || deviceLabel}</span>
            </div>
            <div class="dd-page-header-actions">${actions}</div>
          </div>
          ${visible && this._areaHeaderRevealed ? tiles : nothing}
        </div>
      </div>
    `;
  }

  private _renderAreaMobileCameraAction(entities: EntityConfig[]) {
    const camera = entities.find(entity => {
      if (!entity.entity_id.startsWith('camera.')) return false;
      const state = this.hass?.states?.[entity.entity_id]?.state;
      return Boolean(state && state !== 'unavailable' && state !== 'unknown');
    });
    if (!camera) return nothing;

    return html`
      <button
        class="dd-page-header-button"
        type="button"
        title=${this._t('action.open_camera')}
        aria-label=${this._t('action.open_camera')}
        @click=${() => this._showMoreInfo(camera.entity_id)}
      >
        <ha-icon icon="mdi:video-outline"></ha-icon>
      </button>
    `;
  }

  private _renderAreaHeaderReadings(areaData: AreaData) {
    return [
      areaData.temperature ? html`
        <span class="dd-page-header-reading temperature" title=${this._t('home.temperature')}>
          <ha-icon icon="mdi:thermometer" aria-hidden="true"></ha-icon>
          <span class="dd-visually-hidden">${this._t('home.temperature')}</span>
          ${areaData.temperature}
        </span>
      ` : nothing,
      areaData.humidity ? html`
        <span class="dd-page-header-reading humidity" title=${this._t('home.humidity')}>
          <ha-icon icon="mdi:water-percent" aria-hidden="true"></ha-icon>
          <span class="dd-visually-hidden">${this._t('home.humidity')}</span>
          ${areaData.humidity}
        </span>
      ` : nothing,
    ];
  }

  private _renderMobileEntitiesSection(area: AreaConfig, entities: EntityConfig[]) {
    const orderedEntities = this._sortAreaEntities(area.area_id, entities);
    if (this.config?.areas_options?.[area.area_id]?.entity_layout === 'ungrouped') {
      return this._renderUngroupedAreaEntities(area, orderedEntities);
    }

    const groups = this._sortAreaEntityGroups(
      area.area_id,
      this._mobileEntityGroups(area.area_id, orderedEntities)
    );
    if (!groups.length) return nothing;
    const renderedGroups = this._isMobile && !this._renderAllMobileAreaEntities && groups.length > MOBILE_INITIAL_ENTITY_GROUPS
      ? groups.slice(0, MOBILE_INITIAL_ENTITY_GROUPS)
      : groups;

    return html`
      <section class="mobile-entities-section layout-${this._mobileEntityLayout}">
        ${renderedGroups.map(group => {
          const controllableEntities = this._mobileControllableEntities(group.entities);
          // The room header already controls light, switch, cover and fan.
          const hasActions = controllableEntities.length > 0 &&
            !controllableEntities.every(e => /^(light|switch|fan|cover)\./.test(e.entity_id));
          // A master switch shows "2 of 5 on", which already tells how many there are.
          const showsMasterCount = hasActions && this._mobileDomainMasterShowsCount(controllableEntities);
          const gridMode = this._mobileEntityLayout === 'grid';
          const renderedEntities = this._isMobile && !this._renderAllMobileAreaEntities && group.entities.length > MOBILE_INITIAL_ENTITY_CARDS
            ? group.entities.slice(0, MOBILE_INITIAL_ENTITY_CARDS)
            : group.entities;
          const collapseKey = `${area.area_id}:${group.key}`;
          const collapsed = this._collapsedAreaGroups.has(collapseKey);
          const railId = `mobile-group-${group.key}`;
          const titleCopy = html`
            <span class="mobile-domain-title-copy">
              <span class="mobile-domain-title-label">${group.name}</span>
              ${group.entities.length > 0 && !showsMasterCount ? html`
                <span class="mobile-domain-count">(${this._tp('common.item', group.entities.length)})</span>
              ` : nothing}
            </span>
          `;

          return html`
            <div
              class=${classMap({
                'mobile-domain-group': true,
                'is-collapsed': collapsed,
              })}
            >
              <div class="mobile-domain-header">
                <div class="mobile-domain-title">
                  ${group.key === 'todo'
                    ? html`<span class="mobile-layout-toggle static"><ha-icon icon="mdi:clipboard-list-outline"></ha-icon></span>`
                    : html`
                        <button
                          class="mobile-layout-toggle ${gridMode ? 'active' : ''}"
                          type="button"
                          title=${gridMode ? this._t('layout.swipe_cards') : this._t('layout.show_all_cards')}
                          aria-label=${gridMode ? this._t('layout.switch_swipe_cards') : this._t('layout.show_all_cards')}
                          @click=${this._toggleMobileEntityLayout}
                        >
                          <ha-icon icon=${gridMode ? 'mdi:view-carousel-outline' : 'mdi:view-grid-outline'}></ha-icon>
                        </button>
                      `}
                  <button
                    class="mobile-domain-collapse"
                    type="button"
                    aria-expanded=${collapsed ? 'false' : 'true'}
                    aria-controls=${railId}
                    title=${this._t(collapsed ? 'layout.expand_group' : 'layout.collapse_group')}
                    @click=${() => this._toggleAreaGroupCollapsed(collapseKey)}
                  >
                    ${titleCopy}
                    <ha-icon class="mobile-domain-collapse-icon" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
                  </button>
                </div>
                <div class="mobile-domain-header-actions">
                  ${hasActions ? this._renderMobileDomainMaster(group, controllableEntities) : nothing}
                </div>
	              </div>
	              <div class="mobile-entity-rail" id=${railId} ?hidden=${collapsed}>
	                ${collapsed ? nothing : html`
	                  ${this._renderDomainCustomCardSlot(area.area_id, group.key, 0, renderedEntities.length)}
	                  ${repeat(
	                    renderedEntities,
	                    entity => entity.entity_id,
	                    (entity, index) => html`
                        ${this._renderMobileEntityCard(area, entity)}
                        ${this._renderDomainCustomCardSlot(area.area_id, group.key, index + 1, renderedEntities.length)}
                      `
	                  )}
	                `}
	              </div>
	            </div>
	          `;
	        })}
      </section>
    `;
  }

  private _toggleAreaGroupCollapsed(collapseKey: string): void {
    const next = new Set(this._collapsedAreaGroups);
    if (next.has(collapseKey)) {
      next.delete(collapseKey);
    } else {
      next.add(collapseKey);
    }
    this._collapsedAreaGroups = next;
  }

  private _renderUngroupedAreaEntities(area: AreaConfig, entities: EntityConfig[]) {
    const hasPlacedCustomCards = this._getAreaCustomCards(area.area_id).some((entry) =>
      entry.placement.startsWith('ungrouped:') ||
      entry.placement.startsWith('domain:') ||
      entry.placement.startsWith('after:')
    );
    if (!entities.length && !hasPlacedCustomCards) return nothing;

    const gridMode = this._mobileEntityLayout === 'grid';
    const groupTotals = new Map<string, number>();
    entities.forEach((entity) => {
      const key = this._mobileEntityTypeKey(entity.entity_id) || 'other';
      groupTotals.set(key, (groupTotals.get(key) || 0) + 1);
    });

    const groupIndexes = new Map<string, number>();
    // Cards whose place is not on the page (past the last entity, or in a group
    // with no entity shown) go at the end instead of disappearing.
    const overflowCards = overflowingUngroupedCustomCards(
      this._getAreaCustomCards(area.area_id),
      entities.length,
      new Set(groupTotals.keys())
    );
    return html`
      <section class="mobile-entities-section area-ungrouped-entities layout-${this._mobileEntityLayout}">
        <div class="mobile-domain-group area-ungrouped-group">
          <div class="mobile-domain-header">
            <div class="mobile-domain-title">
              <button
                class="mobile-layout-toggle ${gridMode ? 'active' : ''}"
                type="button"
                title=${gridMode ? this._t('layout.swipe_cards') : this._t('layout.show_all_cards')}
                aria-label=${gridMode ? this._t('layout.switch_swipe_cards') : this._t('layout.show_all_cards')}
                @click=${this._toggleMobileEntityLayout}
              >
                <ha-icon icon=${gridMode ? 'mdi:view-carousel-outline' : 'mdi:view-grid-outline'}></ha-icon>
              </button>
              <span class="mobile-domain-title-copy">
                <span class="mobile-domain-title-label">${this._t('layout.entities')}</span>
                <span class="mobile-domain-count">(${this._tp('common.entity', entities.length)})</span>
              </span>
            </div>
          </div>
          <div class="mobile-entity-rail">
            ${this._renderUngroupedCustomCardSlot(area.area_id, 0)}
            ${entities.map((entity, entityIndex) => {
              const groupKey = this._mobileEntityTypeKey(entity.entity_id) || 'other';
              const groupIndex = groupIndexes.get(groupKey) || 0;
              const groupTotal = groupTotals.get(groupKey) || 0;
              groupIndexes.set(groupKey, groupIndex + 1);
              return html`
                ${groupIndex === 0
                  ? this._renderDomainCustomCardSlot(area.area_id, groupKey, 0, groupTotal)
                  : nothing}
                ${this._renderMobileEntityCard(area, entity)}
                ${this._renderDomainCustomCardSlot(area.area_id, groupKey, groupIndex + 1, groupTotal)}
                ${this._renderUngroupedCustomCardSlot(area.area_id, entityIndex + 1)}
              `;
            })}
            ${overflowCards.map(entry => this._renderCustomCard(entry))}
          </div>
        </div>
      </section>
    `;
  }

  /** Master switches (not the cover or lock buttons) of groups with more than one entity show a count. */
  private _mobileDomainMasterShowsCount(controllableEntities: EntityConfig[]): boolean {
    if (controllableEntities.length < 2) return false;
    const domain = controllableEntities[0]!.entity_id.split('.')[0] || '';
    return this._mobileEntityActionKind(domain) === 'toggle';
  }

  private _renderMobileDomainMaster(
    group: MobileEntityGroup,
    entities: EntityConfig[] = this._mobileControllableEntities(group.entities)
  ) {
    if (!entities.length) return nothing;

    const domain = entities[0]!.entity_id.split('.')[0] || group.key;
    const activeCount = entities.filter((entity) => {
      const state = this._getEffectiveEntityState(this.hass.states[entity.entity_id]);
      return this._isEntityActiveForUi(state, domain);
    }).length;
    const active = activeCount > 0;

    if (domain === 'cover') {
      return this._renderMobileDomainActions(
        domain,
        entities,
        [
          { turnOn: true, label: this._t('action.open_all'), icon: 'mdi:arrow-up', active },
          { turnOn: false, label: this._t('action.close_all'), icon: 'mdi:arrow-down', active: !active },
        ]
      );
    }

    if (domain === 'lock') {
      return this._renderMobileDomainActions(
        domain,
        entities,
        [
          { turnOn: false, label: this._t('action.lock_all'), icon: 'mdi:lock-outline', active: !active },
          { turnOn: true, label: this._t('action.unlock_all'), icon: 'mdi:lock-open-variant-outline', active },
        ]
      );
    }

    const label = this._mobileDomainMasterLabel(domain, active, activeCount, entities.length);
    const icon = this._mobileDomainMasterIcon(domain, active);
    const count = this._mobileDomainMasterShowsCount(entities)
      ? this._t('area_header.on_count', { active: activeCount, total: entities.length })
      : '';

    return html`
      <button
        class="mobile-domain-master domain-${domain} ${active ? 'active' : ''} ${count ? 'has-count' : ''}"
        type="button"
        title=${label}
        aria-label=${label}
        aria-pressed=${active ? 'true' : 'false'}
        @click=${(event: Event) => {
          event.stopPropagation();
          void this._requestMobileGroupState(entities, !active, domain);
        }}
      >
        <ha-icon icon=${icon}></ha-icon>
        ${count ? html`<span class="mobile-domain-master-count">${count}</span>` : nothing}
        <span class="mobile-domain-master-track" aria-hidden="true"></span>
      </button>
    `;
  }

  private _renderMobileDomainActions(
    domain: 'cover' | 'lock',
    entities: EntityConfig[],
    actions: Array<{ turnOn: boolean; label: string; icon: string; active: boolean }>
  ) {
    return html`
      <div class="mobile-domain-master-actions domain-${domain}" role="group">
        ${actions.map(action => {
          const command = roomDeviceCommand(domain, action.turnOn);
          const targets = entities.filter(entity => this._deviceCommands.canSend(this.hass.states[entity.entity_id], command));
          const label = `${action.label} · ${this._tp('common.entity', targets.length)}`;
          return html`
          <button
            class="mobile-domain-master-action ${action.active ? 'active' : ''}"
            type="button"
            title=${label}
            aria-label=${label}
            aria-disabled=${targets.length ? nothing : 'true'}
            @click=${(event: Event) => {
              event.stopPropagation();
              void this._requestMobileGroupState(targets, action.turnOn, domain);
            }}
          >
            <ha-icon icon=${action.icon}></ha-icon>
          </button>
        `;
        })}
      </div>
    `;
  }

  private _mobileDomainMasterLabel(domain: string, active: boolean, activeCount: number, total: number): string {
    if (domain === 'light') {
      return this._t(active ? 'action.lights_off_summary' : 'action.lights_on_summary', {
        active: activeCount,
        total,
      });
    }
    if (domain === 'cover') {
      return this._t(active ? 'action.covers_close_summary' : 'action.covers_open_summary', {
        active: activeCount,
        total,
      });
    }
    if (domain === 'fan') {
      return this._t(active ? 'action.fans_off_summary' : 'action.fans_on_summary', {
        active: activeCount,
        total,
      });
    }
    if (domain === 'lock') {
      return this._t(active ? 'action.lock' : 'action.unlock');
    }
    return this._t(active ? 'action.switches_off_summary' : 'action.switches_on_summary', {
      active: activeCount,
      total,
    });
  }

  private _mobileDomainMasterIcon(domain: string, active: boolean): string {
    if (domain === 'light') return active ? 'mdi:lightbulb' : 'mdi:lightbulb-outline';
    if (domain === 'switch') return active ? 'mdi:power-plug' : 'mdi:power-plug-off-outline';
    if (domain === 'fan') return active ? 'mdi:fan' : 'mdi:fan-off';
    if (domain === 'cover') return active ? 'mdi:window-shutter-open' : 'mdi:window-shutter';
    if (domain === 'lock') return active ? 'mdi:lock-open-variant-outline' : 'mdi:lock-outline';
    return active ? 'mdi:toggle-switch' : 'mdi:toggle-switch-off-outline';
  }

  private _customCardDomainGroupKeys(areaId: string): string[] {
    const groupKeys: string[] = [];

    this._getAreaCustomCards(areaId).forEach((entry) => {
      let groupKey: string | undefined;
      if (entry.placement.startsWith('domain:')) {
        const match = /^domain:(.+):\d+$/.exec(entry.placement);
        groupKey = match?.[1];
      } else if (entry.placement.startsWith('after:')) {
        groupKey = entry.placement.slice('after:'.length);
      }

      if (groupKey && !groupKeys.includes(groupKey)) groupKeys.push(groupKey);
    });

    return groupKeys;
  }

  private _mobileEntityGroups(areaId: string, entities: EntityConfig[]): MobileEntityGroup[] {
    const grouped = entities.reduce((acc, entity) => {
      const key = this._mobileEntityTypeKey(entity.entity_id);
      if (!key) return acc;
      if (!acc[key]) acc[key] = [];
      acc[key].push(entity);
      return acc;
    }, {} as Record<string, EntityConfig[]>);

    // A domain can contain custom cards even after its final generated card is hidden.
    // Keep that section available so hiding a generated card never removes custom content.
    this._customCardDomainGroupKeys(areaId).forEach((groupKey) => {
      if (!grouped[groupKey]) grouped[groupKey] = [];
    });

    const order = [
      'light', 'switch', 'cover_shading', 'cover_openings', 'cover_gates', 'cover', 'climate', 'todo', 'scene',
      'event', 'motion', 'safety', 'binary_sensor', 'sensor', 'media_player', 'fan', 'lock', 'camera', 'vacuum',
    ];

    return Object.entries(grouped)
      .sort(([a], [b]) => {
        const ai = order.indexOf(a);
        const bi = order.indexOf(b);
        if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        return this._mobileGroupName(a).localeCompare(this._mobileGroupName(b));
      })
      .map(([key, groupEntities]) => ({
        key,
        name: this._mobileGroupName(key),
        icon: this._mobileGroupIcon(key),
        entities: groupEntities,
      }));
  }

  private _sortAreaEntityGroups(areaId: string, groups: MobileEntityGroup[]): MobileEntityGroup[] {
    const configuredOrder = this.config?.areas_options?.[areaId]?.group_order || [];
    if (!configuredOrder.length) return groups;

    // Saved orders can hold current keys, keys of older versions and the broad
    // settings groups; areaGroupOrderIndex reads all of them.
    return groups
      .map((group, fallbackIndex) => ({
        group,
        fallbackIndex,
        orderIndex: areaGroupOrderIndex(configuredOrder, group.key),
      }))
      .sort((a, b) => {
        const aIndex = a.orderIndex;
        const bIndex = b.orderIndex;
        if (aIndex !== undefined && bIndex !== undefined && aIndex !== bIndex) return aIndex - bIndex;
        if (aIndex !== undefined && bIndex === undefined) return -1;
        if (aIndex === undefined && bIndex !== undefined) return 1;
        return a.fallbackIndex - b.fallbackIndex;
      })
      .map(({ group }) => group);
  }

  private _sortAreaEntities(areaId: string, entities: EntityConfig[]): EntityConfig[] {
    const areaOptions = this.config?.areas_options?.[areaId];
    // Same order as `a.localeCompare(b, locale)`.
    const nameCollator = getCollator(ddLocale(this.hass));
    const ungrouped = areaOptions?.entity_layout === 'ungrouped';
    const ungroupedOrder = new Map((areaOptions?.entity_order || []).map((entityId, index) => [entityId, index]));

    return [...entities].sort((a, b) => {
      if (ungrouped) {
        const aIndex = ungroupedOrder.get(a.entity_id);
        const bIndex = ungroupedOrder.get(b.entity_id);
        if (aIndex !== undefined && bIndex !== undefined) return aIndex - bIndex;
        if (aIndex !== undefined) return -1;
        if (bIndex !== undefined) return 1;
      } else {
        const aMobileGroup = this._mobileEntityTypeKey(a.entity_id);
        const bMobileGroup = this._mobileEntityTypeKey(b.entity_id);
        if (aMobileGroup === bMobileGroup && aMobileGroup) {
          const mobileGroupOrder = resolveAreaGroupEntityOrder(areaOptions?.groups_options, aMobileGroup);
          const aMobileIndex = mobileGroupOrder.indexOf(a.entity_id);
          const bMobileIndex = mobileGroupOrder.indexOf(b.entity_id);
          if (aMobileIndex !== -1 && bMobileIndex !== -1) return aMobileIndex - bMobileIndex;
          if (aMobileIndex !== -1) return -1;
          if (bMobileIndex !== -1) return 1;
        }

        const aGroup = this._areaStrategyGroupKey(a.entity_id);
        const bGroup = this._areaStrategyGroupKey(b.entity_id);
        if (aGroup === bGroup && aGroup) {
          const groupOrder = areaOptions?.groups_options?.[aGroup]?.order || [];
          const aIndex = groupOrder.indexOf(a.entity_id);
          const bIndex = groupOrder.indexOf(b.entity_id);
          if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
          if (aIndex !== -1) return -1;
          if (bIndex !== -1) return 1;
        }
      }

      const nameA = this.hass.states[a.entity_id]?.attributes?.friendly_name || a.entity_id;
      const nameB = this.hass.states[b.entity_id]?.attributes?.friendly_name || b.entity_id;
      return nameCollator.compare(nameA, nameB);
    });
  }

  /** The stored order of a group after its tiles were put in this order. */
  private _entityOrderPatch(areaId: string, groupKey: string, reordered: string[]): Record<string, unknown> {
    const areaOptions = this.config?.areas_options?.[areaId];
    if (areaOptions?.entity_layout === 'ungrouped') {
      // Entities the page does not show (hidden by a setting) keep their place.
      return { entity_order: mergeReorderedSubset(areaOptions.entity_order || [], reordered) };
    }

    const strategyGroups = new Set(reordered.map(entityId => this._areaStrategyGroupKey(entityId) || groupKey));
    const useMobileGroup = strategyGroups.size !== 1;
    const storageGroup = useMobileGroup ? groupKey : Array.from(strategyGroups)[0] || groupKey;
    const groupsOptions = areaOptions?.groups_options || {};
    const groupOptions = groupsOptions[storageGroup] || {};
    // The group can hold tiles of other groups of the page, such as the switches
    // next to the sensors. Those keep the order they have now.
    const eligible = this._sortAreaEntities(areaId, this._getEditableAreaEntities(areaId))
      .filter(entity => useMobileGroup
        ? this._mobileEntityTypeKey(entity.entity_id) === groupKey
        : (this._areaStrategyGroupKey(entity.entity_id) || groupKey) === storageGroup)
      .map(entity => entity.entity_id);
    const order = mergeReorderedSubset(mergeReorderedSubset(groupOptions.order || [], eligible), reordered);
    return { groups_options: { ...groupsOptions, [storageGroup]: { ...groupOptions, order } } };
  }

  private _toggleEntityPatch(areaId: string, entityId: string): Record<string, unknown> {
    const groupsOptions = this.config?.areas_options?.[areaId]?.groups_options || {};
    const nextGroups: Record<string, EntitiesDisplay> = Object.fromEntries(
      Object.entries(groupsOptions).map(([key, options]) => [
        key,
        options.hidden?.includes(entityId) ? { ...options, hidden: options.hidden.filter(id => id !== entityId) } : options,
      ])
    );
    if (!this._isAreaEntityHidden(areaId, entityId)) {
      const storageGroup = this._areaStrategyGroupKey(entityId) || this._mobileEntityTypeKey(entityId) || 'others';
      const storageOptions = nextGroups[storageGroup] || {};
      nextGroups[storageGroup] = { ...storageOptions, hidden: [...(storageOptions.hidden || []), entityId] };
    }
    return { groups_options: nextGroups };
  }

  private _isAreaEntityHidden(areaId: string, entityId: string): boolean {
    const groupsOptions = this.config?.areas_options?.[areaId]?.groups_options || {};
    return Object.values(groupsOptions).some(group => group.hidden?.includes(entityId));
  }

  private _areaStrategyGroupKey(entityId: string): string | undefined {
    const domain = entityId.split('.')[0] || '';
    const deviceClass = String(this.hass.states[entityId]?.attributes?.device_class || '');

    if (domain === 'light') return 'lights';
    if (['climate', 'humidifier', 'water_heater', 'fan'].includes(domain)) return 'climate';
    if (domain === 'cover') return 'covers';
    if (domain === 'binary_sensor' && ['door', 'garage_door', 'window'].includes(deviceClass)) return 'covers';
    if (domain === 'media_player') return 'media_players';
    if (['alarm_control_panel', 'lock', 'camera'].includes(domain)) return 'security';
    if (domain === 'binary_sensor' && ['motion', 'occupancy', 'presence'].includes(deviceClass)) return 'motion';
    if (['script', 'scene', 'automation', 'todo'].includes(domain)) return 'actions';
    if (['switch', 'button', 'input_boolean', 'vacuum', 'lawn_mower', 'valve', 'select', 'number',
      'input_select', 'input_number', 'counter', 'timer', 'sensor'].includes(domain)) return 'others';
    return undefined;
  }

  private _mobileEntityTypeKey(entityId: string): string | undefined {
    return getAreaEntityGroupKey(entityId, this.hass.states[entityId]) || undefined;
  }

  private _mobileGroupName(key: string): string {
    return getDomainName(this.hass, key);
  }

  private _mobileGroupIcon(key: string): string {
    if (key === 'motion') return 'mdi:motion-sensor';
    if (key === 'safety') return 'mdi:shield-alert-outline';
    if (key === 'cover_openings') return 'mdi:door-open';
    if (key === 'cover_shading') return 'mdi:blinds-horizontal';
    if (key === 'cover_gates') return 'mdi:gate';
    return getDomainIcon(key);
  }

  private _areaReplacementCardConfig(entityId: string): LovelaceCardConfig | undefined {
    const assignment = findReplacementAssignment({
      hass: this.hass,
      config: this.config,
      entity: entityId,
      surface: 'area_cards',
    });

    if (!assignment || assignment.enabled === false) return undefined;

    return resolveEntityCardConfig({
      hass: this.hass,
      config: this.config,
      entity: entityId,
      surface: 'area_cards',
    });
  }

  private _renderEntityReplacementCard(entityId: string, cardConfig: LovelaceCardConfig, homeFavorite = false) {
    const classes = {
      'mobile-entity-replacement-card': !homeFavorite,
      'favorite-replacement-card': homeFavorite,
      wide: homeFavorite && isWideTile(this.config?.settings, 'favorites', entityId),
    };
    return html`
      <div class=${classMap(classes)} data-entity=${entityId}>
        <dwains-dashboard-next-card-host
          ?inert=${isCardGuarded(this.hass, this.config?.settings, entityId)}
          .hass=${this.hass}
          .config=${cardConfig}
        ></dwains-dashboard-next-card-host>
        ${renderCardGuard(this, this.hass, this.config?.settings, entityId)}
      </div>
    `;
  }

  private _renderMobileEntityCard(area: AreaConfig, entity: EntityConfig, surface: EntityCardSurface = 'rooms') {
    const rawState = this.hass.states[entity.entity_id];
    if (!rawState) return nothing;
    const card = entityCardReplacement(this.config, surface, entity.entity_id);
    if (card) return this._renderEntityReplacementCard(entity.entity_id, card);

    const state = this._getEffectiveEntityState(rawState);
    const domain = entity.entity_id.split('.')[0] || 'unknown';
    if (domain === 'todo') return this._renderTodoListCard(entity);

    const deviceClass = state.attributes?.device_class;
    const replacementConfig = this._areaReplacementCardConfig(entity.entity_id);
    if (replacementConfig) {
      return this._renderEntityReplacementCard(entity.entity_id, replacementConfig);
    }

    const icon = getEntityRegistry(this.hass)[entity.entity_id]?.icon || state.attributes?.icon || getDeviceClassIcon(domain, deviceClass) || getDomainIcon(domain);
    const fullName = state.attributes?.friendly_name || getEntityRegistry(this.hass)[entity.entity_id]?.name || entity.entity_id;
    // The page already shows the room, so drop the area name from the tile
    // (unless turned off) and use the second line for the device when that adds something.
    const name = registryEntityDisplayName(fullName, area.name, this.config?.settings, getEntityRegistry(this.hass)[entity.entity_id]?.name);
    const deviceLabel = areaEntityDeviceLabel(name, this._entityDeviceName(entity.entity_id), area.name);
    const reportedState = this._mobileEntityStatusText(state, domain);
    const statusText = this._deviceCommands.isPending(entity.entity_id)
      ? `${reportedState} · ${this._t('common.loading')}` : reportedState;
    const active = this._isEntityActiveForUi(state, domain);
    const actionKind = this._mobileEntityActionKind(domain);
    const tapToggles = !isHiddenAsUnavailable(state) && tileTapToggles(this.config?.settings, entity.entity_id);
    const detailsLabel = this._t('action.entity_action', { action: this._t('action.more_info'), name: fullName });
    const classes = [
      'mobile-entity-card',
      `mobile-entity-${domain}`,
      `action-${actionKind}`,
      active ? 'is-active' : 'is-off',
      isHiddenAsUnavailable(state) ? 'is-unavailable' : '',
      tapToggles ? 'tap-toggles' : '',
      tileLightsUp(domain) ? 'lights-up' : '',
      ...this._guardClasses(entity.entity_id),
    ].join(' ');

    return html`
      <article
        class=${classes}
        style=${`--entity-color: ${this._mobileEntityColor(domain, deviceClass)};`}
      >
        <button
          class="tile-surface"
          type="button"
          role=${ifDefined(tapToggles ? 'switch' : undefined)}
          aria-checked=${ifDefined(tapToggles ? String(active) : undefined)}
          aria-label=${tapToggles ? fullName : detailsLabel}
          aria-description=${statusText}
          title=${fullName}
          ${tileTap(this._tileTapOptions(entity.entity_id, tapToggles))}
        ></button>
        <div class="mobile-entity-top">
          <div class="mobile-entity-icon" aria-hidden="true">
            <ha-icon icon=${icon}></ha-icon>
          </div>
          ${tapToggles ? html`
            <button
              class="mobile-entity-action mobile-entity-more"
              type="button"
              title=${detailsLabel}
              aria-label=${detailsLabel}
              @click=${() => this._showMoreInfo(entity.entity_id)}
            ><ha-icon icon="mdi:information-outline"></ha-icon></button>
          ` : this._renderMobileEntityActions(state, domain, active)}
        </div>
        <div class="mobile-entity-content" aria-hidden="true">
          ${deviceLabel ? html`<div class="mobile-entity-meta">${deviceLabel}</div>` : nothing}
          <div class="mobile-entity-name">${name}</div>
          <div class="mobile-entity-status">${this._guardStatus(entity.entity_id, statusText)}</div>
        </div>
        ${this._renderSensorGraph(state)}
      </article>
    `;
  }

  /** Classes of a tile that is protected, or that waits for its second tap. */
  private _guardClasses(entityId: string): string[] {
    const guard = entityGuard(this.config?.settings, entityId, this._childLocked(), this.hass?.states);
    if (guard === 'none') return [];
    return [`guard-${guard}`, ...(confirmGate.isArmed(entityId) ? ['guard-armed'] : [])];
  }

  private _guardStatus(entityId: string, status: string): string {
    return confirmGate.isArmed(entityId) ? this._t('guard.tap_again') : status;
  }

  private _sensorGraphs(): boolean {
    return this.config?.settings?.sensor_graphs === true;
  }

  /** The last 24 hours of a numeric sensor, as a line at the bottom of its tile. */
  private _renderSensorGraph(state: HassEntity) {
    if (!this._sensorGraphs() || !hasSensorGraph(state)) return nothing;
    const paths = sensorSparkline(this.hass, state.entity_id);
    if (!paths) return nothing;
    return html`
      <svg class="tile-graph" viewBox="0 0 ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
        <path class="tile-graph-area" d=${paths.area}></path>
        <path class="tile-graph-line" d=${paths.line} vector-effect="non-scaling-stroke"></path>
      </svg>
    `;
  }

  private _entityDeviceName(entityId: string): string | undefined {
    const deviceId = getEntityRegistry(this.hass)[entityId]?.device_id;
    const device = deviceId ? this.hass.devices?.[deviceId] : undefined;
    return device ? device.name_by_user || device.name || undefined : undefined;
  }

  private _renderTodoListCard(entity: EntityConfig) {
    return html`
      <div class="mobile-todo-list-card" data-entity=${entity.entity_id}>
        <dwains-dashboard-next-card-host
          eager
          .hass=${this.hass}
          .config=${{ type: 'todo-list', entity: entity.entity_id }}
        ></dwains-dashboard-next-card-host>
      </div>
    `;
  }

  /**
   * Tap and hold of a room or favorite tile. With "tap turns on or off" a tap
   * toggles the entity and holding opens the details; otherwise a tap opens
   * the details.
   */
  private _tileTapOptions(entityId: string, tapToggles: boolean) {
    const showMoreInfo = () => this._showMoreInfo(entityId);
    if (!tapToggles) return { tap: showMoreInfo };
    return { tap: () => void this._tapToggleEntity(entityId), hold: showMoreInfo };
  }

  /** Toggle from a tap on the tile. An entity that can not switch opens its details. */
  private async _tapToggleEntity(entityId: string): Promise<void> {
    const rawState = this.hass?.states[entityId];
    if (!rawState) return;
    const state = this._getEffectiveEntityState(rawState);
    const value = String(state?.state || '').toLowerCase();
    if (value === 'unavailable' || value === 'unknown') {
      this._showMoreInfo(entityId);
      return;
    }
    if (!this._mayControl(entityId, 'toggle')) return;
    await this._toggleOnOffEntity(state, entityId.split('.')[0] || '');
  }

  private _mobileEntityHasInlineSelect(domain: string, state: any): boolean {
    return ['select', 'input_select'].includes(domain) && Array.isArray(state?.attributes?.options);
  }

  /**
   * Selects keep the compact card: the status line shows the current option,
   * the card opens More info and a chevron button holds an invisible native
   * select, so the browser's own option list opens from it.
   */
  private _renderMobileEntitySelect(state: any, domain: string) {
    const options = this._mobileEntitySelectOptions(state);
    const selected = String(state?.state || '');
    const unavailable = ['unavailable', 'unknown'].includes(selected.toLowerCase()) || options.length === 0;
    const label = this._t('action.entity_action', {
      action: this._t('common.select_option'),
      name: this._entityDisplayName(state),
    });

    return html`
      <span
        class="mobile-entity-select-action ${unavailable ? 'is-disabled' : ''}"
        title=${label}
        @click=${(event: Event) => event.stopPropagation()}
        @keydown=${(event: KeyboardEvent) => event.stopPropagation()}
      >
        <ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
        <select
          aria-label=${label}
          .value=${live(selected)}
          ?disabled=${unavailable}
          @change=${(event: Event) => this._handleMobileSelectChange(event, state, domain)}
        >
          ${options.map(option => html`
            <option value=${option} ?selected=${option === selected}>${option}</option>
          `)}
        </select>
      </span>
    `;
  }

  private _mobileEntitySelectOptions(state: any): string[] {
    const selected = String(state?.state || '');
    const options = Array.isArray(state?.attributes?.options)
      ? state.attributes.options.map((option: unknown) => String(option))
      : [];

    if (selected && !['unknown', 'unavailable'].includes(selected.toLowerCase()) && !options.includes(selected)) {
      return [selected, ...options];
    }

    return options;
  }

  private _renderMobileEntityActions(state: any, domain: string, active: boolean) {
    const actionKind = this._mobileEntityActionKind(domain);
    const unavailable = ['unavailable', 'unknown'].includes(String(state?.state || '').toLowerCase());
    const name = this._entityDisplayName(state);
    const labelFor = (action: string) => this._t('action.entity_action', { action, name });

    if (this._mobileEntityHasInlineSelect(domain, state)) {
      return this._renderMobileEntitySelect(state, domain);
    }

    if (actionKind === 'toggle') {
      return html`
        <button
          class="mobile-entity-action mobile-entity-toggle"
          type="button"
          role="switch"
          aria-checked=${active ? 'true' : 'false'}
          title=${active ? this._t('action.turn_off') : this._t('action.turn_on')}
          aria-label=${name}
          ?disabled=${unavailable}
          @click=${(event: Event) => this._handleMobileEntityToggle(event, state, domain)}
        ></button>
      `;
    }

    if (actionKind === 'cover') {
      return this._renderMobileCoverActions(state);
    }

    if (actionKind === 'lock') {
      const unlocked = ['unlocked', 'open'].includes(state.state);
      const command = state.state === 'locked' ? 'unlock' : 'lock';
      const label = this._t(`action.${command}`);
      return html`
        <button
          class="mobile-entity-action mobile-lock-action ${unlocked ? 'is-unlocked' : ''}"
          type="button"
          title=${label}
          aria-label=${labelFor(label)}
          ?disabled=${unavailable}
          aria-disabled=${this._deviceCommands.canSend(state, command) ? nothing : 'true'}
          @click=${() => void this._sendDeviceCommand(state.entity_id, command)}
        >
          <ha-icon icon=${unlocked ? 'mdi:lock-open-variant-outline' : 'mdi:lock-outline'}></ha-icon>
        </button>
      `;
    }

    if (actionKind === 'scene') {
      return html`
        <button
          class="mobile-entity-action mobile-scene-action"
          type="button"
          title=${this._t('action.activate')}
          aria-label=${labelFor(this._t('action.activate'))}
          @click=${(event: Event) => this._handleMobileSceneAction(event, state)}
        >
          <ha-icon icon="mdi:play"></ha-icon>
        </button>
      `;
    }

    return html`
      <span class="mobile-entity-action mobile-entity-more" aria-hidden="true">
        <ha-icon icon="mdi:chevron-right"></ha-icon>
      </span>
    `;
  }

  private _renderMobileCoverActions(state: any) {
    const value = String(state?.state || '').toLowerCase();
    const unavailable = ['unavailable', 'unknown'].includes(value);
    const canOpen = coverSupportsCommand(state, 'open_cover');
    const canClose = coverSupportsCommand(state, 'close_cover');
    const canStop = coverSupportsCommand(state, 'stop_cover');
    const name = this._entityDisplayName(state);
    const labelFor = (action: string) => this._t('action.entity_action', { action, name });

    return html`
      <div class="mobile-cover-actions" @click=${(event: Event) => event.stopPropagation()}>
        ${canOpen ? html`
          <button
            class="mobile-entity-action mobile-cover-action ${value === 'opening' ? 'active' : ''}"
            type="button"
            title=${this._t('action.open')}
            aria-label=${labelFor(this._t('action.open'))}
            ?disabled=${unavailable}
            aria-disabled=${this._deviceCommands.canSend(state, 'open_cover') ? nothing : 'true'}
            @click=${() => void this._sendDeviceCommand(state.entity_id, 'open_cover')}
          >
            <ha-icon icon="mdi:arrow-up"></ha-icon>
          </button>
        ` : nothing}
        ${canStop ? html`
          <button
            class="mobile-entity-action mobile-cover-action ${value === 'opening' || value === 'closing' ? 'active' : ''}"
            type="button"
            title=${this._t('action.stop')}
            aria-label=${labelFor(this._t('action.stop'))}
            ?disabled=${unavailable}
            aria-disabled=${this._deviceCommands.canSend(state, 'stop_cover') ? nothing : 'true'}
            @click=${() => void this._sendDeviceCommand(state.entity_id, 'stop_cover')}
          >
            <ha-icon icon="mdi:stop"></ha-icon>
          </button>
        ` : nothing}
        ${canClose ? html`
          <button
            class="mobile-entity-action mobile-cover-action ${value === 'closing' ? 'active' : ''}"
            type="button"
            title=${this._t('action.close')}
            aria-label=${labelFor(this._t('action.close'))}
            ?disabled=${unavailable}
            aria-disabled=${this._deviceCommands.canSend(state, 'close_cover') ? nothing : 'true'}
            @click=${() => void this._sendDeviceCommand(state.entity_id, 'close_cover')}
          >
            <ha-icon icon="mdi:arrow-down"></ha-icon>
          </button>
        ` : nothing}
      </div>
    `;
  }

  private async _handleMobileEntityToggle(event: Event, state: any, domain: string): Promise<void> {
    event.stopPropagation();
    if (!this._mayControl(state?.entity_id, 'toggle')) return;
    await this._toggleOnOffEntity(state, domain);
  }

  private async _toggleOnOffEntity(state: any, domain: string): Promise<void> {
    const entityId = state?.entity_id;
    if (!entityId) return;

    try {
      if (['light', 'switch', 'fan', 'input_boolean'].includes(domain)) {
        const turnOn = !this._isEntityActiveForUi(state, domain);
        this._setOptimisticEntityState(entityId, turnOn ? 'on' : 'off');
        await this.hass.callService(domain, turnOn ? 'turn_on' : 'turn_off', { entity_id: entityId });
        return;
      }
    } catch (err) {
      this._clearOptimisticEntityStates([entityId]);
      console.warn(`Failed to toggle mobile entity ${entityId}:`, err);
      this._showToast(this._t('entity.update_failed'));
      return;
    }

    this._showMoreInfo(entityId);
  }

  private async _handleMobileSelectChange(event: Event, state: any, domain: string): Promise<void> {
    event.stopPropagation();
    const target = event.currentTarget as HTMLSelectElement | null;
    const entityId = state?.entity_id;
    const option = target?.value;
    if (!entityId || option === undefined) return;
    if (!this._mayControl(entityId, option)) {
      // Back to what it was until it is confirmed.
      if (target) target.value = String(state.state);
      return;
    }

    this._setOptimisticEntityState(entityId, option);

    try {
      await this.hass.callService(domain === 'input_select' ? 'input_select' : 'select', 'select_option', {
        entity_id: entityId,
        option,
      });
    } catch (err) {
      this._clearOptimisticEntityStates([entityId]);
      console.warn(`Failed to select option for ${entityId}:`, err);
      this._showToast(this._t('entity.selector_failed'));
    }
  }

  private async _sendDeviceCommand(entityId: string, command: DeviceCommand): Promise<void> {
    // Stopping a cover is always allowed right away.
    if (command !== 'stop_cover' && !this._mayControl(entityId, command)) return;
    try {
      if (await this._deviceCommands.send(this.hass, command, [entityId])) {
        this._showToast(this._t('action.command_sent'));
      }
    } catch (err) {
      console.warn(`Failed to run ${command} for ${entityId}:`, err);
      this._showToast(this._t(entityId.startsWith('lock.') ? 'entity.lock_failed' : 'entity.cover_failed'));
    }
  }

  private async _handleMobileSceneAction(event: Event, state: any): Promise<void> {
    event.stopPropagation();
    const entityId = state?.entity_id;
    if (!entityId || !this._mayControl(entityId, 'activate')) return;

    try {
      await this.hass.callService('scene', 'turn_on', { entity_id: entityId });
      this._showToast(this._t('action.scene_activated'));
    } catch (err) {
      console.warn(`Failed to activate scene ${entityId}:`, err);
      this._showMoreInfo(entityId);
    }
  }

  private _mobileControllableEntities(entities: EntityConfig[]): EntityConfig[] {
    return entities.filter(entity => {
      const domain = entity.entity_id.split('.')[0] || '';
      return isEntityActionAvailable(this.hass.states[entity.entity_id]) && this._mobileEntitySupportsToggle(domain);
    });
  }

  private _masterActionLabel(domain: MasterActionConfirmationDomain, turnOn: boolean): string {
    if (domain === 'cover') {
      return this._t(turnOn ? 'action.open_all' : 'action.close_all');
    }
    if (domain === 'lock') {
      return this._t(turnOn ? 'action.unlock_all' : 'action.lock_all');
    }
    return this._t(turnOn ? 'action.turn_on_all' : 'action.turn_off_all');
  }

  private _masterActionIsDestructive(domain: MasterActionConfirmationDomain, turnOn: boolean): boolean {
    return domain === 'lock' ? turnOn : !turnOn;
  }

  private _areaDisplayName(areaId: string): string {
    return this.config?.areas?.find(area => area.area_id === areaId)?.name || areaId;
  }

  private async _confirmMasterActionIfNeeded(
    domain: string,
    turnOn: boolean,
    entityIds: readonly string[],
    areaId: string
  ): Promise<boolean> {
    const normalizedDomain = normalizeMasterActionConfirmationDomain(domain);
    if (!normalizedDomain) return true;
    const action = normalizedDomain === 'lock' && turnOn ? 'unlock' : 'turn_on';
    const settings = this.config?.settings;
    const asks = masterActionConfirmationEnabled(settings, normalizedDomain) || groupNeedsConfirmation(settings, entityIds, this.hass?.states);
    if (!roomActionNeedsConfirmation(action, asks)) return true;

    const actionLabel = this._masterActionLabel(normalizedDomain, turnOn);
    return this._showConfirmation(
      actionLabel,
      this._t('action.confirm_master_action', {
        count: entityIds.length,
        area: this._areaDisplayName(areaId),
      }),
      {
        confirmLabel: actionLabel,
        destructive: this._masterActionIsDestructive(normalizedDomain, turnOn),
      }
    );
  }

  private async _requestMobileGroupState(
    entities: EntityConfig[],
    turnOn: boolean,
    domain: string
  ): Promise<void> {
    if (!entities.length) return;
    const allowed = new Set(this._controllableIds(entities.map(entity => entity.entity_id)));
    entities = entities.filter(entity => allowed.has(entity.entity_id));
    if (!entities.length) return;
    const confirmed = await this._confirmMasterActionIfNeeded(
      domain,
      turnOn,
      entities.map(entity => entity.entity_id),
      this._selectedArea || ''
    );
    if (!confirmed) return;
    if (domain === 'cover' || domain === 'lock') {
      const command = roomDeviceCommand(domain, turnOn);
      try {
        if (await this._deviceCommands.send(this.hass, command, entities.map(entity => entity.entity_id))) {
          this._showToast(this._t('action.command_sent'));
        }
      } catch (err) {
        console.warn(`Failed to run room command ${command}:`, err);
        this._showToast(this._t('entity.group_failed'));
      }
      return;
    }
    await this._setMobileGroupState(entities, turnOn, domain);
  }

  private async _setMobileGroupState(
    entities: EntityConfig[],
    turnOn: boolean,
    requestedDomain: string
  ): Promise<void> {
    const grouped = this._mobileControllableEntities(entities).reduce((acc, entity) => {
      const domain = entity.entity_id.split('.')[0] || '';
      if (!acc[domain]) acc[domain] = [];
      acc[domain].push(entity.entity_id);
      return acc;
    }, {} as Record<string, string[]>);

    const affectedEntityIds: string[] = [];

    try {
      await Promise.all(Object.entries(grouped).map(([domain, entityIds]) => {
        if (!entityIds.length) return Promise.resolve();

        if (['light', 'switch', 'fan', 'input_boolean'].includes(domain)) {
          affectedEntityIds.push(...entityIds);
          this._setOptimisticEntityStates(entityIds, turnOn ? 'on' : 'off');
          return this.hass.callService(domain, turnOn ? 'turn_on' : 'turn_off', {
            entity_id: entityIds,
          });
        }

        return Promise.resolve();
      }));

      const count = Object.values(grouped).reduce((total, entityIds) => total + entityIds.length, 0);
      const normalizedDomain = normalizeMasterActionConfirmationDomain(requestedDomain);
      if (count && normalizedDomain) {
        this._showToast(this._masterActionToast(normalizedDomain, turnOn));
      }
    } catch (err) {
      this._clearOptimisticEntityStates(affectedEntityIds);
      console.warn('Failed to run mobile group action:', err);
      this._showToast(this._t('entity.group_failed'));
    }
  }

  private _mobileEntitySupportsToggle(domain: string): boolean {
    return ['light', 'switch', 'fan', 'input_boolean', 'cover', 'lock'].includes(domain);
  }

  private _masterActionToast(domain: MasterActionConfirmationDomain, turnOn: boolean): string {
    if (domain === 'light') return this._t(turnOn ? 'action.all_lights_on' : 'action.all_lights_off');
    if (domain === 'switch') return this._t(turnOn ? 'action.all_switches_on' : 'action.all_switches_off');
    if (domain === 'fan') return this._t(turnOn ? 'action.all_fans_on' : 'action.all_fans_off');
    return this._masterActionLabel(domain, turnOn);
  }

  private _mobileEntityActionKind(domain: string): 'toggle' | 'cover' | 'lock' | 'scene' | 'more' {
    if (['light', 'switch', 'fan', 'input_boolean'].includes(domain)) return 'toggle';
    if (domain === 'cover') return 'cover';
    if (domain === 'lock') return 'lock';
    if (domain === 'scene') return 'scene';
    return 'more';
  }

  private _mobileEntityStatusText(state: any, domain: string): string {
    if (!state) return '';
    const formatted = this._formatFavoriteState(state);

    if (domain === 'scene') {
      return this._sceneLastActivatedText(state);
    }

    if (domain === 'event') {
      return this._eventLastTriggeredText(state);
    }

    if (domain === 'light' && state.state === 'on' && typeof state.attributes?.brightness === 'number') {
      return this._t('entity.brightness', { value: Math.round((state.attributes.brightness / 255) * 100) });
    }

    if (domain === 'cover' && typeof state.attributes?.current_position === 'number') {
      return `${formatted} · ${formatValueWithUnit(state.attributes.current_position, '%')}`;
    }

    if (domain === 'climate') {
      const current = state.attributes?.current_temperature;
      const target = state.attributes?.temperature;
      const unit = this.hass?.config?.unit_system?.temperature || '°C';
      if (current !== undefined && target !== undefined) return `${formatValueWithUnit(current, unit)} · ${this._t('entity.climate_set', { value: formatValueWithUnit(target, unit) })}`;
      if (current !== undefined) return formatValueWithUnit(current, unit);
    }

    if (domain === 'media_player' && state.attributes?.media_title) {
      return `${formatted} · ${state.attributes.media_title}`;
    }

    return formatted;
  }

  private _sceneLastActivatedText(state: any): string {
    const value = String(state?.state || '').toLowerCase();
    if (value === 'unavailable') return this._t('common.unavailable');
    // A scene's state is the time it was last activated. "unknown" means it was
    // never activated; last_changed would only be the time Home Assistant loaded it.
    const timestamp = value && value !== 'unknown' ? Date.parse(state.state) : Number.NaN;

    if (!Number.isFinite(timestamp)) {
      return this._t('entity.not_activated');
    }

    return this._formatRelativeTime(timestamp);
  }

  private _eventLastTriggeredText(state: any): string {
    const value = String(state?.state || '').toLowerCase();
    if (value === 'unavailable') return this._t('common.unavailable');
    // "unknown" means no event happened yet since the entity was created.
    if (!value || value === 'unknown') return this._t('entity.no_events');

    const timestamp = Date.parse(state?.last_changed || state?.last_updated || '');
    if (!Number.isFinite(timestamp)) {
      return this._t('entity.no_events');
    }

    return `${this._formatFavoriteState(state)} · ${this._formatRelativeTime(timestamp)}`;
  }

  private _formatRelativeTime(timestamp: number): string {
    const diffSeconds = Math.round((timestamp - Date.now()) / 1000);
    const absSeconds = Math.abs(diffSeconds);
    const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
      ['year', 365 * 24 * 60 * 60],
      ['month', 30 * 24 * 60 * 60],
      ['week', 7 * 24 * 60 * 60],
      ['day', 24 * 60 * 60],
      ['hour', 60 * 60],
      ['minute', 60],
      ['second', 1],
    ];
    const [unit, unitSeconds] = units.find(([, seconds]) => absSeconds >= seconds) || ['second', 1];
    const value = Math.round(diffSeconds / unitSeconds);

    try {
      const language = (this.hass as any)?.locale?.language || navigator.language || undefined;
      return getRelativeTimeFormat(language, { numeric: 'auto' }).format(value, unit);
    } catch {
      if (absSeconds < 60) return 'just now';
      const count = Math.abs(value);
      return `${count} ${unit}${count === 1 ? '' : 's'} ${value < 0 ? 'ago' : 'from now'}`;
    }
  }

  private _isEntityActiveForUi(state: any, domain: string): boolean {
    if (!state || ['unavailable', 'unknown'].includes(String(state.state))) return false;
    const value = String(state.state).toLowerCase();
    if (domain === 'cover') return ['open', 'opening'].includes(value);
    if (domain === 'lock') return value === 'unlocked';
    if (domain === 'climate') {
      const action = state.attributes?.hvac_action;
      return action && action !== 'idle' && action !== 'off';
    }
    if (domain === 'media_player') return ['playing', 'buffering'].includes(value);
    if (domain === 'vacuum') return ['cleaning', 'returning'].includes(value);
    if (domain === 'alarm_control_panel') return value.startsWith('armed') || ['arming', 'pending', 'triggered'].includes(value);
    if (domain === 'camera') return false;
    return !['off', 'closed', 'locked', 'not_home', 'idle'].includes(value);
  }

  private _mobileEntityColor(domain: string, deviceClass?: string): string {
    return getDomainColor(domain, deviceClass);
  }

  // Helper Methods

  private _getWeatherEntity() {
    if (this.config?.settings?.weather_entity_id) {
      const chosen = this.hass.states[this.config.settings.weather_entity_id];
      if (chosen && !getEntityRegistry(this.hass)[chosen.entity_id]?.hidden_by && !isHiddenForViewer(this.hass, this.config, chosen.entity_id)) {
        return chosen;
      }
    }

    // Fallback to first visible weather entity
    return getDomainStates(this.hass.states, 'weather').find(state =>
      state.entity_id.startsWith('weather.') &&
      !getEntityRegistry(this.hass)[state.entity_id]?.hidden_by &&
      !isHiddenForViewer(this.hass, this.config, state.entity_id)
    );
  }

  private _getAlarmEntity() {
    const configuredAlarmId = this.config?.settings?.alarm_entity_id;
    // Hidden with the switch in the settings, without forgetting the entity.
    if (!configuredAlarmId || this.config?.settings?.show_alarm === false) {
      return undefined;
    }

    const chosen = this.hass.states[configuredAlarmId];
    if (chosen && !getEntityRegistry(this.hass)[chosen.entity_id]?.hidden_by && !isHiddenForViewer(this.hass, this.config, configuredAlarmId)) {
      return chosen;
    }

    return undefined;
  }

  /** The configured alarm reports `triggered`: openings and motion become urgent. */
  private _isAlarmTriggered(): boolean {
    return this._getAlarmEntity()?.state === 'triggered';
  }

  private _getStatusDomains(): DomainCount[] {
    return this._statusDomains(this.hass, this.config, this._isAlarmTriggered(), getEnergyPowerConfig(this.hass));
  }

  // Computed once per hass object, config, alarm state and energy settings.
  private _statusDomains = memoizeOne((
    hass: HomeAssistant,
    config: DwainsDashboardConfig,
    alarmTriggered: boolean,
    energy: EnergyPowerConfig | null | undefined
  ): DomainCount[] => {
    const result = getStatusDomains(hass, config);

    // Add wattage badge if available (same as getTotalWattage()).
    const powerUsage = this._housePowerUsage(hass, config, energy);
    const totalWattage = powerUsage.sensorCount ? powerUsage.formattedTotal : undefined;
    if (totalWattage) {
      result.unshift({
        domain: 'wattage',
        count: 0,
        name: ddLocalize(hass, 'status.power_usage'),
        value: totalWattage,
        icon: 'mdi:flash'
      });
    }

    // Urgent chips (alarm, safety sensors, openings while the alarm is
    // triggered) come first.
    return applyStatusUrgency(result, alarmTriggered);
  });

  // The energy settings are part of the key: they load after the first render.
  private _housePowerUsage = memoizeOne(
    (hass: HomeAssistant, config: DwainsDashboardConfig, energy: EnergyPowerConfig | null | undefined) =>
      buildHousePowerUsage(hass, config, energy)
  );

  private _getHiddenStatusCount(): string {
    // TODO: Calculate hidden status cards count
    return '';
  }

  private _areaDeviceIds = memoizeOne((devices: DwainsDashboardConfig['devices']) => {
    const byArea = new Map<string, string[]>();
    devices?.forEach(device => {
      if (!device.area_id) return;
      const ids = byArea.get(device.area_id) || [];
      ids.push(device.device_id);
      byArea.set(device.area_id, ids);
    });
    return byArea;
  });

  private _getAreaDeviceCount(areaId: string, entities: EntityConfig[] = []): number {
    const deviceIds = new Set<string>(this._areaDeviceIds(this.config?.devices).get(areaId));

    entities.forEach(entity => {
      if (entity.device_id) {
        deviceIds.add(entity.device_id);
      }
    });

    return deviceIds.size;
  }

  private _getAreaEntities(areaId: string): EntityConfig[] {
    return this._areaResolver.areaEntities(areaId, this.hass, this.config);
  }

  private _getFilteredAreaEntities(areaId: string): EntityConfig[] {
    return this._areaResolver.filteredAreaEntities(areaId, this.hass, this.config);
  }

  private _getEditableAreaEntities(areaId: string): EntityConfig[] {
    let entities = this._getAreaEntities(areaId).filter(entity => {
      const registry = getEntityRegistry(this.hass)[entity.entity_id];
      return Boolean(this.hass.states[entity.entity_id]) &&
        !(registry?.hidden_by ||
          (registry as any)?.disabled_by ||
          registry?.entity_category === 'diagnostic' ||
          registry?.entity_category === 'config');
    });

    // Area-hidden entities remain in edit mode so they can be enabled again in place.
    if (this.config?.settings?.hide_unavailable_entities !== false) {
      entities = entities.filter(entity => {
        const state = this.hass.states[entity.entity_id];
        return state && !isHiddenAsUnavailable(state);
      });
    }

    return filterHiddenDeviceEntities(this.hass, this.config, entities);
  }

  private _getUnavailableAreaEntities(areaId: string): { unavailable: string[], unknown: string[] } {
    let entities = this._getAreaEntities(areaId);

    entities = entities.filter(entity => {
      if (isHiddenForViewer(this.hass, this.config, entity.entity_id)) return false;
      const registry = getEntityRegistry(this.hass)[entity.entity_id];
      return !(registry?.hidden_by || registry?.entity_category === 'diagnostic' || registry?.entity_category === 'config');
    });

    const areaOptions = this.config?.areas_options?.[areaId];
    if (areaOptions?.groups_options) {
      const hiddenEntityIds = new Set<string>();
      for (const groupOptions of Object.values(areaOptions.groups_options)) {
        groupOptions.hidden?.forEach(entityId => hiddenEntityIds.add(entityId));
      }
      entities = entities.filter(entity => !hiddenEntityIds.has(entity.entity_id));
    }

    entities = filterHiddenDeviceEntities(this.hass, this.config, entities);
    // Power and energy sensors the room page hides by setting are not "hidden unavailable" ones.
    entities = areaPageEntities(entities, this.hass, this.config, areaId);

    return splitHiddenUnavailableEntities(entities.map(entity => entity.entity_id), this.hass.states);
  }

  private _renderUnavailableEntitiesIcon(areaId: string) {
    // Only show icon if hiding unavailable entities is enabled
    if (this.config?.settings?.hide_unavailable_entities === false) {
      return nothing;
    }

    const unavailableEntities = this._getUnavailableAreaEntities(areaId);
    const totalUnavailable = unavailableEntities.unavailable.length + unavailableEntities.unknown.length;

    if (totalUnavailable === 0) {
      return nothing;
    }

    const label = this._t('settings.hidden_unavailable_count', { count: totalUnavailable });
    return html`
      <button
        class="dd-page-header-button is-warning"
        type="button"
        title=${label}
        aria-label=${label}
        @click=${() => this._showUnavailableEntitiesModal(areaId)}
      >
        <ha-icon icon="mdi:eye-off-outline"></ha-icon>
        <span class="dd-page-header-badge" aria-hidden="true">${totalUnavailable}</span>
      </button>
    `;
  }

  private _getCachedAreaData(area: AreaConfig): AreaData {
    // getAreaData() reuses its result while the area's entities and their states are unchanged.
    const entities = this._getFilteredAreaEntities(area.area_id);
    const data = getAreaData(area, this.hass, entities, this.config);
    const lights = data.domains.light;
    if (!lights?.total || !Object.keys(this._optimisticEntityStates).length) return data;

    const on = this._countActiveEntities(entities.filter(entity => entity.entity_id.startsWith('light.')), 'light');
    if (on === lights.on) return data;
    return { ...data, domains: { ...data.domains, light: { ...lights, on } } };
  }

  private _getPictureContrastClass(picture?: string | null): string {
    if (!picture) return '';
    return this._pictureContrastCache.get(picture) === 'dark' ? 'text-dark' : 'text-light';
  }

  private _roomPhoto(picture?: string | null, eager = false) {
    if (!picture) return nothing;
    return html`<img class="dd-room-img" loading=${eager ? 'eager' : 'lazy'} decoding="async" alt=""
      src=${picture} @load=${(e: Event) => this._analyzePictureContrast(picture,e.target as HTMLImageElement)}>`;
  }

  private _analyzePictureContrast(picture: string, image: HTMLImageElement) {
    if (this._pictureContrastCache.has(picture)) return;
    try {
      this._pictureContrastCache.set(picture, this._calculatePictureTextTone(image));
    } catch {
      this._pictureContrastCache.set(picture, 'light');
    }
    if (this._pictureContrastCache.get(picture) === 'dark') this.requestUpdate();
  }

  private _calculatePictureTextTone(image: HTMLImageElement): PictureTextTone {
    const sampleSize = 28;
    const canvas = document.createElement('canvas');
    canvas.width = sampleSize;
    canvas.height = sampleSize;

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return 'light';

    context.drawImage(image, 0, 0, sampleSize, sampleSize);
    const pixels = context.getImageData(0, 0, sampleSize, sampleSize).data;
    const regions = [
      { x0: 0.1, x1: 0.7, y0: 0.2, y1: 0.75 },
      { x0: 0.08, x1: 0.72, y0: 0.56, y1: 0.96 },
      { x0: 0.18, x1: 0.82, y0: 0.18, y1: 0.82 },
    ];
    const luminances = regions.map(region => {
      const startX = Math.floor(region.x0 * sampleSize);
      const endX = Math.ceil(region.x1 * sampleSize);
      const startY = Math.floor(region.y0 * sampleSize);
      const endY = Math.ceil(region.y1 * sampleSize);
      let total = 0;
      let count = 0;

      for (let y = startY; y < endY; y++) {
        for (let x = startX; x < endX; x++) {
          const index = (y * sampleSize + x) * 4;
          const alpha = (pixels[index + 3] ?? 255) / 255;
          const r = (pixels[index] ?? 255) * alpha + 255 * (1 - alpha);
          const g = (pixels[index + 1] ?? 255) * alpha + 255 * (1 - alpha);
          const b = (pixels[index + 2] ?? 255) * alpha + 255 * (1 - alpha);
          total += (0.2126 * r) + (0.7152 * g) + (0.0722 * b);
          count++;
        }
      }

      return count ? total / count : 0;
    });

    const darkestTextArea = Math.min(...luminances);
    return darkestTextArea > 170 ? 'dark' : 'light';
  }

  // Note: getDomainTitle is now handled by the header-status-domains utility

  private _countActiveEntities(entities: EntityConfig[], domain: string): number {
    return entities.filter(entity => {
      const state = this._getEffectiveEntityState(this.hass.states[entity.entity_id]);
      return this._isEntityActiveForUi(state, domain);
    }).length;
  }

  private _areAllEntitiesOff(entities: EntityConfig[], domain: string): boolean {
    return this._countActiveEntities(entities, domain) === 0;
  }

  // Event Handlers
  // True when the settings page can be left right away. With unsaved settings
  // the user is asked first and retry() runs once they choose to discard them.
  private _canLeaveSettings(retry: () => void): boolean {
    if (this._selectedView !== 'settings') return true;
    if (this._settingsSavePending) return false;
    if (!this._settingsDirty) return true;
    void this._showConfirmation(
      this._t('settings.discard_confirm'),
      this._t('settings.discard_message'),
      { confirmLabel: this._t('settings.discard'), destructive: true }
    ).then((confirmed) => {
      if (!confirmed) return;
      this._clearSettingsEditState();
      retry();
    });
    return false;
  }

  private _handleNavigationRequest = (event: Event): void => {
    if (event.defaultPrevented) return;
    const navigate = (event as CustomEvent<{ navigate: () => void }>).detail?.navigate;
    if (navigate && !this._canLeaveSettings(navigate)) event.preventDefault();
  };

  private _clearSettingsEditState(): void {
    const draftKey = this._settingsDraftKey();
    if (settingsDrafts.get(draftKey) === this._pendingSettingsDraft) settingsDrafts.delete(draftKey);
    this._pendingSettingsDraft = undefined;
    this._settingsBaseline = undefined;
    this._settingsDirty = false;
    this._settingsSaveError = '';
    this._settingsSavePending = false;
    this._settingsEditorInitialized = false;
  }

  private _settingsDraftKey(): string {
    return JSON.stringify([this.hass?.user?.id, this._getDashboardUrlPath()]);
  }

  private _selectView(view: DwainsSelectedView) {
    if (view === 'settings') {
      this._openDashboardSettings();
      return;
    }
    if (!this._canLeaveSettings(() => this._selectView(view))) return;
    this._resetAreaHeaderScrollState(view === 'area');
    this._selectedView = view;
    if (view === 'home') {
      this._selectedArea = null;
      void this._endEdit(true);
      this._updateUrlArea(null);
      this._clearSettingsEditState();
    }
    this._syncBottomNavAreaContext();
    this._closeMobileNav(true);
  }

  private _selectArea(areaId: string) {
    if (!this._canLeaveSettings(() => this._selectArea(areaId))) return;
    this._resetAreaHeaderScrollState(true);
    this._selectedArea = areaId;
    this._selectedView = 'area';
    void this._endEdit(true);
    this._clearSettingsEditState();
    this._closeMobileNav(true);
    this._updateUrlArea(areaId);
    this._syncBottomNavAreaContext();
  }

  private _toggleHeader() {
    this._headerExpanded = !this._headerExpanded;
  }

  private _openMobileNav(opener?: HTMLElement): void {
    if (this._mobileNavOpen) return;
    this._mobileNavOpener = opener;
    this._mobileNavOpen = true;
    void this.updateComplete.then(() => {
      if (!this._mobileNavOpen) return;
      const nav = this.renderRoot.querySelector<HTMLElement>('#dd-areas-sidebar');
      (nav?.querySelector<HTMLElement>('[aria-current="page"]') ?? nav?.querySelector<HTMLElement>('button') ?? nav)?.focus();
    });
  }

  private _handleAreaNavToggle = (event: Event) => {
    if (!this._isMobile) return;
    if (this._mobileNavOpen) this._closeMobileNav();
    else this._openMobileNav((event as CustomEvent<{ opener?: HTMLElement }>).detail?.opener);
  };

  private _handleMobileNavKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this._mobileNavOpen) return;
    event.preventDefault();
    event.stopPropagation();
    this._closeMobileNav();
  };

  private _handleOpenSettingsEvent = (event: Event) => {
    event.preventDefault();
    this._openDashboardSettings();
  };

  private _handleOpenHomeEvent = () => {
    this._selectView('home');
    if (this._selectedView === 'home') {
      this._homeDialog?.close();
      this.renderRoot.querySelector('.content-area')?.scrollTo(0,0);
      this.renderRoot.querySelector('.home-view')?.scrollIntoView({block:'start'});
    }
  };

  /**
   * Wall tablet mode returns to Home after inactivity. Unsaved dashboard
   * settings are never discarded for that: the reset is cancelled instead.
   */
  private _handleWallTabletReset = (event: Event) => {
    if (this._selectedView === 'settings' && (this._settingsDirty || this._settingsSavePending)) {
      event.preventDefault();
      return;
    }
    closeConfirmDialog(this);
    this._homeDialog?.close();
    this._notificationsOpen = false;
    this._headerExpanded = false;
    if (this._selectedView !== 'home' || this._editMode) this._selectView('home');
    else this._closeMobileNav();
    void this.updateComplete.then(() => {
      this.renderRoot?.querySelector('.content-area')?.scrollTo({ top: 0 });
    });
  };

  private _openMobileAreaSwitcher = (event?: Event) => {
    if (!this._isMobile) return;
    if (!this._canLeaveSettings(() => this._openMobileAreaSwitcher())) return;
    this._selectedView = 'home';
    this._selectedArea = null;
    this._resetAreaHeaderScrollState(false);
    void this._endEdit(true);
    this._updateUrlArea(null);
    this._clearSettingsEditState();
    this._openMobileNav(event?.currentTarget as HTMLElement | undefined);
  };

  private _openMobileDeviceSwitcher = () => {
    if (!this._isMobile) return;
    this._navigateToDeviceDomain(null);
  };

  private _openDeviceDomain(domain: string): void {
    this._navigateToDeviceDomain(domain);
    const isBinarySensorDeviceClass = domain.startsWith('binary_sensor.');
    const deviceClass = isBinarySensorDeviceClass ? domain.slice('binary_sensor.'.length) : undefined;
    const detail = {
      domain,
      icon: domain === 'person'
        ? 'mdi:account-group'
        : deviceClass
          ? getDeviceClassIcon('binary_sensor', deviceClass)
          : getDomainIcon(domain),
      label: deviceClass ? getDeviceClassName(this.hass, deviceClass) : getDomainName(this.hass, domain),
    };
    const dispatchDomainSelection = () => {
      const url = new URL(window.location.href);
      if (url.searchParams.get('dd_device') !== domain) return;
      window.dispatchEvent(new CustomEvent('dwains-dashboard-next-select-device-domain', { detail }));
      window.dispatchEvent(new CustomEvent('dwains-dashboard-next-device-context-changed', { detail }));
    };

    dispatchDomainSelection();
    [120, 360].forEach((delay) => window.setTimeout(dispatchDomainSelection, delay));
  }

  private _navigateToDeviceDomain(domain: string | null): void {
    const segment = window.location.pathname.split('/')[1] || 'lovelace';
    const url = new URL(window.location.href);
    url.pathname = `/${segment}/devices`;
    url.search = '';
    if (domain) url.searchParams.set('dd_device', domain);
    window.history.pushState(null, '', `${url.pathname}${url.search}`);
    const ev = new Event('location-changed', { bubbles: true, composed: true });
    (ev as any).detail = { replace: false };
    window.dispatchEvent(ev);
  }

  private _renderFavoritesSection() {
    const availableFavorites = this._getEffectiveFavoriteEntities();
    if (availableFavorites.length === 0) {
      return nothing;
    }

    return html`
      <div class="favorites-section">
        <div class="favorites-header">
          <ha-icon icon="mdi:star"></ha-icon>
          <h3>${this._t('favorites.title')}</h3>
        </div>
        <div class="favorites-grid">
          ${repeat(
            availableFavorites,
            (entityId) => entityId,
            (entityId) => this._renderFavoriteTile(entityId)
          )}
        </div>
      </div>
    `;
  }

  private _renderFavoriteTile(entityId: string) {
    const state = this.hass?.states[entityId];
    if (!state) return nothing;

    return html`
      <div class="favorite-tile-cell">
        <dwains-dashboard-next-tile-host
          class="favorite-tile-wrapper"
          ?inert=${isCardGuarded(this.hass, this.config?.settings, entityId)}
          .hass=${this.hass}
          entity="${entityId}"
        ></dwains-dashboard-next-tile-host>
        ${renderCardGuard(this, this.hass, this.config?.settings, entityId)}
      </div>
    `;
  }

  private async _renderFavoriteTileCards(): Promise<void> {
    if (!this.shadowRoot || !this.hass) return;
    if (!this._headerExpanded) return;
    const version = ++this._favoritesRenderVersion;

    const wrappers = this.shadowRoot?.querySelectorAll('dwains-dashboard-next-tile-host.favorite-tile-wrapper');
    if (!wrappers) return;

    wrappers.forEach((wrapper: Element) => {
      // Safety check: ensure wrapper exists and is connected
      if (!wrapper || !wrapper.isConnected) {
        return;
      }

      const entityId = (wrapper as HTMLElement).getAttribute('entity') as string | null;

      if (!entityId) return;

      // Bail if a newer render started or header collapsed
      if (version !== this._favoritesRenderVersion || !this._headerExpanded) {
        return;
      }

      // Hand off to dwains-dashboard-next-tile-host which safely manages lifecycle
      (wrapper as any).hass = this.hass;
    });
  }

  /** Loads the Home summaries now and every five minutes while the card is connected. */
  private _ensureHomeSummariesRefresh(): void {
    if (this._homeSummariesLoaded || !this.hass || !this.isConnected) return;

    this._homeSummariesLoaded = true;
    void this._loadHomeAssistantSummaries();
    this._homeSummariesRefreshInterval = window.setInterval(
      () => void this._loadHomeAssistantSummaries(),
      5 * 60 * 1000
    );
  }

  private _stopHomeSummariesRefresh(): void {
    if (this._homeSummariesRefreshInterval) {
      clearInterval(this._homeSummariesRefreshInterval);
      this._homeSummariesRefreshInterval = undefined;
    }
    this._homeSummariesLoaded = false;
  }

  private async _loadHomeAssistantSummaries(): Promise<void> {
    // These endpoints are admin only; skip the failing calls for other users.
    if (!this.hass?.user?.is_admin) return;

    const [repairsIssueCount, discoveredDeviceCount] = await Promise.all([
      this._fetchRepairsIssueCount(),
      this._fetchDiscoveredDeviceCount(),
    ]);

    if (this._repairsIssueCount !== repairsIssueCount) {
      this._repairsIssueCount = repairsIssueCount;
    }
    if (this._discoveredDeviceCount !== discoveredDeviceCount) {
      this._discoveredDeviceCount = discoveredDeviceCount;
    }
  }

  private async _fetchRepairsIssueCount(): Promise<number> {
    try {
      const response = await this.hass.callWS<any>({ type: 'repairs/list_issues' });
      const issues = this._extractCollection(response?.issues ?? response);
      return issues.filter(item => !this._isSummaryItemDismissed(item)).length;
    } catch (err) {
      return 0;
    }
  }

  private async _fetchDiscoveredDeviceCount(): Promise<number> {
    const messageTypes = [
      'config_entries/flow/progress',
      'config_entries/discovery_info',
      'config_entries/discovery_info/list',
      'config_entries/get_discovery_info',
    ];

    for (const type of messageTypes) {
      try {
        const response = await this.hass.callWS<any>({ type });
        const count = this._countDiscoveryItems(response);
        if (count > 0) return count;
      } catch (err) {
        // Different HA versions expose different discovery endpoints.
      }
    }

    return 0;
  }

  private _getUpdateEntityCount(): number {
    if (!this.hass?.states) return 0;
    return this._updateEntityCount(this.hass.states);
  }

  private _updateEntityCount = memoizeOne((states: HomeAssistant['states']): number =>
    getDomainStates(states, 'update').filter(entity =>
      entity.entity_id.startsWith('update.') &&
      entity.state === 'on'
    ).length
  );

  private _extractCollection(value: any): any[] {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'object') return Object.values(value);
    return [];
  }

  private _isSummaryItemDismissed(item: any): boolean {
    return Boolean(
      item?.dismissed ||
      item?.ignored ||
      item?.is_ignored ||
      item?.status === 'ignored' ||
      item?.status === 'dismissed'
    );
  }

  private _countDiscoveryItems(value: any): number {
    if (!value) return 0;

    if (Array.isArray(value)) {
      return value.filter(item => !this._isSummaryItemDismissed(item)).length;
    }

    if (typeof value !== 'object') return 0;

    if (this._looksLikeDiscoveryItem(value)) {
      return this._isSummaryItemDismissed(value) ? 0 : 1;
    }

    const explicitCollection = value.discovered ?? value.discovery ?? value.flows ?? value.entries ?? value.items;
    if (explicitCollection) return this._countDiscoveryItems(explicitCollection);

    return (Object.values(value) as any[]).reduce<number>(
      (total, child) => total + this._countDiscoveryItems(child),
      0
    );
  }

  private _looksLikeDiscoveryItem(value: any): boolean {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    return Boolean(
      value.flow_id ||
      value.handler ||
      value.source ||
      value.context ||
      value.integration ||
      value.domain
    );
  }

  private _closeMobileNav(navigated = false) {
    if (!this._mobileNavOpen) return;
    this._mobileNavOpen = false;
    const opener = this._mobileNavOpener;
    this._mobileNavOpener = undefined;
    void this.updateComplete.then(() => {
      if (this._mobileNavOpen || !this.isConnected) return;
      if (!navigated && opener?.isConnected) {
        opener.focus();
        return;
      }
      const content = this.renderRoot.querySelector<HTMLElement>('.content-area');
      const heading = content?.querySelector<HTMLElement>('h1');
      if (heading) heading.tabIndex = -1;
      (heading ?? content)?.focus({ preventScroll: true });
    });
  }

  /** The forecast, or the details of Home Assistant when it can not be loaded. */
  private async _openWeather(entityId: string): Promise<void> {
    if (!await showWeatherDialog(this, { entityId })) this._showMoreInfo(entityId);
  }

  private _showMoreInfo(entityId: string) {
    // The details can control the entity as well, so a locked one stays closed.
    if (entityGuard(this.config?.settings, entityId, this._childLocked(), this.hass?.states) === 'locked') {
      this._showToast(this._t('child_lock.blocked'));
      return;
    }
    fireEvent(this, 'hass-more-info', { entityId });
  }

  // ---- First-run setup ---------------------------------------------------------

  /** Open the setup by itself on a new dashboard, once per session. */
  private _offerSetup(): void {
    if (this._setupOffered || this._selectedView !== 'home' || !this.hass?.user?.is_admin || !this._canManageDashboard()) return;
    if (!this.config?.areas || !isFreshDashboard(this.config)) return;
    this._setupOffered = true;
    void this._offerSetupWhenStored();
  }

  /**
   * Only for a dashboard whose settings can be saved: not for one in YAML, and
   * not for this card on a dashboard that someone built by hand.
   */
  private async _offerSetupWhenStored(): Promise<void> {
    const urlPath = this._getDashboardUrlPath();
    const panel = (this.hass as any).panels?.[urlPath || 'lovelace'];
    if (panel?.config?.mode === 'yaml' || this._setupSkippedHere()) return;
    try {
      const stored = await this.hass.callWS<any>({ type: 'lovelace/config', ...(urlPath ? { url_path: urlPath } : {}) });
      if (!canStoreSetup(stored) || !isFreshDashboard(stored.strategy)) return;
    } catch {
      return;
    }
    if (this.isConnected && this._selectedView === 'home') this._openSetup();
  }

  private _setupSkippedHere(): boolean {
    try {
      return window.localStorage.getItem(`dd-next-setup-skipped:${this._dashSegment()}`) === '1';
    } catch {
      return false;
    }
  }

  /** Also on this device, in case it can not be saved on the dashboard. */
  private _rememberSetupSkipped(): void {
    try {
      window.localStorage.setItem(`dd-next-setup-skipped:${this._dashSegment()}`, '1');
    } catch {
      // Private mode: it is saved on the dashboard as well.
    }
  }

  private _openSetup = (): void => {
    const settings = this.config.settings || {};
    const choices: SetupChoices = {
      hiddenAreas: [...(this.config.areas_display?.hidden || [])],
      ...(settings.weather_entity_id ? { weather: settings.weather_entity_id } : {}),
      ...(settings.alarm_entity_id ? { alarm: settings.alarm_entity_id } : {}),
      calendars: [...(settings.calendars || [])],
      favorites: [...(this.config.favorites || [])],
      ...(settings.tile_active_style ? { tileStyle: settings.tile_active_style } : {}),
      tapToggles: settings.tile_tap_action === 'toggle',
      sensorGraphs: settings.sensor_graphs === true,
    };
    const areas = this._visibleSortedAreas(
      this.config.areas || [],
      this._setupAreasDisplay(this.config.areas_display),
      ddLocale(this.hass)
    );
    void showSetupDialog(this, {
      areas,
      initial: choices,
      dashSegment: this._dashSegment(),
      onFinish: picked => this._saveSetup(strategy => applySetup(strategy, picked, choices)),
      // Skipping is remembered too, so the setup does not come back every time.
      onSkip: () => {
        this._rememberSetupSkipped();
        void this._saveSetup(strategy => ({
          ...strategy,
          settings: { ...(strategy.settings || {}), setup_done: true },
        })).catch(() => undefined);
      },
    });
  };

  /** The order of the areas with every area shown. */
  private _setupAreasDisplay = memoizeOne((display: DwainsDashboardConfig['areas_display']) => ({ ...display, hidden: [] }));

  private async _saveSetup(change: (strategy: Record<string, any>) => Record<string, any>): Promise<void> {
    const saved = await updateStoredDashboardStrategy(this.hass, this._getDashboardUrlPath(), strategy => change(strategy ?? {}));
    if (saved?.strategy) this._applyStoredSettings(saved.strategy);
  }

  private _handleOpenSetupEvent = (): void => {
    if (!this._canManageDashboard() || !this._canLeaveSettings(this._handleOpenSetupEvent)) return;
    this._clearSettingsEditState();
    this._selectView('home');
    this._openSetup();
  };

  private _settingsEditorLoading = false;

  private _loadSettingsEditor(): void {
    if (this._settingsEditorLoading) return;
    this._settingsEditorLoading = true;
    void loadLater(this, loadStrategyEditor).then(loaded => {
      this._settingsEditorLoading = false;
      // Back to the dashboard instead of an empty page.
      if (!loaded && this._selectedView === 'settings') this._closeSettingsPage();
      else this.requestUpdate();
    });
  }

  private _syncSettingsEditor(): void {
    const editor = this.renderRoot?.querySelector('dwains-dashboard-next-strategy-editor') as any;
    if (!editor || !this.hass || !this.config) return;
    // Wait until the lazily loaded editor has upgraded.
    if (typeof editor.setConfig !== 'function') {
      this._loadSettingsEditor();
      return;
    }

    editor.hass = this.hass;
    if (!this._settingsEditorInitialized) {
      this._settingsEditorInitialized = true;
      this._settingsBaseline = this._pendingSettingsDraft?.baseline ?? structuredClone(settingsEditorConfig(this.config));
      // The settings show everything, also what this user may not see on the dashboard.
      void editor.setConfig({ ...this.config, viewer: undefined, ...this._pendingSettingsDraft?.edited });
    }
  }

  private _handleSettingsConfigChanged = (event: Event): void => {
    event.stopPropagation();
    const detail = (event as CustomEvent<{ config?: Record<string, unknown> }>).detail;
    const baseline = this._settingsBaseline;
    const edited = detail?.config && structuredClone(detail.config);
    this._pendingSettingsDraft = baseline && edited
      ? this._settingsSavePending
        ? { baseline, edited }
        : createDashboardSettingsDraft(baseline, edited)
      : undefined;
    if (this._pendingSettingsDraft) settingsDrafts.set(this._settingsDraftKey(), this._pendingSettingsDraft);
    else settingsDrafts.delete(this._settingsDraftKey());
    this._settingsDirty = Boolean(this._pendingSettingsDraft);
    this._settingsSaveError = '';
  };

  private _closeSettingsPage = (): void => {
    if (!this._canLeaveSettings(this._closeSettingsPage)) return;
    this._clearSettingsEditState();
    this._selectView('home');
  };

  private async _saveSettingsPage(): Promise<void> {
    if (!this._pendingSettingsDraft || this._settingsSavePending || !this.hass) return;
    if (!this._canManageDashboard()) return;

    this._settingsSavePending = true;
    this._settingsSaveError = '';
    // Save the settings as they were when Save was pressed.
    const submitted = this._pendingSettingsDraft;
    const draftKey = this._settingsDraftKey();
    let latestStrategy: Record<string, unknown> | undefined;

    try {
      // Queued behind other dashboard saves and applied to the latest stored config.
      const saved = await updateStoredDashboardStrategy(this.hass, this._getDashboardUrlPath(), strategy => {
        latestStrategy = strategy ?? {};
        return applyDashboardSettingsDraft(latestStrategy, submitted);
      });

      if (saved?.strategy) this._applyStoredSettings(saved.strategy);
      this._settingsSaveError = '';
      const current = settingsDrafts.get(draftKey);
      if (current?.baseline === submitted.baseline) {
        const remaining = createDashboardSettingsDraft(submitted.edited, current.edited);
        if (remaining) settingsDrafts.set(draftKey, remaining);
        else settingsDrafts.delete(draftKey);
        if (this._pendingSettingsDraft === current) {
          this._pendingSettingsDraft = remaining;
          this._settingsBaseline = submitted.edited;
          this._settingsDirty = Boolean(remaining);
          this._settingsEditorInitialized = Boolean(remaining);
        }
      }
      this.requestUpdate();
    } catch (err) {
      console.error('Failed to save Dwains Dashboard settings:', err);
      if (err instanceof DashboardSettingsConflict) {
        if (latestStrategy) this._applyStoredSettings(latestStrategy);
        this._settingsSaveError = this._t('error.settings_conflict');
      } else {
        this._settingsSaveError = this._t('error.settings_save', { error: String(err) });
      }
    } finally {
      this._settingsSavePending = false;
    }
  }

  private _applyStoredSettings(strategy: Record<string, unknown>): void {
    const { areas, devices, entities, floors } = this.config;
    const next: DwainsDashboardConfig = { ...persistableConfig(strategy), areas, devices, entities, floors };
    this.config = configForViewer(next, this.hass?.user?.id);
  }

  private _renderSettingsView(): TemplateResult {
    const saving = this._settingsSavePending;
    const canSave = this._settingsDirty && !saving;
    const saveState = this._settingsSaveError
      ? 'error'
      : saving
        ? 'saving'
        : this._settingsDirty
          ? 'dirty'
          : 'saved';
    // Wall tablet settings belong to this device and are saved on every change,
    // so that page shows an automatic save note instead of a disabled Save button.
    const deviceSettingsPage = this._settingsSubPage === 'wall_tablet' && saveState === 'saved';
    const saveStatus = saveState === 'error'
      ? this._settingsSaveError
      : saveState === 'saving'
        ? this._t('common.saving')
        : saveState === 'dirty'
          ? this._t('settings.unsaved_changes')
          : deviceSettingsPage
            ? this._t(this._deviceSettingsJustSaved ? 'kiosk.saved_now' : 'kiosk.autosave')
            : this._t('settings.all_saved');

    // One header with the title and one save bar. The save bar sticks to the
    // bottom of the page and sits above the bottom navigation on phones.
    return html`
      <section class="settings-page-view">
        <header class="settings-page-header">
          <button
            class="settings-page-back"
            type="button"
            title=${this._t('common.close')}
            aria-label=${this._t('common.close')}
            @click=${this._closeSettingsPage}
          >
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <div class="settings-page-title">
            <h1>${this._t('sidebar.dashboard_settings')}</h1>
            <p>${this._t(this._settingsSubPage === 'wall_tablet' ? 'kiosk.autosave_subtitle' : 'settings.subtitle')}</p>
          </div>
        </header>
        <div
          class="settings-page-editor"
          @config-changed=${this._handleSettingsConfigChanged}
          @dwains-dashboard-next-settings-page-changed=${this._handleSettingsSubPageChanged}
          @dwains-dashboard-next-device-settings-saved=${this._handleDeviceSettingsSaved}
        >
          <dwains-dashboard-next-strategy-editor></dwains-dashboard-next-strategy-editor>
        </div>
        <div class="settings-save-bar is-${saveState}">
          <div
            class="settings-save-status"
            role=${saveState === 'error' ? 'alert' : 'status'}
            aria-live="polite"
          >
            <span class="settings-save-dot" aria-hidden="true"></span>
            <span class="settings-save-text">${saveStatus}</span>
          </div>
          ${deviceSettingsPage ? nothing : html`
            <button
              type="button"
              class="settings-primary"
              ?disabled=${!canSave}
              @click=${this._saveSettingsPage}
            >
              ${this._t('common.save')}
            </button>
          `}
        </div>
      </section>
    `;
  }

  private _handleSettingsSubPageChanged = (event: Event): void => {
    this._settingsSubPage = String((event as CustomEvent<{ page?: string }>).detail?.page || 'overview');
  };

  private _handleDeviceSettingsSaved = (): void => {
    this._deviceSettingsJustSaved = true;
    window.clearTimeout(this._deviceSettingsSavedTimer);
    this._deviceSettingsSavedTimer = window.setTimeout(() => {
      this._deviceSettingsJustSaved = false;
    }, 2000);
  };

  private _getWelcomeUserPicture(userName: string): string | undefined {
    if (!this.hass?.states) return undefined;
    return this._welcomeUserPicture(this.hass.states, this.hass.user?.id || '', userName);
  }

  /**
   * Only ever show the signed in user's own picture: a shared wall tablet must
   * not greet one person with the face of another. First the person linked to
   * this user, then a person with exactly the user's name, else no picture.
   */
  private _welcomeUserPicture = memoizeOne((
    states: HomeAssistant['states'],
    userId: string,
    userName: string
  ): string | undefined => {
    const personEntities = getDomainStates(states, 'person').filter(entity => entity.entity_id.startsWith('person.'));
    const linkedPerson = userId
      ? personEntities.find((entity: any) => entity.attributes?.user_id === userId)
      : undefined;
    if (linkedPerson) return linkedPerson.attributes?.entity_picture || undefined;

    const normalizedUserName = userName.trim().toLowerCase();
    if (!normalizedUserName) return undefined;
    const namedPerson = personEntities.find((entity: any) =>
      String(entity.attributes?.friendly_name || '').trim().toLowerCase() === normalizedUserName
    );
    return namedPerson?.attributes?.entity_picture || undefined;
  });

  private _userInitials(userName: string): string {
    const words = userName.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    const firstLetter = (word: string | undefined) => Array.from(word || '')[0] || '';
    const first = firstLetter(words[0]);
    const last = words.length > 1 ? firstLetter(words[words.length - 1]) : '';
    return `${first}${last}`.toLocaleUpperCase(ddLocale(this.hass));
  }

  private _openDashboardSettings = () => {
    if (this._selectedView === 'settings' || !this._canManageDashboard()) return;
    this._resetAreaHeaderScrollState(true);
    this._selectedArea = null;
    this._selectedView = 'settings';
    void this._endEdit(true);
    this._updateUrlArea(null);
    this._pendingSettingsDraft = settingsDrafts.get(this._settingsDraftKey());
    this._settingsDirty = Boolean(this._pendingSettingsDraft);
    this._settingsSaveError = '';
    this._settingsEditorInitialized = false;
    this._closeMobileNav();
    this._syncBottomNavAreaContext();
    void this.updateComplete.then(() => {
      this._scrollContentAreaToTop();
      const heading = this.renderRoot.querySelector<HTMLElement>('.settings-content-area h1');
      if (heading) heading.tabIndex = -1;
      heading?.focus({ preventScroll: true });
    });
  };

  private _openProfileSettings = openHomeAssistantProfile;

  private _openNotificationsFromHomeShortcut = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    const opener = this._mobileNavOpener ?? event.currentTarget as HTMLElement;
    this._closeMobileNav();
    this._openNotifications(opener);
  };

  private _openNotifications(opener: HTMLElement): void {
    if (!this._showNotificationsUi() || this._notificationsOpen) return;

    this._notificationsOpener = opener;
    this._notificationsOpen = true;
    void this.updateComplete.then(() => {
      if (this._notificationsOpen) this.renderRoot.querySelector<HTMLElement>('.notifications-close')?.focus();
    });
    this._persistentNotificationsLoaded = true;
    void this._loadPersistentNotifications(true);
    void this._ensurePersistentNotificationsSubscription();
  }

  private _closeNotifications = () => {
    if (!this._notificationsOpen) return;
    this._notificationsOpen = false;
    const opener = this._notificationsOpener;
    this._notificationsOpener = undefined;
    void this.updateComplete.then(() => {
      if (!this._notificationsOpen) opener?.focus();
    });
  };

  private _handleNotificationsKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this._closeNotifications();
    } else if (event.key === 'Tab') {
      const controls = (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey ? event.target === first : event.target === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  };

  private async _loadPersistentNotifications(showError = true): Promise<void> {
    if (!this.hass || !this._showNotificationsUi()) return;

    this._notificationsLoading = true;
    if (showError) this._notificationsError = '';

    try {
      const notifications = await this.hass.callWS<PersistentNotification[]>({
        type: 'persistent_notification/get',
      });
      this._persistentNotifications = this._sortPersistentNotifications(
        this._normalizePersistentNotifications(notifications)
      );
      this._notificationsError = '';
    } catch (err) {
      if (showError || this._notificationsOpen) {
        console.error('Failed to load persistent notifications:', err);
        this._notificationsError = this._t('error.notifications_load');
      }
    } finally {
      this._notificationsLoading = false;
    }
  }

  private async _ensurePersistentNotificationsSubscription(): Promise<void> {
    if (!this._showNotificationsUi() || this._persistentNotificationsSubscription.active || !this.hass) return;
    if (!this.isConnected) return;

    const connection = (this.hass as any).connection;
    if (!connection?.subscribeMessage) return;

    try {
      // Stopping the subscription while this is pending unsubscribes as soon as it resolves.
      await this._persistentNotificationsSubscription.start(() => connection.subscribeMessage(
        (event: any) => this._handlePersistentNotificationEvent(event),
        { type: 'persistent_notification/subscribe' }
      ));
    } catch (err) {
      console.warn('Persistent notification subscription unavailable:', err);
    }
  }

  private _handlePersistentNotificationEvent(event: any): void {
    if (!this._showNotificationsUi()) return;

    const type = event?.type;
    const notifications = this._normalizePersistentNotifications(event?.notifications);

    if (type === 'current') {
      this._persistentNotifications = this._sortPersistentNotifications(notifications);
      this._notificationsError = '';
      return;
    }

    if (type === 'removed') {
      const removedIds = new Set(notifications.map((notification) => notification.notification_id));
      this._persistentNotifications = this._persistentNotifications.filter(
        (notification) => !removedIds.has(notification.notification_id)
      );
      return;
    }

    if (type === 'added' || type === 'updated') {
      const next = new Map(
        this._persistentNotifications.map((notification) => [notification.notification_id, notification])
      );
      notifications.forEach((notification) => next.set(notification.notification_id, notification));
      this._persistentNotifications = this._sortPersistentNotifications([...next.values()]);
    }
  }

  private _normalizePersistentNotifications(input: any): PersistentNotification[] {
    const rawNotifications = Array.isArray(input) ? input : Object.values(input || {});
    return rawNotifications
      .map((item: any) => ({
        notification_id: String(item?.notification_id || ''),
        title: item?.title || null,
        message: String(item?.message || ''),
        created_at: item?.created_at ? String(item.created_at) : undefined,
      }))
      .filter((notification) => notification.notification_id);
  }

  private _sortPersistentNotifications(notifications: PersistentNotification[]): PersistentNotification[] {
    return [...notifications].sort((a, b) => {
      const bTime = b.created_at ? Date.parse(b.created_at) : 0;
      const aTime = a.created_at ? Date.parse(a.created_at) : 0;
      return bTime - aTime;
    });
  }

  private _formatNotificationDate(createdAt: string): string {
    const timestamp = Date.parse(createdAt);
    if (!Number.isFinite(timestamp)) return createdAt;

    return new Date(timestamp).toLocaleString(this.hass?.language || undefined, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private _dismissPersistentNotification = async (notificationId: string) => {
    const previous = this._persistentNotifications;
    this._persistentNotifications = previous.filter(
      (notification) => notification.notification_id !== notificationId
    );

    try {
      await this.hass.callService('persistent_notification', 'dismiss', {
        notification_id: notificationId,
      });
      this._notificationsError = '';
    } catch (err) {
      console.error('Failed to dismiss persistent notification:', err);
      this._persistentNotifications = previous;
      this._notificationsError = this._t('error.notification_dismiss');
    }
  };

  private _dismissAllPersistentNotifications = async () => {
    const previous = this._persistentNotifications;
    this._persistentNotifications = [];

    try {
      await this.hass.callService('persistent_notification', 'dismiss_all');
      this._notificationsError = '';
    } catch (err) {
      console.error('Failed to dismiss all persistent notifications:', err);
      this._persistentNotifications = previous;
      this._notificationsError = this._t('error.notifications_dismiss_all');
    }
  };

  private _handleStatusCardClick(domain: DomainCount) {
    if (domain.domain === 'person') {
      this._showPersonEntities();
    } else if (domain.domain === 'wattage') {
      this._showWattageEntities();
    } else {
      this._showHouseStatusEntities(domain);
    }
  }

  private _showHouseStatusEntities(domain: DomainCount) {
    const entityIds = domain.entities || [];
    if (!entityIds.length) {
      this._openDeviceDomain(this._statusDeviceDomainKey(domain));
      return;
    }

    const deviceViewKey = this._statusDeviceDomainKey(domain);
    showDomainEntitiesDialog(this, {
      domain: domain.domain,
      config: this.config,
      deviceClass: domain.deviceClass,
      entityIds,
      customTitle: domain.name,
      homeInformation: true,
      homeInformationPresentation: 'devices',
      deviceViewKey,
      viewAllLabel: this._t('navigation.open_devices'),
      onViewAll: () => this._openDeviceDomain(deviceViewKey),
    });
  }

  private _statusDeviceDomainKey(domain: DomainCount): string {
    // The devices page has one cover group; the chips split covers per kind.
    if (domain.domain === 'cover') return 'cover';
    return domain.deviceClass ? `${domain.domain}.${domain.deviceClass}` : domain.domain;
  }

  private _showPersonEntities() {
    // Same order as the card: people without location data last.
    const persons = this._getVisiblePersonEntities();
    const entityIds = [
      ...persons.filter(person => !this._isPersonLocationUnknown(person)),
      ...persons.filter(person => this._isPersonLocationUnknown(person)),
    ].map(person => person.entity_id);
    if (!entityIds.length) {
      this._openDeviceDomain('person');
      return;
    }

    showDomainEntitiesDialog(this, {
      domain: 'person',
      config: this.config,
      entityIds,
      customTitle: this._t('home.people'),
      homeInformation: true,
      homeInformationPresentation: 'devices',
      deviceViewKey: 'person',
      viewAllLabel: this._t('navigation.open_devices'),
      onViewAll: () => this._openDeviceDomain('person'),
    });
  }

  private _showWattageEntities() {
    showDomainEntitiesDialog(this, {
      domain: 'sensor',
      config: this.config,
      filterByUnitOfMeasurement: 'W'
    });
  }

  private _updateEntityCards(_oldHass: HomeAssistant, newHass: HomeAssistant): void {
    if (!this.shadowRoot) return;

    this.shadowRoot
      .querySelectorAll(
        'dwains-dashboard-next-card-host, dwains-dashboard-next-tile-host, hui-card, hui-tile-card, hui-entity-card, hui-thermostat-card, hui-picture-entity-card, hui-media-control-card'
      )
      .forEach((card: any) => {
        if (card.hass !== newHass) {
          card.hass = newHass;
        }
      });
  }

  private _clearEntityCardsCache(): void {
    this._areaResolver.clear();
    // Clear the external area data cache in utils/area.ts
    clearAreaDataCache();
  }

  private _showUnavailableEntitiesModal(areaId: string) {
    const unavailableEntities = this._getUnavailableAreaEntities(areaId);
    const area = this.config?.areas?.find(a => a.area_id === areaId);
    const areaName = area?.name || areaId;

    // Combine unavailable and unknown entities
    const allProblematicEntities = [
      ...unavailableEntities.unavailable,
      ...unavailableEntities.unknown
    ];

    // Create a fake dialog to show the unavailable entities
    showDomainEntitiesDialog(this, {
      domain: 'unavailable',
      areaId: areaId,
      config: this.config,
      customTitle: `Hidden Unavailable Entities - ${areaName}`,
      customEntities: allProblematicEntities,
      customDescription: `These entities are currently hidden because they have 'unavailable' or 'unknown' states. You can disable this filtering in the dashboard configuration.`
    });
  }

  /**
   * The climate entity shown as a thermostat in the room header: the only
   * visible climate entity of the room, when it is available and the setting
   * is on. Changes of that entity re-render the header, because the room
   * relevance check includes every entity of the room.
   */
  private _areaThermostatEntityId(entities: EntityConfig[]): string | undefined {
    if (this.config?.settings?.show_area_thermostat === false) return undefined;
    const entityId = pickAreaThermostatEntityId(entities.map(entity => entity.entity_id), this.hass.states);
    // A protected thermostat is controlled from its tile, which asks first.
    return entityId && entityGuard(this.config?.settings, entityId, this._childLocked(), this.hass?.states) === 'none' ? entityId : undefined;
  }

  private _openAreaClimateControls(areaId: string, climates: EntityConfig[]): void {
    if (climates.length === 0) return;
    if (climates.length === 1) {
      this._showMoreInfo(climates[0]!.entity_id);
      return;
    }

    showDomainEntitiesDialog(this, {
      domain: 'climate',
      areaId,
      config: this.config,
      customTitle: getDomainName(this.hass, 'climate'),
      customEntities: climates.map(entity => entity.entity_id),
    });
  }

  private async _setAreaLights(areaId: string) {
    if (this._pendingAreaLightActions.has(areaId)) return;
    const entities = this._getFilteredAreaEntities(areaId);
    const lights = entities.filter(e => e.entity_id.startsWith('light.') && isEntityActionAvailable(this.hass.states[e.entity_id]));
    if (lights.length === 0) return;

    const allOff = this._areAllEntitiesOff(lights, 'light');
    const turnOn = allOff;
    let entityIds: string[] = [];

    this._pendingAreaLightActions.add(areaId);
    try {
      const confirmed = await this._confirmMasterActionIfNeeded('light', turnOn, lights.map(entity => entity.entity_id), areaId);
      if (!confirmed) return;
      entityIds = this._controllableIds(
        lights.map(e => e.entity_id).filter(entityId => isEntityActionAvailable(this.hass.states[entityId]))
      );
      if (!entityIds.length) return;

      this._setOptimisticEntityStates(entityIds, turnOn ? 'on' : 'off');
      await this.hass.callService('light', turnOn ? 'turn_on' : 'turn_off', {
        entity_id: entityIds
      });

      this._showToast(this._t(turnOn ? 'action.all_lights_on' : 'action.all_lights_off'));
    } catch (err) {
      this._clearOptimisticEntityStates(entityIds);
      console.warn(`Failed to toggle lights in area ${areaId}:`, err);
      this._showToast(this._t('entity.lights_failed'));
    } finally {
      this._pendingAreaLightActions.delete(areaId);
    }
  }

  private async _toggleAreaSwitches(areaId: string) {
    const entities = this._getFilteredAreaEntities(areaId);
    const switches = entities.filter(e => e.entity_id.startsWith('switch.') && isEntityActionAvailable(this.hass.states[e.entity_id]));
    if (switches.length === 0) return;

    const allOff = this._areAllEntitiesOff(switches, 'switch');
    const confirmed = await this._confirmMasterActionIfNeeded('switch', allOff, switches.map(entity => entity.entity_id), areaId);
    if (!confirmed) return;

    const service = allOff ? 'turn_on' : 'turn_off';
    const entityIds = this._controllableIds(
      switches.map(e => e.entity_id).filter(entityId => isEntityActionAvailable(this.hass.states[entityId]))
    );
    if (!entityIds.length) return;

    this._setOptimisticEntityStates(entityIds, allOff ? 'on' : 'off');

    try {
      await this.hass.callService('switch', service, {
        entity_id: entityIds
      });

      this._showToast(this._t(allOff ? 'action.all_switches_on' : 'action.all_switches_off'));
    } catch (err) {
      this._clearOptimisticEntityStates(entityIds);
      console.warn(`Failed to toggle switches in area ${areaId}:`, err);
      this._showToast(this._t('entity.switches_failed'));
    }
  }

  private async _toggleAreaFans(areaId: string) {
    const entities = this._getFilteredAreaEntities(areaId);
    const fans = entities.filter(entity => entity.entity_id.startsWith('fan.') && isEntityActionAvailable(this.hass.states[entity.entity_id]));
    if (fans.length === 0) return;

    const allOff = this._areAllEntitiesOff(fans, 'fan');
    const confirmed = await this._confirmMasterActionIfNeeded('fan', allOff, fans.map(entity => entity.entity_id), areaId);
    if (!confirmed) return;
    const service = allOff ? 'turn_on' : 'turn_off';
    const entityIds = this._controllableIds(
      fans.map(entity => entity.entity_id).filter(entityId => isEntityActionAvailable(this.hass.states[entityId]))
    );
    if (!entityIds.length) return;

    this._setOptimisticEntityStates(entityIds, allOff ? 'on' : 'off');

    try {
      await this.hass.callService('fan', service, { entity_id: entityIds });
      this._showToast(this._t(allOff ? 'action.all_fans_on' : 'action.all_fans_off'));
    } catch (err) {
      this._clearOptimisticEntityStates(entityIds);
      console.warn(`Failed to toggle fans in area ${areaId}:`, err);
      this._showToast(this._t('entity.fans_failed'));
    }
  }

  /** Open or close the covers of an area, or only those of one cover group. */
  private async _setAreaCoverState(areaId: string, open: boolean, groupKey: AreaCoverGroup) {
    const requestKey = `${areaId}:${groupKey}`;
    if (this._pendingAreaCoverActions.has(requestKey)) return;
    const entities = this._getFilteredAreaEntities(areaId);
    const command = open ? 'open_cover' : 'close_cover';
    const ids = this._controllableIds(selectAreaCovers(entities, this.hass.states, groupKey).map(entity => entity.entity_id)
      .filter(entityId => this._deviceCommands.canSend(this.hass.states[entityId], command)));
    if (!ids.length) return;

    this._pendingAreaCoverActions = new Set([...this._pendingAreaCoverActions, requestKey]);
    try {
      const confirmed = await this._confirmMasterActionIfNeeded('cover', open, ids, areaId);
      if (!confirmed) return;
      if (await this._deviceCommands.send(this.hass, command, ids)) this._showToast(this._t('action.command_sent'));
    } catch (err) {
      console.warn(`Failed to ${open ? 'open' : 'close'} covers in area ${areaId}:`, err);
      this._showToast(this._t('entity.covers_failed'));
    } finally {
      const pending = new Set(this._pendingAreaCoverActions);
      pending.delete(requestKey);
      this._pendingAreaCoverActions = pending;
    }
  }

  private _showConfirmation(
    title: string,
    message: string,
    options: { confirmLabel?: string; destructive?: boolean } = {}
  ): Promise<boolean> {
    return showConfirmDialog(this, {
      hass: this.hass,
      title,
      message,
      confirmLabel: options.confirmLabel,
      destructive: options.destructive,
    });
  }

  // Show a short message in Home Assistant's own snackbar.
  private _showToast(message: string) {
    if (!message) return;
    fireEvent(this, 'hass-notification', { message });
  }


}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-layout-card': DwainsLayoutCard;
  }
}
