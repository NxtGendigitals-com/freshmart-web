import { api } from './api';

// NOTE: the notification service has no list endpoint. Web falls back to local
// data if this throws.
export const listNotifications = () => api.get('/api/notifications');

// Backend exposes PATCH /api/notifications/fcm-token (any authenticated role).
export const registerPushToken = (token, platform = 'web') =>
  api.patch('/api/notifications/fcm-token', { token, platform });
