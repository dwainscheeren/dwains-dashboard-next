import type { HomeAssistant } from '../types/home-assistant';

type Host = HTMLElement & { hass?: HomeAssistant };
type Subscription = { active: boolean; unsubscribe?: () => void };

/**
 * Keeps `hass` of a dialog opened through Home Assistant's dialog manager
 * current when entity states change.
 *
 * Since Home Assistant 2027.1 the dialog manager no longer sets a new `hass`
 * when an entity state changes. The frontend hands out the new states through
 * its "states" context instead. Older versions don't answer this request and
 * keep setting a new `hass` on every state change.
 */
export class EntityStatesController {
  private _subscription?: Subscription;

  constructor(private readonly _host: Host) {}

  public attach(): void {
    if (this._subscription) return;
    const subscription: Subscription = { active: true };
    this._subscription = subscription;
    const request = new Event('context-request', { bubbles: true, composed: true }) as Event & Record<string, unknown>;
    request.context = 'states';
    request.contextTarget = this._host;
    request.subscribe = true;
    request.callback = (states: HomeAssistant['states'] | undefined, unsubscribe?: () => void) => {
      if (!subscription.active) {
        unsubscribe?.();
        return;
      }
      if (subscription.unsubscribe && subscription.unsubscribe !== unsubscribe) subscription.unsubscribe();
      subscription.unsubscribe = unsubscribe;
      // Skip states the current hass already holds, as on older versions.
      const hass = this._host.hass;
      const current = hass && Object.getOwnPropertyDescriptor(hass, 'states');
      if (!hass || !states || !current || current.value === states) return;
      this._host.hass = { ...hass, states };
    };
    this._host.dispatchEvent(request);
  }

  public detach(): void {
    const subscription = this._subscription;
    if (!subscription) return;
    this._subscription = undefined;
    subscription.active = false;
    subscription.unsubscribe?.();
  }
}
