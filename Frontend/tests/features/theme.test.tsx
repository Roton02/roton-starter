import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { ThemeSync, ThemeToggle } from '@/features/ui';
import { makeStore } from '@/store/make-store';

const renderWithStore = (store = makeStore()) =>
  render(
    <Provider store={store}>
      <ThemeSync />
      <ThemeToggle />
    </Provider>,
  );

describe('theme feature', () => {
  it('switches theme from the toggle, updates the DOM and persists the choice', async () => {
    const store = makeStore();
    renderWithStore(store);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Dark' }));

    expect(store.getState().ui.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('removes the data-theme attribute for System so the OS preference applies', async () => {
    const store = makeStore();
    renderWithStore(store);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Light' }));
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'System' }));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem('theme')).toBe('system');
  });

  it('restores a stored theme on mount', async () => {
    localStorage.setItem('theme', 'dark');
    const store = makeStore();
    renderWithStore(store);

    await waitFor(() => expect(store.getState().ui.theme).toBe('dark'));
  });

  it('ignores an invalid stored value', async () => {
    localStorage.setItem('theme', 'purple');
    const store = makeStore();
    await act(async () => {
      renderWithStore(store);
    });
    expect(store.getState().ui.theme).toBe('system');
  });
});
