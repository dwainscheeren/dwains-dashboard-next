import type { CalendarDialogParams } from '../dwains-calendar-dialog';
import type { SetupDialogParams } from '../dwains-setup-dialog';
import type { WeatherDialogParams } from '../dwains-weather-dialog';
import { fireEvent } from './fire-event';

// Dialogs open through the dialog manager of Home Assistant, which loads them
// when they are first needed and gives them hass.

export function showWeatherDialog(element: HTMLElement, dialogParams: WeatherDialogParams): void {
  fireEvent(element, 'show-dialog', {
    dialogTag: 'dwains-dashboard-next-weather-dialog',
    dialogImport: () => import('../dwains-weather-dialog'),
    dialogParams,
  });
}

export function showCalendarDialog(element: HTMLElement, dialogParams: CalendarDialogParams): void {
  fireEvent(element, 'show-dialog', {
    dialogTag: 'dwains-dashboard-next-calendar-dialog',
    dialogImport: () => import('../dwains-calendar-dialog'),
    dialogParams,
  });
}

export function showSetupDialog(element: HTMLElement, dialogParams: SetupDialogParams): void {
  fireEvent(element, 'show-dialog', {
    dialogTag: 'dwains-dashboard-next-setup-dialog',
    dialogImport: () => import('../dwains-setup-dialog'),
    dialogParams,
  });
}
