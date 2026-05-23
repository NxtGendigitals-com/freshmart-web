import { api } from './api';

export const submitQuery   = (body)              => api.post('/api/support/queries', body);
export const getMyQueries  = ()                  => api.get('/api/support/queries');
export const customerReply = (id, body)          => api.post(`/api/support/queries/${id}/customer-reply`, { body });
