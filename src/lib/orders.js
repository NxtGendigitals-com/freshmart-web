import { api } from './api';

export const checkStock      = (items)                    => api.post('/api/orders/check-stock', { items });
export const validateCoupon  = (code, subtotal)           => api.post('/api/orders/validate-coupon', { code, subtotal });
export const placeOrder      = (payload)                  => api.post('/api/orders', payload);
export const getOrders       = ()                         => api.get('/api/orders');
export const getOrder        = (id)                       => api.get(`/api/orders/${id}`);
export const cancelOrder     = (id, reason)               => api.patch(`/api/orders/${id}/cancel`, { reason });
export const rateOrder       = (id, body)                 => api.post(`/api/orders/${id}/rate`, body);

export const createPaymentOrder = (orderId, amount)       => api.post('/api/payments/create-order', { orderId, amount });
export const confirmCod         = (orderId)               => api.post('/api/payments/cod-confirm', { orderId });
export const checkPaymentStatus = (txnId)                 => api.get(`/api/payments/status/${txnId}`);
