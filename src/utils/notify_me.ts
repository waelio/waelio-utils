export interface NotifyPayload {
  title?: string;
  body?: string;
  options?: NotificationOptions;
}

/**
 * Sends a browser Notification when running in a browser environment that supports the Notification API.
 * Safely returns `null` (no-op) in non-browser runtimes (Node.js, SSR, Deno, Bun, Edge Workers, React Native).
 *
 * @param notification Message string or notification payload.
 * @param site Fallback website name used when no message is provided.
 * @returns The created `Notification`, a `Promise<Notification | null>`, or `null` when unsupported.
 */
export default function notifyMe(
  notification?: string | NotifyPayload,
  site = 'NorthWestMeta.com!',
): Notification | Promise<Notification | null> | null {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !('Notification' in window)) {
    return null;
  }

  const title =
    typeof notification === 'string' && notification.length > 0
      ? notification
      : typeof notification === 'object' && notification?.title
      ? notification.title
      : `Welcome to ${site}`;

  const options: NotificationOptions | undefined =
    typeof notification === 'object' && notification !== null
      ? { body: notification.body, ...notification.options }
      : undefined;

  const dispatch = (): Notification | Promise<Notification | null> | null => {
    if (Notification.permission === 'granted') {
      return new Notification(title, options);
    }
    if (Notification.permission !== 'denied') {
      return Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          return new Notification(title, options);
        }
        return null;
      });
    }
    return null;
  };

  if (document.readyState === 'loading') {
    return new Promise((resolve) => {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          Promise.resolve(dispatch()).then(resolve);
        },
        { once: true },
      );
    });
  }

  return dispatch();
}

export { notifyMe };
