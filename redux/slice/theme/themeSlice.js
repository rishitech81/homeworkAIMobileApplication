// redux/slice/theme/themeSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  mode: 'light', // or 'dark'
};

const ThemeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setDarkMode(state) {
      state.mode = 'dark';
    },
    setLightMode(state) {
      state.mode = 'light';
    },
    toggleTheme(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
  },
});

export const ThemeActions = ThemeSlice.actions;
export const ThemeReducer = ThemeSlice.reducer;
