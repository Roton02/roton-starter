import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark' | 'system';

export type UiState = {
  theme: Theme;
  mobileNavOpen: boolean;
};

const initialState: UiState = {
  theme: 'system',
  mobileNavOpen: false,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
    },
    setMobileNavOpen(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload;
    },
    toggleMobileNav(state) {
      state.mobileNavOpen = !state.mobileNavOpen;
    },
  },
});

export const { setTheme, setMobileNavOpen, toggleMobileNav } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;

// Selectors take a minimal state shape, so this file does not import the root store type.
export const selectTheme = (state: { ui: UiState }) => state.ui.theme;
export const selectMobileNavOpen = (state: { ui: UiState }) => state.ui.mobileNavOpen;
