import type { HomeAssistant } from '../../types/home-assistant';
import type { CalendarDialogParams } from '../dwains-calendar-dialog';
import type { SetupDialogParams } from '../dwains-setup-dialog';
import type { WeatherDialogParams } from '../dwains-weather-dialog';
import { showLoadedDialog } from './load-later';

// Dialogs that are loaded when they are first needed. The result tells
// whether the dialog could be opened.

type Host = HTMLElement & { hass?: HomeAssistant };

export function showWeatherDialog(element: Host, dialogParams: WeatherDialogParams): Promise<boolean> {
  return showLoadedDialog(element, 'dwains-dashboard-next-weather-dialog', () => import('../dwains-weather-dialog'), dialogParams);
}

export function showCalendarDialog(element: Host, dialogParams: CalendarDialogParams): Promise<boolean> {
  return showLoadedDialog(element, 'dwains-dashboard-next-calendar-dialog', () => import('../dwains-calendar-dialog'), dialogParams);
}

export function showSetupDialog(element: Host, dialogParams: SetupDialogParams): Promise<boolean> {
  return showLoadedDialog(element, 'dwains-dashboard-next-setup-dialog', () => import('../dwains-setup-dialog'), dialogParams);
}
