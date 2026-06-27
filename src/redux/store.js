'use client';

import { configureStore } from '@reduxjs/toolkit';
import auth     from './slices/authSlice';
import cart     from './slices/cartSlice';
import location from './slices/locationSlice';
import wishlist from './slices/wishlistSlice';
import language from './slices/languageSlice';

export const store = configureStore({
  reducer: { auth, cart, location, wishlist, language },
});
