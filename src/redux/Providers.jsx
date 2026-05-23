'use client';

import { useEffect, useRef, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';
import { hydrate as hydrateAuth }     from './slices/authSlice';
import { hydrate as hydrateCart }     from './slices/cartSlice';
import { hydrate as hydrateLocation } from './slices/locationSlice';
import { hydrate as hydrateWishlist, applySocketToggle as applyWishlistToggle } from './slices/wishlistSlice';
import { setItems as setCartItems }   from './slices/cartSlice';
import { ensurePushTokenRegistered } from '@/lib/pushToken';
import { getSocket } from '@/lib/socket';
import { setLocation } from './slices/locationSlice';
import { checkServiceability } from '@/lib/users';
import { api, API_BASE } from '@/lib/api';

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function Hydrator() {
  const dispatch   = useDispatch();
  const token      = useSelector((s) => s.auth.accessToken);
  const coords     = useSelector((s) => s.location.coords);
  const cartItems  = useSelector((s) => s.cart.items);
  const [cartReady, setCartReady] = useState(false);

  useEffect(() => {
    dispatch(hydrateAuth());
    dispatch(hydrateCart());
    dispatch(hydrateLocation());
    dispatch(hydrateWishlist());
  }, [dispatch]);
  useEffect(() => { if (token) ensurePushTokenRegistered(); }, [token]);

  // Fetch cart from backend on login — backend is the source of truth for cross-device sync
  useEffect(() => {
    if (!token) { setCartReady(false); return; }
    setCartReady(false);
    api.get('/api/users/me/cart')
      .then((data) => {
        const items = Array.isArray(data) ? data : (data?.cart ?? data?.data ?? []);
        if (Array.isArray(items) && items.length > 0) dispatch(setCartItems(items));
      })
      .catch(() => {})
      .finally(() => setCartReady(true));
  }, [token, dispatch]);

  // Sync cart to backend (debounced) after any mutation
  useEffect(() => {
    if (!token || !cartReady) return;
    const timer = setTimeout(() => {
      api.put('/api/users/me/cart', { items: cartItems }).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [token, cartReady, cartItems]);

  // Keep wishlist in sync across devices via socket events
  useEffect(() => {
    if (!token) return;
    const socket = getSocket();
    const handler = ({ productId, action }) => {
      dispatch(applyWishlistToggle({ productId: String(productId), action }));
    };
    socket.on('wishlist:toggled', handler);
    return () => { socket.off('wishlist:toggled', handler); };
  }, [token, dispatch]);

  // Re-check serviceability when a nearby vendor goes online/offline.
  // Backend emits 'vendor:availability' to the 'serviceability:broadcast' room.
  useEffect(() => {
    if (!token) return;
    const socket = getSocket();
    const handler = async (data) => {
      if (!coords) return;
      const vendorLng = data.location?.coordinates?.[0];
      const vendorLat = data.location?.coordinates?.[1];
      if (vendorLat == null || vendorLng == null) return;
      if (haversineKm(coords.lat, coords.lng, vendorLat, vendorLng) > 15) return;
      try {
        const res = await checkServiceability(coords.lat, coords.lng);
        dispatch(setLocation({ serviceable: res?.serviceable ?? true }));
      } catch {}
    };
    socket.on('vendor:availability', handler);
    return () => { socket.off('vendor:availability', handler); };
  }, [token, coords, dispatch]);

  return null;
}

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <Hydrator />
      {children}
    </Provider>
  );
}
