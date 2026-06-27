import { api } from './api';

export const submitQuery   = (body)              => api.post('/api/support/queries', body);
export const getMyQueries  = ()                  => api.get('/api/support/queries');
// Backend validates `{ text }` (not `{ body }`).
export const customerReply = (id, text)          => api.post(`/api/support/queries/${id}/customer-reply`, { text });
