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

  // Only register a *real* Web Push subscription endpoint. We deliberately do
  // NOT send a fabricated `web-<uuid>` token — a token the backend can't push
  // to is worse than none (it just bloats the device list). Until Firebase /
  // web-push is wired and we have a genuine subscription, this no-ops.
  try {
    const reg = await navigator.serviceWorker.ready.catch(() => null);
    const sub = reg ? await reg.pushManager?.getSubscription?.().catch(() => null) : null;
    const endpoint = sub?.endpoint;
    if (!endpoint) return; // no real subscription yet — nothing to register

    await registerPushToken(endpoint, 'web');
    localStorage.setItem(KEY, '1');
  } catch {
    /* silent — backend may not have the endpoint yet */
  }
}
