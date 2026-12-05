import { describe, expect, it } from 'vitest';
import {
  selectMobileNavOpen,
  selectTheme,
  setMobileNavOpen,
  setTheme,
  toggleMobileNav,
  uiReducer,
  type UiState,
} from '@/features/ui';

const initial = uiReducer(undefined, { type: '@@init' });

describe('ui slice', () => {
  it('starts with the system theme and a closed menu', () => {
    expect(initial).toEqual({ theme: 'system', mobileNavOpen: false });
  });

  it('sets the theme', () => {
    expect(uiReducer(initial, setTheme('dark')).theme).toBe('dark');
    expect(uiReducer(initial, setTheme('light')).theme).toBe('light');
  });

  it('toggles and sets the mobile menu', () => {
    const open = uiReducer(initial, toggleMobileNav());
    expect(open.mobileNavOpen).toBe(true);
    expect(uiReducer(open, toggleMobileNav()).mobileNavOpen).toBe(false);
    expect(uiReducer(open, setMobileNavOpen(false)).mobileNavOpen).toBe(false);
  });

  it('exposes selectors over a minimal state shape', () => {
    const state: { ui: UiState } = { ui: { theme: 'dark', mobileNavOpen: true } };
    expect(selectTheme(state)).toBe('dark');
    expect(selectMobileNavOpen(state)).toBe(true);
  });
});
