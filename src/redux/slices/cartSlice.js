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
    // Weight-aware add (mirrors the mobile app): each product sits in the cart
    // once with a chosen `weight` { label, multiplier }. Re-adding updates the
    // chosen weight rather than stacking integer quantities.
    addItem(state, { payload }) {
      const existing = state.items.find((i) => i.productId === payload.productId);
      if (existing) {
        Object.assign(existing, payload);
        if (!existing.qty) existing.qty = 1;
      } else {
        state.items.push({ qty: 1, ...payload });
      }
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
// A line's effective quantity is its weight multiplier (kg); falls back to the
// legacy integer `qty` for any pre-existing cart entries without a weight.
export const lineQty = (i) => i.weight?.multiplier ?? i.qty ?? 1;

export const selectCartItems    = (s) => s.cart.items;
export const selectCartCount    = (s) => s.cart.items.length;
export const selectCartSubtotal = (s) => Math.round(s.cart.items.reduce((n, i) => n + lineQty(i) * (i.price || 0), 0));
export default cartSlice.reducer;
