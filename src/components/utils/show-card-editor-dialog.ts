import { showLoadedDialog } from "./load-later";
import type { CardEditorDialogParams } from "../dwains-card-editor-dialog";

export const loadCardEditorDialog = () => import("../dwains-card-editor-dialog");

export const showCardEditorDialog = (
  element: HTMLElement,
  dialogParams: CardEditorDialogParams
): void => {
  void showLoadedDialog(element, "dwains-dashboard-next-card-editor-dialog", loadCardEditorDialog, dialogParams);
};
