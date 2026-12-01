import { showLoadedDialog } from "./load-later";
import type { BlueprintDialogParams } from "../dwains-blueprint-dialog";

export const loadBlueprintDialog = () => import("../dwains-blueprint-dialog");

export const showBlueprintDialog = (
  element: HTMLElement,
  dialogParams: BlueprintDialogParams
): void => {
  void showLoadedDialog(element, "dwains-dashboard-next-blueprint-dialog", loadBlueprintDialog, dialogParams);
};
