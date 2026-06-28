'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAvailableProducts } from './products';
import { setItems as setCartItems } from '@/redux/slices/cartSlice';

/**
 * Shared, location-aware product availability — the web equivalent of the
 * mobile app's single `/products?lat&lng` fetch on the home screen.
 *
 * One fetch feeds every customer surface (home, browse, category rail) and the
 * cart-cleanup effect, so we never make three duplicate calls. It re-fetches
 * whenever the delivery coords change or `productRefreshKey` is bumped (a
 * vendor went online/offline → real-time appear/disappear).
 */
const AvailabilityContext = createContext({
  products: [],
  availableSlugs: new Set(),
  loading: true,
  loaded: false,
});

export const useAvailability = () => useContext(AvailabilityContext);

export function AvailabilityProvider({ children }) {
  const dispatch   = useDispatch();
  const coords     = useSelector((s) => s.location.coords);
  const refreshKey = useSelector((s) => s.location.productRefreshKey);
  const cartItems  = useSelector((s) => s.cart.items);

  const [state, setState] = useState({
    products: [],
    availableSlugs: new Set(),
    loading: true,
    loaded: false,
  });

  // Avoid re-fetching on every sub-degree GPS jitter — round to ~1km.
  const locKey = coords ? `${coords.lat.toFixed(2)},${coords.lng.toFixed(2)}` : 'none';

  // Latest cart, read inside the fetch without making it a fetch dependency.
  // Keep the ref in sync via an effect (never write a ref during render).
  const cartRef = useRef(cartItems);
  useEffect(() => { cartRef.current = cartItems; }, [cartItems]);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));

    (async () => {
      const args = coords ? { lat: coords.lat, lng: coords.lng } : {};
      const { ok, products } = await fetchAvailableProducts(args);
      if (cancelled) return;

      // A failed request must not flash the empty state or wipe the cart —
      // keep whatever we last had and just clear the loading flag.
      if (!ok) {
        setState((s) => ({ ...s, loading: false }));
        return;
      }

      const availableSlugs = new Set(products.map((p) => p.category));
      setState({ products, availableSlugs, loading: false, loaded: true });

      // Cart cleanup: drop items whose product is no longer available
      // (vendor went offline / out of range). Only ever prunes — never adds.
      //
      // Guard: an empty catalog means "no vendor online / availability unknown"
      // (e.g. the location-aware fetch returned nothing), NOT "every cart item
      // is gone". Pruning against an empty list would silently wipe the whole
      // cart — and persist that empty cart to localStorage — the moment no
      // vendors are online, which is exactly what was happening on the
      // checkout→login redirect. So only validate when we actually have a
      // populated catalog to check against.
      if (products.length > 0) {
        const availableIds = new Set(products.map((p) => String(p.id)));
        const current = cartRef.current || [];
        const kept = current.filter((it) => availableIds.has(String(it.productId)));
        if (kept.length !== current.length) dispatch(setCartItems(kept));
      }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locKey, refreshKey]);

  return (
    <AvailabilityContext.Provider value={state}>
      {children}
    </AvailabilityContext.Provider>
  );
}
