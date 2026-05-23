'use client';

import { createSlice } from '@reduxjs/toolkit';

const KEY = 'fm_cart';
const persist = (items) => {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
};
const load = () => {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], hydrated: false },
  reducers: {
    hydrate(state) { state.items = load(); state.hydrated = true; },
    addItem(state, { payload }) {
      const existing = state.items.find((i) => i.productId === payload.productId);
      if (existing) existing.qty += payload.qty || 1;
      else state.items.push({ qty: 1, ...payload });
      persist(state.items);
    },
    updateQty(state, { payload }) {
      const item = state.items.find((i) => i.productId === payload.productId);
      if (!item) return;
      item.qty = Math.max(0, payload.qty);
      state.items = state.items.filter((i) => i.qty > 0);
      persist(state.items);
    },
    removeItem(state, { payload }) {
      state.items = state.items.filter((i) => i.productId !== payload);
      persist(state.items);
    },
    clearCart(state) { state.items = []; persist(state.items); },
    setItems(state, { payload }) { state.items = payload; state.hydrated = true; persist(payload); },
  },
});

export const { hydrate, addItem, updateQty, removeItem, clearCart, setItems } = cartSlice.actions;
export const selectCartItems    = (s) => s.cart.items;
export const selectCartCount    = (s) => s.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectCartSubtotal = (s) => s.cart.items.reduce((n, i) => n + i.qty * (i.price || 0), 0);
export default cartSlice.reducer;
