'use client';

import { createSlice } from '@reduxjs/toolkit';

const KEY = 'fm_lang';

// Customer-facing language preference. Currently switches product/category
// display names to Hindi (`nameHi`) where the backend provides them; the rest
// of the UI chrome stays English. Persisted locally and (on toggle) to the
// backend customer profile via `language`.
const languageSlice = createSlice({
  name: 'language',
  initialState: { lang: 'en', hydrated: false },
  reducers: {
    hydrate(state) {
      if (typeof window === 'undefined') return;
      try {
        const saved = localStorage.getItem(KEY);
        if (saved === 'en' || saved === 'hi') state.lang = saved;
      } catch {}
      state.hydrated = true;
    },
    setLang(state, { payload }) {
      state.lang = payload === 'hi' ? 'hi' : 'en';
      if (typeof window !== 'undefined') {
        try { localStorage.setItem(KEY, state.lang); } catch {}
      }
    },
  },
});

export const { hydrate, setLang } = languageSlice.actions;
export const selectLang = (s) => s.language.lang;
export default languageSlice.reducer;
