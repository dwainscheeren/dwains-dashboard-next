import { css, html, nothing } from 'lit';
import type { DwainsDashboardSettings } from '../../types/strategy';
import type { HomeAssistant } from '../../types/home-assistant';
import { confirmGate, entityGuard, type EntityGuard } from '../../utils/entity-guard';
import { isChildLocked } from '../../utils/child-lock';
import { ddLocalize } from '../../utils/localize';
import { dashboardSegmentFromPath } from '../../utils/wall-tablet';
import { fireEvent } from './fire-event';

/**
 * Cards of Home Assistant and of blueprints handle their own taps, so a
 * protected one is covered. The first tap uncovers it for a few seconds; a
 * locked one stays covered.
 */
function cardGuard(hass: HomeAssistant, settings: DwainsDashboardSettings | undefined, entityId: string): EntityGuard {
  const guard = entityGuard(settings, entityId, isChildLocked(dashboardSegmentFromPath(window.location.pathname)), hass?.states);
  return guard === 'confirm' && confirmGate.isArmed(entityId) ? 'none' : guard;
}

/** Set `inert` on the covered card with this, so the keyboard does not reach it either. */
export function isCardGuarded(hass: HomeAssistant, settings: DwainsDashboardSettings | undefined, entityId: string): boolean {
  return cardGuard(hass, settings, entityId) !== 'none';
}

export function renderCardGuard(
  host: HTMLElement,
  hass: HomeAssistant,
  settings: DwainsDashboardSettings | undefined,
  entityId: string
) {
  const guard = cardGuard(hass, settings, entityId);
  if (guard === 'none') return nothing;
  const locked = guard === 'locked';
  const label = ddLocalize(hass, locked ? 'child_lock.blocked' : 'guard.tap_to_use');
  const name = hass.states[entityId]?.attributes?.friendly_name || entityId;
  return html`
    <button
      class="card-guard ${locked ? 'is-locked' : ''}"
      type="button"
      title=${label}
      aria-label=${ddLocalize(hass, 'action.entity_action', { action: label, name })}
      @click=${() => {
        if (locked) fireEvent(host, 'hass-notification', { message: label });
        else confirmGate.request(entityId, 'card');
      }}
    ><ha-icon icon=${locked ? 'mdi:lock' : 'mdi:shield-lock-outline'}></ha-icon></button>
  `;
}

export const cardGuardStyles = css`
  .card-guard {
    position: absolute;
    inset: 0;
    z-index: 3;
    padding: 8px;
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    border: 0;
    border-radius: var(--ha-card-border-radius, 12px);
    background: transparent;
    color: var(--secondary-text-color);
    cursor: pointer;
  }

  .card-guard.is-locked {
    background: color-mix(in srgb, var(--card-background-color) 45%, transparent);
  }

  .card-guard:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }

  .card-guard ha-icon {
    --mdc-icon-size: 17px;
    opacity: 0.75;
  }
`;
