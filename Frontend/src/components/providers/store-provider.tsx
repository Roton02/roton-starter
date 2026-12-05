'use client';

import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '@/store/make-store';

export function StoreProvider({ children }: { children: ReactNode }) {
  // useState keeps one store for the lifetime of this client tree.
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}
