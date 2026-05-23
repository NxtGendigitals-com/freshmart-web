'use client';

import { createSlice } from '@reduxjs/toolkit';
import { addServerWishlist, removeServerWishlist } from '@/lib/users';

const KEY = 'fm_wishlist';
const persist = (ids) => { if (typeof window !== 'undefined') localStorage.setItem(KEY, JSON.stringify(ids)); };
const load = () => {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { ids: [], hydrated: false },
  reducers: {
    hydrate(state) { state.ids = load(); state.hydrated = true; },
    toggle(state, { payload }) {
      const idx = state.ids.indexOf(payload);
      if (idx === -1) {
        state.ids.push(payload);
        addServerWishlist(payload).catch(() => {});
      } else {
        state.ids.splice(idx, 1);
        removeServerWishlist(payload).catch(() => {});
      }
      persist(state.ids);
    },
    setAll(state, { payload }) { state.ids = payload || []; persist(state.ids); },
    // Apply a wishlist:toggled socket event without re-firing the API call
    applySocketToggle(state, { payload: { productId, action } }) {
      if (action === 'add' && !state.ids.includes(productId)) {
        state.ids.push(productId);
      } else if (action === 'remove') {
        state.ids = state.ids.filter((id) => id !== productId);
      }
      persist(state.ids);
    },
  },
});

export const { hydrate, toggle, setAll, applySocketToggle } = wishlistSlice.actions;
export const selectWishlistIds = (s) => s.wishlist.ids;
export const isWishlisted = (productId) => (s) => s.wishlist.ids.includes(productId);
export default wishlistSlice.reducer;
