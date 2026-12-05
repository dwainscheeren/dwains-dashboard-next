import { css } from 'lit';

/** Notices, the child lock and the Today section of the Home page. */
export const homeExtrasStyles = css`
  /* Tiles made wide in the edit mode: two columns, or a wider card in a row that scrolls. */
  .home-view :is(.favorite-card-wrapper, .favorite-replacement-card).wide,
  .home-view .home-camera-card.wide,
  .layout-container.sidebar-collapsed .mobile-area-card.wide {
    grid-column: span 2;
  }

  .favorite-replacement-card {
    position: relative;
    min-width: 0;
  }

  @media (max-width: 768px) {
    .home-favorites-section .favorite-replacement-card {
      flex: 0 0 186px;
      scroll-snap-align: start;
    }

    .home-favorites-section.layout-grid .favorite-replacement-card {
      flex: none;
      width: 100%;
      scroll-snap-align: none;
    }
  }

  /* Holding the name of a section starts the edit mode, so it is not text to select. */
  .home-view :is(.home-status-heading, .favorites-header, .mobile-section-heading) {
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  @media (max-width: 768px) {
    .home-view .home-camera-card.wide {
      grid-column: auto;
    }

    .home-view .mobile-home-section.layout-grid .mobile-area-card.wide {
      grid-column: 1 / -1;
    }

    .home-view .home-favorites-section.layout-grid :is(.favorite-card-wrapper, .favorite-replacement-card).wide {
      grid-column: 1 / -1;
    }

    .home-view .home-favorites-section:not(.layout-grid) :is(.favorite-card-wrapper, .favorite-replacement-card).wide {
      flex-basis: 300px;
    }

    .home-view .mobile-home-section:not(.layout-grid) .mobile-area-card.wide {
      flex-basis: 260px;
    }
  }

  .welcome-notices {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
  }

  .welcome-notice {
    --notice-color: var(--primary-color);
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    max-width: 100%;
    padding: 6px 14px 6px 10px;
    border: 0;
    border-radius: 999px;
    background: color-mix(in srgb, var(--notice-color) 14%, var(--card-background-color));
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    text-align: start;
    cursor: pointer;
    touch-action: manipulation;
  }

  .welcome-notice:hover {
    background: color-mix(in srgb, var(--notice-color) 21%, var(--card-background-color));
  }

  .welcome-notice:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  .welcome-notice ha-icon {
    --mdc-icon-size: 20px;
    flex: 0 0 auto;
    color: color-mix(in srgb, var(--notice-color) 82%, var(--primary-text-color));
  }

  .welcome-notice-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .welcome-notice-value {
    color: var(--secondary-text-color);
    font-weight: 500;
    white-space: nowrap;
  }

  .welcome-notice .welcome-notice-close {
    --mdc-icon-size: 16px;
    margin-inline-end: -4px;
    color: var(--secondary-text-color);
  }

  .child-lock {
    position: relative;
    overflow: visible;
    touch-action: none;
    -webkit-touch-callout: none;
    user-select: none;
    -webkit-user-select: none;
  }

  .child-lock.is-locked {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }

  /* A ring that fills while the lock is held. */
  .hold-ring {
    position: absolute;
    inset: -4px;
    width: calc(100% + 8px);
    height: calc(100% + 8px);
    transform: rotate(-90deg);
    pointer-events: none;
  }

  .hold-ring circle {
    fill: none;
    stroke: var(--primary-color);
    stroke-width: 5;
    stroke-linecap: round;
    stroke-dasharray: 100;
    stroke-dashoffset: 100;
    opacity: 0;
  }

  .child-lock.holding .hold-ring circle {
    opacity: 1;
    animation: dd-child-lock-hold var(--dd-hold, 2s) linear forwards;
  }

  @keyframes dd-child-lock-hold {
    to { stroke-dashoffset: 0; }
  }

  .home-today-section {
    --home-section-color: #3f7de0;
    margin-bottom: 36px;
  }

  .home-today-section .home-status-heading ha-icon {
    color: #3f7de0;
    background: color-mix(in srgb, #3f7de0 12%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, #3f7de0 8%, transparent);
  }

  @media (max-width: 768px) {
    .home-today-section {
      margin: 0 -10px 18px;
    }

    .home-today-section .home-status-heading {
      display: none;
    }

    .home-today-section dwains-dashboard-next-today-card {
      padding: 2px 18px 4px;
    }

    /* One row that scrolls sideways, so notices do not push the page down. */
    .welcome-notices {
      flex-wrap: nowrap;
      margin: 14px -16px 0;
      padding: 0 16px 2px;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
    }

    .welcome-notices::-webkit-scrollbar {
      display: none;
    }

    .welcome-notice {
      flex: 0 0 auto;
      min-height: 44px;
    }
  }
`;
