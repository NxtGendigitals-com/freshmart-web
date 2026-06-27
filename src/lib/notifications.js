import { api } from './api';

// NOTE: the notification service exposes no list endpoint — only fcm-token and
// (admin) promo. The notifications page derives its feed from the user's orders
// (`GET /api/orders`) instead, so there is intentionally no `listNotifications`.

// Backend exposes PATCH /api/notifications/fcm-token (any authenticated role).
export const registerPushToken = (token, platform = 'web') =>
  api.patch('/api/notifications/fcm-token', { token, platform });
