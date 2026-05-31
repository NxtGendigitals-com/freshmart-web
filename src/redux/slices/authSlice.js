'use client';

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { setTokens, clearTokens, getRefresh, api } from '@/lib/api';

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_arg, { rejectWithValue }) => {
  try { return await api.get('/api/users/me'); }
  catch (e) { return rejectWithValue(e.message); }
});

export const logoutThunk = createAsyncThunk('auth/logoutThunk', async (_arg, { dispatch }) => {
  // Fire-and-forget; we always clear local state even if the server is down.
  // Send the refresh token so the server can revoke it (blocklist).
  try { await api.post('/api/auth/logout', { refreshToken: getRefresh() }); } catch {}
  dispatch(logout());
});

const USER_KEY = 'fm_user';

const initialState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  hydrated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    hydrate(state) {
      if (typeof window === 'undefined') return;
      try {
        const at = localStorage.getItem('fm_access_token');
        const rt = localStorage.getItem('fm_refresh_token');
        const u  = localStorage.getItem(USER_KEY);
        if (at) state.accessToken  = at;
        if (rt) state.refreshToken = rt;
        if (u)  state.user = JSON.parse(u);
      } catch {}
      state.hydrated = true;
    },
    setCredentials(state, { payload }) {
      const { accessToken, refreshToken, user } = payload || {};
      state.accessToken  = accessToken  || state.accessToken;
      state.refreshToken = refreshToken || state.refreshToken;
      state.user         = user         || state.user;
      setTokens({ accessToken, refreshToken });
      if (typeof window !== 'undefined') {
        if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
        // Mirror the session into a cookie so middleware can route-guard.
        if (accessToken) {
          document.cookie = `fm_session=1; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
        }
      }
    },
    setUser(state, { payload }) {
      state.user = payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem(USER_KEY, JSON.stringify(payload));
      }
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      clearTokens();
      if (typeof window !== 'undefined') {
        localStorage.removeItem(USER_KEY);
        document.cookie = 'fm_session=; path=/; max-age=0; SameSite=Lax';
      }
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchMe.fulfilled, (state, { payload }) => {
      if (!payload) return;
      state.user = payload;
      if (typeof window !== 'undefined') localStorage.setItem(USER_KEY, JSON.stringify(payload));
    });
  },
});

export const { hydrate, setCredentials, setUser, logout } = authSlice.actions;
export const selectIsAuthenticated = (s) => !!s.auth.accessToken;
export const selectUser = (s) => s.auth.user;
export default authSlice.reducer;
