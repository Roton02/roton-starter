'use client';

import type { ReactNode } from 'react';
import { ThemeSync } from '@/features/ui';
import { StoreProvider } from './store-provider';

// Single place for every client-side provider. Add new providers here, not in layouts.
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <ThemeSync />
      {children}
    </StoreProvider>
  );
}
