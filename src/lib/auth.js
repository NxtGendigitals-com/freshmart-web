import { api } from './api';

export const sendOtp      = (phone)             => api.post('/api/auth/send-otp', { phone });
export const verifyOtp    = (phone, otp)        => api.post('/api/auth/verify-otp', { phone, otp });
export const registerUser = (payload)           => api.post('/api/auth/register', payload);

export const loginEmail   = (email, password)   => api.post('/api/auth/login-email', { email, password });
export const googleLogin  = (idToken)           => api.post('/api/auth/google', { idToken });
export const appleLogin   = (idToken)           => api.post('/api/auth/apple', { idToken });

export const logoutServer = ()                  => api.post('/api/auth/logout');
