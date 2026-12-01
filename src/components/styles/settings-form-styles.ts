import { css } from 'lit';

/** Shared look of the small settings components (rows, choices, buttons and lists). */
export const settingsFormStyles = css`
  :host {
    display: block;
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--divider-color);
  }

  .row.last {
    border-bottom: 0;
  }

  .wrap-row {
    flex-wrap: wrap;
  }

  .row-copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: min(100%, 240px);
    flex: 1 1 240px;
  }

  .row-copy strong,
  .field-label {
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-text-color);
  }

  .row-copy small,
  .hint {
    font-size: 13px;
    line-height: 1.4;
    color: var(--secondary-text-color);
  }

  .hint {
    margin: 0 0 10px;
  }

  ha-switch {
    flex: 0 0 auto;
  }

  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .choice {
    min-width: 52px;
    min-height: 36px;
    padding: 0 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    border: 1px solid var(--divider-color);
    border-radius: 999px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    touch-action: manipulation;
  }

  .choice ha-icon {
    --mdc-icon-size: 17px;
  }

  .choice:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--primary-color) 50%, var(--divider-color));
  }

  .choice.selected {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
  }

  .choice:focus-visible,
  .action:focus-visible,
  .icon-action:focus-visible,
  .option:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  .text-input,
  .select-input {
    width: 100%;
    box-sizing: border-box;
    min-height: 44px;
    padding: 10px 14px;
    border: 1px solid var(--divider-color);
    border-radius: 10px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s ease;
  }

  .text-input:focus,
  .select-input:focus {
    border-color: var(--primary-color);
  }

  .text-input::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.8;
  }

  .action {
    min-height: 40px;
    padding: 0 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex: 0 0 auto;
    border: 1px solid var(--divider-color);
    border-radius: 999px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    touch-action: manipulation;
  }

  .action ha-icon {
    --mdc-icon-size: 18px;
    color: var(--primary-color);
  }

  .action:hover:not(:disabled) {
    border-color: color-mix(in srgb, var(--primary-color) 50%, var(--divider-color));
  }

  .action:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .icon-action {
    width: 40px;
    height: 40px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--secondary-text-color);
    cursor: pointer;
  }

  .icon-action:hover {
    background: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
  }

  .icon-action ha-icon {
    --mdc-icon-size: 20px;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .item {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 6px 6px 6px 14px;
    border: 1px solid var(--divider-color);
    border-radius: 12px;
    background: var(--card-background-color);
  }

  .item-icon {
    display: inline-flex;
    color: var(--secondary-text-color);
    flex: 0 0 auto;
  }

  .item-copy {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .item-name {
    overflow: hidden;
    color: var(--primary-text-color);
    font-size: 14px;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .item-meta {
    overflow: hidden;
    color: var(--secondary-text-color);
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .item.is-missing .item-name {
    color: var(--error-color, #db4437);
  }

  .empty {
    padding: 14px;
    border: 1px dashed var(--divider-color);
    border-radius: 12px;
    color: var(--secondary-text-color);
    font-size: 13px;
    line-height: 1.4;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }

  .stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 14px 0;
  }

  @media (pointer: coarse) {
    .choice,
    .action {
      min-height: 44px;
    }

    .icon-action {
      width: 44px;
      height: 44px;
    }
  }
`;
