import { api } from './api';

export const getMe              = ()         => api.get('/api/users/me');
export const updateMe           = (patch)    => api.patch('/api/users/me', patch);

export const getAddresses       = ()         => api.get('/api/users/me/addresses');
export const addAddress         = (addr)     => api.post('/api/users/me/addresses', addr);
export const updateAddress      = (id, addr) => api.put(`/api/users/me/addresses/${id}`, addr);
export const deleteAddress      = (id)       => api.delete(`/api/users/me/addresses/${id}`);

export const getServerWishlist  = ()         => api.get('/api/users/me/wishlist');
export const addServerWishlist  = (productId)=> api.post('/api/users/me/wishlist', { productId });
export const removeServerWishlist = (productId) => api.delete(`/api/users/me/wishlist/${productId}`);

export const checkServiceability = (lat, lng) =>
  api.get(`/api/users/check-serviceability?lat=${lat}&lng=${lng}`);
