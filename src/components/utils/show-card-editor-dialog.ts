import type { HomeAssistant } from '../../types/home-assistant';
import type { LovelaceConfig } from '../../types/strategy';
import type { CardEditorDialogParams } from '../dwains-card-editor-dialog';
import { fireEvent } from './fire-event';
import { showLoadedDialog } from './load-later';

const loadFallback = () => import('../dwains-card-editor-dialog');
const CREATE_DIALOG = 'hui-dialog-create-card';
const EDIT_DIALOG = 'hui-dialog-edit-card';
const pending = new WeakSet<HTMLElement>();

type NativeView = HTMLElement & {
  hass?: HomeAssistant;
  index: number;
  lovelace: {
    config: LovelaceConfig;
    editMode: boolean;
    saveConfig: (config: LovelaceConfig) => void;
  };
  updateComplete: Promise<unknown>;
};

interface NativeDialogRequest {
  dialogTag: string;
  dialogImport: () => Promise<unknown>;
  dialogParams?: { path?: (string | number)[]; entities?: string[] };
}

function requestDialog(
  view: NativeView, target: Element, action: string, tag: string, detail?: object
): NativeDialogRequest | undefined {
  let request: NativeDialogRequest | undefined;
  const receive = (event: Event) => {
    const nativeRequest = (event as CustomEvent<NativeDialogRequest>).detail;
    if (nativeRequest?.dialogTag !== tag || typeof nativeRequest.dialogImport !== 'function') return;
    event.stopPropagation();
    request = nativeRequest;
  };
  view.addEventListener('show-dialog', receive);
  try {
    fireEvent(target, action, detail);
    return request;
  } finally {
    view.removeEventListener('show-dialog', receive);
  }
}

/** Ask HA's view for its own dialog loader and save only to an in-memory view.
 * The dialog manager still owns the live dialog, translations and back button. */
async function prepareNativeDialog(
  element: HTMLElement & { hass?: HomeAssistant }, params: CardEditorDialogParams
): Promise<NativeDialogRequest | undefined> {
  if (!customElements.get('hui-view')) return undefined;
  const view = document.createElement('hui-view') as NativeView;
  view.hass = element.hass;
  view.index = 0;
  view.lovelace = {
    config: { views: [{ type: 'masonry', cards: [] }] },
    editMode: false,
    saveConfig: config => {
      const card = config.views[0]?.cards?.[0];
      if (typeof card?.type === 'string' && card.type && element.isConnected) params.onSave(card);
    },
  };

  let target: Element = view;
  let create = requestDialog(view, target, 'll-create-card', CREATE_DIALOG);
  try {
    if (!create) {
      // Older HA releases listen on the rendered layout rather than hui-view.
      // Connect an empty view briefly so those listeners are installed.
      view.hidden = true;
      view.style.display = 'none';
      document.body.append(view);
      await view.updateComplete;
      if (!view.firstElementChild) return undefined;
      target = view.firstElementChild;
      create = requestDialog(view, target, 'll-create-card', CREATE_DIALOG);
    }
    if (!params.card) {
      return create && params.entityId
        ? { ...create, dialogParams: { ...create.dialogParams, entities: [params.entityId] } }
        : create;
    }
    if (!create?.dialogParams?.path) return undefined;
    view.lovelace.config.views[0]!.cards = [structuredClone(params.card)];
    // Both HA path formats append the card index to the container path.
    return requestDialog(view, target, 'll-edit-card', EDIT_DIALOG, { path: [...create.dialogParams.path, 0] });
  } finally {
    view.remove();
  }
}

export function showCardEditorDialog(
  element: HTMLElement & { hass?: HomeAssistant }, params: CardEditorDialogParams
): void {
  if (pending.has(element)) return;
  pending.add(element);
  void openCardEditor(element, params).finally(() => pending.delete(element));
}

async function openCardEditor(
  element: HTMLElement & { hass?: HomeAssistant }, params: CardEditorDialogParams
): Promise<void> {
  try {
    const dialog = await prepareNativeDialog(element, params);
    if (dialog) {
      if (!customElements.get(dialog.dialogTag)) await dialog.dialogImport();
      if (element.isConnected && customElements.get(dialog.dialogTag)) {
        fireEvent(element, 'show-dialog', dialog);
        return;
      }
    }
  } catch (error) {
    console.warn('Dwains Dashboard Next - Could not load the Home Assistant card editor', error);
  }
  if (element.isConnected) {
    await showLoadedDialog(element, 'dwains-dashboard-next-card-editor-dialog', loadFallback, params);
  }
}
