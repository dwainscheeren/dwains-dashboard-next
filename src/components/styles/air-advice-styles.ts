import { css } from 'lit';

export const airAdviceStyles = css`
  .air-advice {
    display: grid;
    gap: 8px;
    min-width: 0;
  }
  .air-advice-home {
    margin-block-end: 20px;
  }
  .air-advice-room {
    padding: 14px 16px;
    border: 1px solid var(--divider-color);
    border-radius: max(12px, var(--ha-card-border-radius, 12px));
    margin-block-end: 8px;
    background: var(--card-background-color);
  }
  .air-advice-title, .air-advice-line, .air-advice-readings, .air-advice-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .air-advice h2, .air-advice p, .air-advice ul {
    margin: 0;
  }
  .air-advice h2 {
    font-size: 1rem;
    font-weight: 650;
  }
  .air-advice-title ha-icon {
    --mdc-icon-size: 20px;
    color: var(--secondary-text-color);
  }
  .air-advice-line, .air-advice-readings, .air-advice-actions {
    flex-wrap: wrap;
  }
  .air-advice-detail, .air-advice-readings, .air-advice-source {
    color: var(--secondary-text-color);
    font-size: .875rem;
  }
  .air-advice ul {
    display: grid;
    gap: 4px;
    padding: 0;
    list-style: none;
  }
  .air-advice button {
    color: var(--primary-text-color);
    font: inherit;
    border: 1px solid var(--divider-color);
    border-radius: 10px;
    background: var(--card-background-color);
    cursor: pointer;
    min-height: 44px;
    padding: 6px 12px;
  }
  .air-advice button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .air-advice button:disabled {
    color: var(--disabled-text-color);
    cursor: default;
  }
  .air-advice-home button {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    text-align: start;
    gap: 8px;
    width: 100%;
  }
  .air-advice-home button:not(:disabled):hover, .air-advice-actions button:not(:disabled):hover {
    background: var(--secondary-background-color);
  }
  .air-advice-home button span {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
    align-items: baseline;
    overflow-wrap: anywhere;
  }
  .air-advice progress {
    width: min(100%, 20rem);
    height: 7px;
    accent-color: var(--primary-color);
  }
`;
