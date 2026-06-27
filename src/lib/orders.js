import { api } from './api';

export const checkStock      = (items, deliveryAddress)   => api.post('/api/orders/check-stock', { items, deliveryAddress });
export const validateCoupon  = (code, orderSubtotal)      => api.post('/api/orders/validate-coupon', { code, orderSubtotal });
export const placeOrder      = (payload)                  => api.post('/api/orders', payload);
export const getOrders       = ()                         => api.get('/api/orders');
export const getOrder        = (id)                       => api.get(`/api/orders/${id}`);
export const cancelOrder     = (id, reason)               => api.patch(`/api/orders/${id}/cancel`, { reason });
export const rateOrder       = (id, body)                 => api.post(`/api/orders/${id}/rate`, body);

// `payload` mirrors the mobile app: { orderId, amount, redirectUrl, callbackUrl }.
// `amount` must be the backend-computed `totalAmount`, not a client estimate.
export const createPaymentOrder = (payload)               => api.post('/api/payments/create-order', payload);
export const confirmCod         = (orderId)               => api.post('/api/payments/cod-confirm', { orderId });
export const checkPaymentStatus = (txnId)                 => api.get(`/api/payments/status/${txnId}`);
