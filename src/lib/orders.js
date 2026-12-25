import { api } from './api';

/** What customers are told about when a refund arrives; keep in step with the server's REFUND_ETA. */
export const REFUND_ETA = 'within 7 days';

export const checkStock      = (items, deliveryAddress)   => api.post('/api/orders/check-stock', { items, deliveryAddress });
export const validateCoupon  = (code, orderSubtotal)      => api.post('/api/orders/validate-coupon', { code, orderSubtotal });
export const placeOrder      = (payload)                  => api.post('/api/orders', payload);
export const getOrders       = ()                         => api.get('/api/orders');
export const getOrder        = (id)                       => api.get(`/api/orders/${id}`);
export const cancelOrder     = (id, reason)               => api.patch(`/api/orders/${id}/cancel`, { reason });
export const rateOrder       = (id, body)                 => api.post(`/api/orders/${id}/rate`, body);

// Opens the PhonePe checkout; the server takes the amount from the order itself.
export const createPaymentOrder = (orderId)               => api.post('/api/payments/create-order', { orderId });
export const confirmCod         = (orderId)               => api.post('/api/payments/cod-confirm', { orderId });
export const checkPaymentStatus = (txnId)                 => api.get(`/api/payments/status/${txnId}`);
