import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom replaces AbortController/AbortSignal with its own classes, but Node's Request (used by
// RTK Query's fetchBaseQuery) only accepts Node's AbortSignal. Tests do not rely on aborting,
// so the signal is dropped before the Request is built. Browsers are unaffected.
const NativeRequest = globalThis.Request;
globalThis.Request = class extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    const rest: RequestInit = { ...init };
    delete rest.signal;
    super(input, rest);
  }
} as typeof Request;

// jsdom does not implement matchMedia. Default to "no match"; tests override when needed.
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  cleanup();
});
