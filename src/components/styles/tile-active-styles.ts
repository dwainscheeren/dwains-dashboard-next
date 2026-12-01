import { css } from 'lit';

/**
 * How a tile shows that its entity is on (the "Active tiles" setting), the
 * marks of a protected tile and the line of a sensor. Shared by the room page,
 * the favorites and the popups, which each set their own colour variable.
 */
export const tileActiveStyles = css`
  .mobile-entity-card,
  .domain-entity-card {
    --tile-color: var(--entity-color);
  }

  .favorite-card-wrapper {
    --tile-color: var(--favorite-color);
  }

  /* ---- Tinted: a light wash of the colour and a filled icon ---- */
  .tiles-tinted .mobile-entity-card.is-active.lights-up,
  .tiles-tinted .favorite-card-wrapper.is-active.lights-up,
  .tiles-tinted .domain-entity-card.is-active.lights-up {
    background: color-mix(in srgb, var(--tile-color) 15%, var(--card-background-color));
    box-shadow:
      0 12px 26px rgba(15, 23, 42, 0.06),
      inset 0 0 0 1px color-mix(in srgb, var(--tile-color) 30%, transparent);
  }

  .tiles-tinted .is-active.lights-up .mobile-entity-icon,
  .tiles-tinted .is-active.lights-up .favorite-icon,
  .tiles-tinted .is-active.lights-up .domain-entity-icon {
    color: #ffffff;
    background: var(--tile-color);
  }

  /* ---- Bold: the tile itself lights up ---- */
  .tiles-bold .mobile-entity-card.is-active.lights-up,
  .tiles-bold .favorite-card-wrapper.is-active.lights-up,
  .tiles-bold .domain-entity-card.is-active.lights-up {
    --tile-lit: color-mix(in srgb, var(--tile-color) 60%, #ffffff);
    --primary-text-color: #14171d;
    --secondary-text-color: rgba(20, 23, 29, 0.76);
    background: var(--tile-lit);
    color: #14171d;
    box-shadow: 0 12px 28px color-mix(in srgb, var(--tile-color) 26%, transparent);
  }

  .tiles-bold .is-active.lights-up .mobile-entity-icon,
  .tiles-bold .is-active.lights-up .favorite-icon,
  .tiles-bold .is-active.lights-up .domain-entity-icon {
    color: color-mix(in srgb, var(--tile-color) 62%, #000000);
    background: rgba(255, 255, 255, 0.72);
  }

  .tiles-bold .is-active.lights-up .mobile-entity-status,
  .tiles-bold .is-active.lights-up .mobile-entity-meta,
  .tiles-bold .is-active.lights-up .mobile-entity-name,
  .tiles-bold .is-active.lights-up .favorite-state,
  .tiles-bold .is-active.lights-up .favorite-area,
  .tiles-bold .is-active.lights-up .favorite-name,
  .tiles-bold .is-active.lights-up .domain-entity-status,
  .tiles-bold .is-active.lights-up .domain-entity-meta,
  .tiles-bold .is-active.lights-up .domain-entity-name {
    color: #14171d;
    opacity: 1;
  }

  .tiles-bold .is-active.lights-up .mobile-entity-status,
  .tiles-bold .is-active.lights-up .mobile-entity-meta,
  .tiles-bold .is-active.lights-up .favorite-state,
  .tiles-bold .is-active.lights-up .favorite-area,
  .tiles-bold .is-active.lights-up .domain-entity-status,
  .tiles-bold .is-active.lights-up .domain-entity-meta {
    color: rgba(20, 23, 29, 0.78);
  }

  /* Buttons on a lit tile: light, with dark icons, also in the dark theme. */
  .tiles-bold .is-active.lights-up .mobile-cover-actions,
  .tiles-bold .is-active.lights-up .domain-cover-actions,
  .tiles-bold .is-active.lights-up .mobile-entity-more,
  .tiles-bold .is-active.lights-up .domain-entity-more,
  .tiles-bold .favorite-card-wrapper.is-active.lights-up.info-only .favorite-quick-action,
  .tiles-bold .favorite-card-wrapper.is-active.lights-up .favorite-quick-action.favorite-details {
    color: #14171d;
    background: rgba(255, 255, 255, 0.6);
    box-shadow: none;
  }

  .tiles-bold .is-active.lights-up .mobile-cover-action,
  .tiles-bold .is-active.lights-up .domain-cover-action {
    color: #14171d;
    background: transparent;
  }

  .tiles-bold .mobile-entity-card.is-active.lights-up .mobile-entity-toggle,
  .tiles-bold .favorite-card-wrapper.is-active.lights-up.can-toggle:not(.tap-toggles) .favorite-quick-action,
  .tiles-bold .domain-entity-card.is-active.lights-up .domain-entity-toggle {
    background: color-mix(in srgb, var(--tile-color) 66%, #000000);
  }

  /* ---- Protected tiles ---- */
  .guard-confirm::after,
  .guard-locked::after {
    content: '';
    position: absolute;
    right: 12px;
    bottom: 12px;
    z-index: 1;
    width: 15px;
    height: 15px;
    background: currentColor;
    opacity: 0.42;
    pointer-events: none;
    -webkit-mask: var(--dd-guard-icon) center / contain no-repeat;
    mask: var(--dd-guard-icon) center / contain no-repeat;
  }

  .guard-confirm {
    --dd-guard-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Z'/%3E%3C/svg%3E");
  }

  .guard-locked {
    --dd-guard-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm6-9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h1V6a5 5 0 0 1 10 0v2h1Zm-6-5a3 3 0 0 0-3 3v2h6V6a3 3 0 0 0-3-3Z'/%3E%3C/svg%3E");
  }

  .guard-locked:not(.guard-armed) button:not(.tile-surface) {
    opacity: 0.45;
  }

  .guard-armed {
    outline: 2px solid var(--tile-color, var(--primary-color));
    outline-offset: -2px;
  }

  .guard-armed .mobile-entity-status,
  .guard-armed .favorite-state,
  .guard-armed .domain-entity-status {
    color: var(--primary-text-color);
    font-weight: 700;
  }

  /* ---- The last 24 hours of a sensor ---- */
  .tile-graph {
    position: absolute;
    inset: auto 0 0 0;
    z-index: 0;
    width: 100%;
    height: 40%;
    pointer-events: none;
  }

  .tile-graph-line {
    fill: none;
    stroke: var(--tile-color, var(--primary-color));
    stroke-width: 1.6;
    stroke-linecap: round;
    opacity: 0.45;
  }

  .tile-graph-area {
    fill: var(--tile-color, var(--primary-color));
    opacity: 0.08;
  }

  .mobile-entity-top,
  .mobile-entity-content,
  .favorite-top,
  .favorite-body {
    position: relative;
    z-index: 1;
  }

  @media (prefers-reduced-motion: no-preference) {
    .mobile-entity-card,
    .favorite-card-wrapper,
    .domain-entity-card {
      transition:
        transform 0.18s ease,
        box-shadow 0.18s ease,
        background-color 0.25s ease;
    }

    .mobile-entity-icon,
    .favorite-icon,
    .domain-entity-icon {
      transition: background-color 0.25s ease, color 0.25s ease;
    }
  }
`;
