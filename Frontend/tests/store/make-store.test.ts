import { describe, expect, it } from 'vitest';
import { healthApi } from '@/features/health';
import { makeStore } from '@/store/make-store';
import { setTheme } from '@/features/ui';

describe('makeStore', () => {
  it('creates an independent store per call (no cross-request state)', () => {
    const a = makeStore();
    const b = makeStore();
    a.dispatch(setTheme('dark'));
    expect(a.getState().ui.theme).toBe('dark');
    expect(b.getState().ui.theme).toBe('system');
  });

  it('registers the RTK Query reducer under its reducerPath', () => {
    const store = makeStore();
    expect(store.getState()).toHaveProperty(healthApi.reducerPath);
  });
});
