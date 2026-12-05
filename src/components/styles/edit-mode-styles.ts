import { css } from 'lit';

/** The edit mode of Home and the rooms. Loaded together with the editor. */
export const editModeStyles = css`
  /* ---- The bar with Done ---- */
  .edit-bar {
    position: fixed;
    left: 50%;
    bottom: calc(18px + env(safe-area-inset-bottom, 0px));
    z-index: 900;
    max-width: calc(100vw - 24px);
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--card-background-color) 92%, transparent);
    color: var(--primary-text-color);
    box-shadow: 0 14px 40px rgba(15, 23, 42, 0.26), inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    backdrop-filter: blur(18px) saturate(1.3);
    -webkit-backdrop-filter: blur(18px) saturate(1.3);
    transform: translateX(-50%);
  }

  .edit-bar-hint {
    padding: 0 6px;
    color: var(--secondary-text-color);
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .edit-bar-button {
    min-height: 44px;
    padding: 0 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex: 0 0 auto;
    border: 0;
    border-radius: 999px;
    background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    color: inherit;
    font: inherit;
    font-size: 14px;
    font-weight: 650;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .edit-bar-button.icon {
    width: 44px;
    padding: 0;
  }

  .edit-bar-button.done {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }

  .edit-bar-button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .edit-bar-button ha-icon {
    --mdc-icon-size: 20px;
  }

  .edit-bar-button:focus-visible,
  .sort-badge:focus-visible,
  .edit-chip:focus-visible,
  .edit-add:focus-visible,
  .edit-handle:focus-visible,
  .edit-hide:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  @keyframes dd-edit-bar-in {
    from { opacity: 0; transform: translate(-50%, 24px); }
  }

  /* ---- Sections ---- */
  .home-view.edit-view,
  .edit-room {
    padding-bottom: 110px;
  }

  .edit-room .mobile-domain-group {
    contain: none !important;
    content-visibility: visible !important;
  }

  .edit-sections,
  .edit-groups {
    display: flex !important;
    flex-direction: column;
    gap: 18px;
  }

  .edit-section {
    position: relative;
    padding: 6px 14px 14px;
    border-radius: 18px;
    background: color-mix(in srgb, var(--primary-text-color) 3.5%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    content-visibility: visible !important;
    contain: none !important;
  }

  .edit-section-head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
  }

  .edit-handle {
    min-height: 44px;
    min-width: 0;
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 4px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 16px;
    font-weight: 650;
    text-align: start;
    cursor: grab;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  .edit-handle span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .edit-grip {
    --mdc-icon-size: 22px;
    flex: 0 0 auto;
    color: var(--secondary-text-color);
  }

  .edit-section-icon {
    --mdc-icon-size: 20px;
    flex: 0 0 auto;
    color: var(--primary-color);
  }

  .edit-hide {
    position: relative;
    width: 44px;
    height: 44px;
    padding: 0;
    flex: 0 0 auto;
    border: 0;
    background: transparent;
    color: #fff;
    cursor: pointer;
  }

  .edit-hide::before {
    content: '';
    position: absolute;
    inset: 9px;
    border-radius: 50%;
    background: var(--error-color, #d64545);
  }

  .edit-hide ha-icon {
    position: relative;
    --mdc-icon-size: 18px;
  }

  .edit-section-body {
    padding: 8px 0 2px;
  }

  /* All sections are folded while one is moved, so it does not have to travel far. */
  .is-sorting > .edit-section > .edit-section-body {
    display: none;
  }

  .is-sorting > .edit-section {
    padding-block: 4px;
  }

  .edit-section.is-drag-source {
    opacity: 0.35;
  }

  .edit-more {
    margin-top: 24px;
  }

  .edit-more h2 {
    margin: 0 0 10px;
    font-size: 15px;
    font-weight: 600;
    color: var(--secondary-text-color);
  }

  .edit-note {
    min-height: 28px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 14px;
    color: var(--secondary-text-color);
    font-size: 14px;
  }

  .edit-hidden {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
  }

  .edit-more .edit-hidden {
    margin-top: 0;
  }

  .edit-chip {
    min-height: 44px;
    max-width: 100%;
    padding: 0 16px 0 12px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 1px dashed color-mix(in srgb, var(--primary-text-color) 28%, transparent);
    border-radius: 999px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
  }

  .edit-chip ha-icon {
    --mdc-icon-size: 18px;
    flex: 0 0 auto;
    color: var(--primary-color);
  }

  .edit-chip span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .edit-add {
    min-height: 56px;
    min-width: 0;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px dashed color-mix(in srgb, var(--primary-text-color) 28%, transparent);
    border-radius: 14px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
  }

  .edit-add ha-icon {
    --mdc-icon-size: 20px;
    color: var(--primary-color);
  }

  /* ---- Lists ---- */
  .edit-list {
    display: grid !important;
    gap: 16px;
    margin: 0 !important;
    padding: 4px 2px !important;
    overflow: visible !important;
    content-visibility: visible !important;
    contain: none !important;
    container-type: normal;
  }

  /* Sections scroll sideways on a phone; here they do not, so the badges are not cut off. */
  .home-view.edit-view .edit-list.edit-list {
    width: auto !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 4px 2px !important;
    overflow: visible !important;
  }

  .edit-list.favorites {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }

  .edit-list.areas {
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  }

  .edit-list.cameras {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }

  .edit-list.information {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }

  .edit-list.information > :is(.info-people, .info-climate, .info-outdoor_climate, .info-power) {
    grid-column: span 2;
  }

  .edit-list.todos,
  .edit-list.cards {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    align-items: start;
  }

  .edit-list.rail {
    grid-template-columns: repeat(auto-fill, minmax(164px, 1fr));
  }

  .edit-list.scenes {
    display: flex !important;
    flex-wrap: wrap;
  }

  .edit-list.room-cards {
    margin-block: 14px !important;
  }

  .edit-list.side-rooms {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 6px 6px 6px 6px !important;
  }

  .sort-item.wide {
    grid-column: span 2;
  }

  .edit-list.room-cards > .edit-add {
    grid-column: 1 / -1;
  }

  .edit-list.rail > .sort-item.dd-custom-card-wrap {
    grid-column: var(--dd-card-grid-column, auto);
    max-width: 100%;
  }

  .edit-list.rail > .sort-item.dd-grid-full {
    grid-column: 1 / -1;
  }

  /* ---- Items ---- */
  .sort-item {
    position: relative;
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    border-radius: 14px;
    cursor: grab;
    outline: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .sort-item.is-suggested {
    cursor: default;
  }

  .sort-item.is-suggested .sort-content {
    opacity: 0.5;
  }

  .sort-body {
    position: relative;
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .sort-content {
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    pointer-events: none;
  }

  .sort-content > * {
    width: 100% !important;
    min-width: 0;
    margin: 0 !important;
    box-sizing: border-box;
  }

  /* Cards of Home Assistant can be very high. Here a part of them is enough. */
  .edit-list.todos .sort-content,
  .edit-list.cards .sort-content,
  .edit-list.room-cards .sort-content,
  .edit-list.rail .dd-custom-card-wrap .sort-content {
    max-height: 190px;
    overflow: hidden;
    border-radius: 14px;
  }

  .sort-cover {
    position: absolute;
    inset: 0;
    z-index: 4;
    border-radius: inherit;
  }

  .sort-item:focus-visible .sort-cover {
    box-shadow: 0 0 0 3px var(--primary-color);
    border-radius: 14px;
  }

  .sort-item.is-hidden .sort-content {
    opacity: 0.32;
    filter: saturate(0.4);
  }

  .sort-item.is-drag-source .sort-body {
    opacity: 0.18;
    animation: none;
  }

  .sort-item.is-drag-source::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px dashed color-mix(in srgb, var(--primary-color) 70%, transparent);
    border-radius: 14px;
    pointer-events: none;
  }

  .sort-badge {
    position: absolute;
    z-index: 6;
    width: 44px;
    height: 44px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: #fff;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  /* The target for a finger is larger than the badge you see. */
  .sort-badge::before {
    content: '';
    position: absolute;
    inset: 9px;
    border-radius: 50%;
    background: var(--error-color, #d64545);
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.28);
  }

  .sort-badge ha-icon {
    position: relative;
    --mdc-icon-size: 17px;
  }

  .sort-badge.remove,
  .sort-badge.keep {
    top: -17px;
    inset-inline-start: -17px;
  }

  .sort-badge.keep::before {
    background: var(--success-color, #2e9e5b);
  }

  .sort-badge.size,
  .sort-badge.pencil {
    bottom: -15px;
    inset-inline-end: -15px;
    color: var(--primary-text-color);
  }

  .sort-badge.replace,
  .sort-card-menu {
    position: absolute;
    top: -17px;
    inset-inline-end: -17px;
    z-index: 6;
    color: var(--primary-text-color);
  }

  .sort-card-menu .sort-badge.replace {
    position: relative;
    top: auto;
    inset-inline-end: auto;
  }

  .sort-badge.replace::before,
  .sort-badge.size::before,
  .sort-badge.pencil::before {
    background: var(--card-background-color);
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.24), inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 10%, transparent);
  }

  .edit-list.side-rooms .sort-badge.remove {
    top: -12px;
    inset-inline-start: -12px;
  }

  /* ---- The copy that follows the pointer ---- */
  .sort-ghost {
    opacity: 0.96;
    cursor: grabbing;
    border-radius: 14px;
    filter: drop-shadow(0 18px 30px rgba(15, 23, 42, 0.34));
    will-change: transform;
  }

  .sort-ghost .sort-body {
    animation: none;
  }

  .sort-ghost .sort-card-menu,
  .sort-ghost .sort-badge,
  .sort-ghost .edit-hide {
    display: none;
  }

  .sort-ghost.edit-section {
    background: var(--card-background-color);
  }

  .sort-ghost-card {
    min-height: 84px;
    padding: 18px;
    display: flex;
    align-items: center;
    border-radius: 14px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    font-size: 15px;
    font-weight: 600;
  }

  /* ---- Moving about ---- */
  @media (prefers-reduced-motion: no-preference) {
    .edit-bar {
      animation: dd-edit-bar-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .sort-item:not(.is-suggested) > .sort-body {
      animation: dd-jiggle 0.29s ease-in-out var(--jiggle-delay, 0ms) infinite alternate;
      transform-origin: 50% 50%;
    }

    .sort-item:nth-child(even):not(.is-suggested) > .sort-body {
      animation-name: dd-jiggle-even;
      animation-duration: 0.33s;
    }

    /* A wide item would move too far at its ends. */
    .sort-item:is(.wide, .dd-grid-full) > .sort-body,
    .edit-list:is(.todos, .cards, .cameras, .information) > .sort-item > .sort-body {
      --jiggle: 0.45deg;
    }
  }

  @keyframes dd-jiggle {
    from { transform: rotate(calc(var(--jiggle, 0.85deg) * -1)); }
    to { transform: rotate(var(--jiggle, 0.85deg)) translateY(-0.5px); }
  }

  @keyframes dd-jiggle-even {
    from { transform: rotate(var(--jiggle, 0.85deg)); }
    to { transform: rotate(calc(var(--jiggle, 0.85deg) * -1)) translateY(0.5px); }
  }

  /* ---- Phones ---- */
  @media (max-width: 768px) {
    .edit-bar {
      bottom: calc(84px + env(safe-area-inset-bottom, 0px));
      width: calc(100vw - 24px);
      max-width: 520px;
      justify-content: space-between;
    }

    .edit-bar-hint {
      display: none;
    }

    .home-view.edit-view {
      padding: calc(14px + env(safe-area-inset-top, 0px)) 14px 190px;
    }

    .edit-room {
      padding: 0 14px 190px;
    }

    .edit-section {
      padding-inline: 12px;
    }

    .edit-list.favorites,
    .edit-list.areas,
    .edit-list.information,
    .edit-list.rail {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }

    .edit-list.cameras {
      grid-template-columns: minmax(0, 1fr);
    }

    .edit-list.cameras > .sort-item.wide {
      grid-column: auto;
    }

    .edit-list.cameras .sort-badge.size {
      display: none;
    }
  }
`;
