import type { HomeAssistant } from '../../types/home-assistant';
import { ddLocalize } from '../../utils/localize';
import { fireEvent } from './fire-event';

const RETRY_DELAY_MS = 400;

// Not loadPart(): that one is in the entry file, which the other files may not import.
async function loadTwice(load: () => Promise<unknown>, retryDelayMs: number): Promise<void> {
  try {
    await load();
  } catch {
    await new Promise(resolve => setTimeout(resolve, retryDelayMs));
    await load();
  }
}

/**
 * Loads a part of the dashboard that is only needed now, such as a dialog. A
 * page that was open during an update asks for a file of the old version,
 * which is gone. Then nothing would happen, so this offers to reload the page.
 *
 * Load the part with this before it is given to the dialog manager of Home
 * Assistant: that one remembers a failure until the page is reloaded.
 */
export async function loadLater(
  element: HTMLElement & { hass?: HomeAssistant },
  load: () => Promise<unknown>,
  retryDelayMs = RETRY_DELAY_MS
): Promise<boolean> {
  try {
    await loadTwice(load, retryDelayMs);
    return true;
  } catch (error) {
    console.warn('Dwains Dashboard Next - Failed to load a part', error);
    fireEvent(element, 'hass-notification', {
      // One message, also when several parts are tried.
      id: 'dwains-dashboard-next-part-load',
      message: ddLocalize(element.hass, 'error.part_load'),
      duration: 15_000,
      dismissable: true,
      action: { text: ddLocalize(element.hass, 'common.reload'), action: () => window.location.reload() },
    });
    return false;
  }
}

/**
 * Opens a dialog through the dialog manager of Home Assistant, which gives it
 * hass. It is loaded when it is first needed. Tells whether it could be opened.
 */
export async function showLoadedDialog(
  element: HTMLElement & { hass?: HomeAssistant },
  dialogTag: string,
  dialogImport: () => Promise<unknown>,
  dialogParams: object
): Promise<boolean> {
  if (!await loadLater(element, dialogImport)) return false;
  fireEvent(element, 'show-dialog', { dialogTag, dialogImport, dialogParams });
  return true;
}
