'use client';

import { createSlice } from '@reduxjs/toolkit';

const KEY = 'fm_location';

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    coords: null,           // { lat, lng }
    address: null,          // { label, line1, pin, ... }
    serviceable: null,      // true | false | null
    loading: false,
    hydrated: false,
    activeAddressId: null,  // string | null
    productRefreshKey: 0,   // bumped on every vendor:availability socket event
  },
  reducers: {
    // Bump to force product surfaces to re-fetch (a vendor went on/offline).
    bumpProductRefresh(state) { state.productRefreshKey += 1; },
    hydrate(state) {
      if (typeof window === 'undefined') return;
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (saved) {
          state.coords           = saved.coords           ?? state.coords;
          state.address          = saved.address          ?? state.address;
          state.serviceable      = saved.serviceable      ?? state.serviceable;
          state.activeAddressId  = saved.activeAddressId  ?? state.activeAddressId;
        }
      } catch {}
      state.hydrated = true;
    },
    setLocation(state, { payload }) {
      state.coords  = payload.coords  || state.coords;
      state.address = payload.address || state.address;
      if (typeof payload.serviceable === 'boolean') state.serviceable = payload.serviceable;
      // Single source of truth (mirrors the app's one `location` object): whenever
      // coords/address change we reconcile which saved address is active, so the
      // shown address and the delivery target can never drift apart. Callers pass
      // `activeAddressId: <id>` when the location came from a saved address, or
      // `null` for an ad-hoc map pin that isn't in the address book. Omitting the
      // key (e.g. a serviceability-only update) leaves the active address as-is.
      if ('activeAddressId' in payload) state.activeAddressId = payload.activeAddressId ?? null;
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEY, JSON.stringify({
          coords: state.coords, address: state.address, serviceable: state.serviceable,
          activeAddressId: state.activeAddressId,
        }));
      }
    },
    setActiveAddressId(state, { payload }) {
      state.activeAddressId = payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEY, JSON.stringify({
          coords: state.coords, address: state.address, serviceable: state.serviceable,
          activeAddressId: payload,
        }));
      }
    },
    setLoading(state, { payload }) { state.loading = !!payload; },
  },
});

export const { hydrate, setLocation, setActiveAddressId, setLoading, bumpProductRefresh } = locationSlice.actions;
export default locationSlice.reducer;
