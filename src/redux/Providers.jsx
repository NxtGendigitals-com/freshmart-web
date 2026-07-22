'use client';

import { useEffect, useRef, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';
import { hydrate as hydrateAuth }     from './slices/authSlice';
import { hydrate as hydrateCart }     from './slices/cartSlice';
import { hydrate as hydrateLocation } from './slices/locationSlice';
import { hydrate as hydrateWishlist, applySocketToggle as applyWishlistToggle } from './slices/wishlistSlice';
import { hydrate as hydrateLanguage } from './slices/languageSlice';
import { setItems as setCartItems }   from './slices/cartSlice';
import { ensurePushTokenRegistered } from '@/lib/pushToken';
import { getSocket, syncSocketAuth } from '@/lib/socket';
import { setLocation, bumpProductRefresh } from './slices/locationSlice';
import { checkServiceability } from '@/lib/users';
import { api } from '@/lib/api';
import { AvailabilityProvider } from '@/lib/availabilityContext';
import { ActiveOrderProvider } from '@/lib/activeOrderContext';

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
    dispatch(hydrateLanguage());
  }, [dispatch]);
  useEffect(() => { if (token) ensurePushTokenRegistered(); }, [token]);

  // (Re)connect the realtime socket whenever auth changes. The backend requires
  // a valid JWT, so the socket must connect *after* login (and reconnect on
  // token refresh) for live vendor on/offline → product updates to arrive.
  useEffect(() => { syncSocketAuth(); }, [token]);

  // Fallback for logged-out visitors: the socket can't authenticate without a
  // JWT, so they'd never get `vendor:availability`. Poll on a light interval so
  // products still appear/disappear as vendors go on/offline. Logged-in users
  // get instant socket updates, so the poll is disabled for them.
  useEffect(() => {
    if (token) return;
    const t = setInterval(() => dispatch(bumpProductRefresh()), 15000);
    return () => clearInterval(t);
  }, [token, dispatch]);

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

  // React to a vendor going online/offline in real time.
  // Backend emits 'vendor:availability' to the 'serviceability:broadcast' room.
  // Like the mobile app, every event bumps `productRefreshKey` so the
  // AvailabilityProvider re-fetches and products appear/disappear live. We also
  // refresh the serviceability flag when we know the user's coords. Not gated on
  // login — browsing (and its product refresh) works for anonymous visitors.
  useEffect(() => {
    const socket = getSocket();
    const handler = async () => {
      dispatch(bumpProductRefresh());
      if (!coords) return;
      try {
        const res = await checkServiceability(coords.lat, coords.lng);
        dispatch(setLocation({ serviceable: res?.serviceable ?? true }));
      } catch {}
    };
    socket.on('vendor:availability', handler);
    return () => { socket.off('vendor:availability', handler); };
  }, [coords, dispatch]);

  return null;
}

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <Hydrator />
      <AvailabilityProvider>
        <ActiveOrderProvider>
          {children}
        </ActiveOrderProvider>
      </AvailabilityProvider>
    </Provider>
  );
}
