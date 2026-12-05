// localStorage wrapper. Storage can be blocked (private mode, disabled cookies), so every
// call is guarded and failures fall back silently.
export const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignored: the app keeps working without persistence.
    }
  },
};
