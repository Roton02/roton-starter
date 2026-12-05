'use client';

import { useSyncExternalStore } from 'react';

// Subscribes to a CSS media query. Returns false on the server and during hydration,
// so render the mobile layout by default and let CSS handle the rest.
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    onChange => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
