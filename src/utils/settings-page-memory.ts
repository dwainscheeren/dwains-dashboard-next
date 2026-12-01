// The settings page that was open, so it opens there again when Home Assistant
// rebuilds the dashboard after saving, or when a link points at a page.

let rememberedPage = 'overview';
let rememberedAt = 0;
const RESTORE_MS = 8000;

export function restoreSettingsPage<T extends string>(): T {
  return (Date.now() - rememberedAt < RESTORE_MS ? rememberedPage : 'overview') as T;
}

export function rememberSettingsPage(page: string): void {
  rememberedPage = page;
  rememberedAt = Date.now();
}
