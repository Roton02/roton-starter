'use client';

import { useEffect } from 'react';
import { storage } from '@/lib/storage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectTheme, setTheme, type Theme } from '../ui-slice';

const STORAGE_KEY = 'theme';
const isTheme = (value: string | null): value is Theme =>
  value === 'light' || value === 'dark' || value === 'system';

// Keeps Redux, localStorage and the <html data-theme> attribute in step.
// The inline script in the root layout applies the stored theme before first paint.
export function ThemeSync() {
  const theme = useAppSelector(selectTheme);
  const dispatch = useAppDispatch();

  // Hydrate once from storage.
  useEffect(() => {
    const stored = storage.get(STORAGE_KEY);
    if (isTheme(stored)) dispatch(setTheme(stored));
  }, [dispatch]);

  // Reflect the choice in the DOM and persist it.
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = theme;
    }
    storage.set(STORAGE_KEY, theme);
  }, [theme]);

  return null;
}
