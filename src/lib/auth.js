import { api } from './api';

// Khetan Mart auth is OTP-only by design (same as the mobile app — "no password
// needed"). Email/password and Google/Apple sign-in are intentionally not
// offered, so those backend endpoints have no client wrapper here.
export const sendOtp      = (phone)             => api.post('/api/auth/send-otp', { phone });
export const verifyOtp    = (phone, otp)        => api.post('/api/auth/verify-otp', { phone, otp });
export const registerUser = (payload)           => api.post('/api/auth/register', payload);
