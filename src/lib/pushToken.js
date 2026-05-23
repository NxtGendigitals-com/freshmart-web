'use client';

import { registerPushToken } from './notifications';

const KEY = 'fm_push_token_registered';

/**
 * Register a Web-push / FCM token with the backend.
 *
 * This is intentionally lazy — we don't request notification permission on
 * page load. Call this from `Providers` after the user signs in or when the
 * user explicitly opts in (a future "Enable notifications" CTA).
 *
 * No-ops when:
 *  - the browser doesn't support Notification / serviceWorker
 *  - we've already registered this session
 *  - the user has denied permission
 *  - there's no Bearer token yet
 */
export async function ensurePushTokenRegistered() {
  if (typeof window === 'undefined') return;
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
  if (localStorage.getItem(KEY)) return;
  if (Notification.permission === 'denied') return;

  // We don't have Firebase wired yet — use the subscription endpoint of the
  // Push API as a placeholder so the backend at least sees a stable id.
  try {
    const reg = await navigator.serviceWorker.ready.catch(() => null);
    let endpoint;
    if (reg) {
      const sub = await reg.pushManager?.getSubscription?.().catch(() => null);
      endpoint = sub?.endpoint;
    }
    const token = endpoint || `web-${crypto.randomUUID()}`;
    await registerPushToken(token, 'web');
    localStorage.setItem(KEY, '1');
  } catch {
    /* silent — backend may not have the endpoint yet */
  }
}
