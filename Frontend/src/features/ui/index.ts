// Public API of the ui feature. Import from '@/features/ui', never from its internals.
export {
  uiReducer,
  setTheme,
  setMobileNavOpen,
  toggleMobileNav,
  selectTheme,
  selectMobileNavOpen,
  type Theme,
  type UiState,
} from './ui-slice';
export { ThemeToggle } from './components/theme-toggle';
export { MobileNavToggle } from './components/mobile-nav-toggle';
export { ThemeSync } from './components/theme-sync';
