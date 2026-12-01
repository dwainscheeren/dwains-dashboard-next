// Keeps the screen of this device on with the Screen Wake Lock API. Browsers
// only offer it on a secure (https) page, and drop it when the page is hidden.

interface WakeLockSentinelLike {
  release(): Promise<void>;
  addEventListener(type: 'release', listener: () => void): void;
}

interface WakeLockLike {
  request(type: 'screen'): Promise<WakeLockSentinelLike>;
}

function browserWakeLock(): WakeLockLike | undefined {
  return typeof navigator !== 'undefined'
    ? (navigator as unknown as { wakeLock?: WakeLockLike }).wakeLock
    : undefined;
}

export function wakeLockSupported(wakeLock: WakeLockLike | undefined = browserWakeLock()): boolean {
  return Boolean(wakeLock);
}

/** The system can take the screen lock away while the page stays visible, for example on a low battery. */
const RETRY_MS = 30_000;

/** Holds the screen on while `on()` was called, and takes it again when the page comes back. */
export class ScreenWakeLock {
  private _wanted = false;
  private _sentinel?: WakeLockSentinelLike;
  private _requesting = false;
  private _retry?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly _wakeLock: WakeLockLike | undefined = browserWakeLock(),
    private readonly _doc: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'> | undefined =
      typeof document !== 'undefined' ? document : undefined
  ) {}

  get held(): boolean {
    return this._sentinel !== undefined;
  }

  on(): void {
    if (this._wanted || !this._wakeLock) return;
    this._wanted = true;
    this._doc?.addEventListener('visibilitychange', this._handleVisibility);
    void this._request();
  }

  off(): void {
    if (!this._wanted) return;
    this._wanted = false;
    this._doc?.removeEventListener('visibilitychange', this._handleVisibility);
    if (this._retry !== undefined) clearTimeout(this._retry);
    this._retry = undefined;
    const sentinel = this._sentinel;
    this._sentinel = undefined;
    void sentinel?.release().catch(() => undefined);
  }

  private _handleVisibility = (): void => {
    if (this._doc?.visibilityState === 'visible') void this._request();
  };

  private async _request(): Promise<void> {
    if (!this._wanted || this._sentinel || this._requesting) return;
    if (this._doc && this._doc.visibilityState !== 'visible') return;
    this._requesting = true;
    try {
      const sentinel = await this._wakeLock!.request('screen');
      if (!this._wanted) {
        void sentinel.release().catch(() => undefined);
        return;
      }
      this._sentinel = sentinel;
      sentinel.addEventListener('release', () => {
        if (this._sentinel === sentinel) this._sentinel = undefined;
        this._retryLater();
      });
    } catch {
      // Refused, for example by a low battery: tried again later and when the page shows.
      this._retryLater();
    } finally {
      this._requesting = false;
    }
  }

  private _retryLater(): void {
    if (!this._wanted || this._retry !== undefined) return;
    this._retry = setTimeout(() => {
      this._retry = undefined;
      void this._request();
    }, RETRY_MS);
  }
}
