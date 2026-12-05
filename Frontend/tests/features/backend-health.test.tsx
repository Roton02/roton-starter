import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BackendHealth } from '@/features/health';
import { makeStore } from '@/store/make-store';

const renderHealth = () =>
  render(
    <Provider store={makeStore()}>
      <BackendHealth />
    </Provider>,
  );

describe('BackendHealth', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows Connected with the server message when the API responds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'The server is running...' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );

    renderHealth();

    expect(await screen.findByText('Connected')).toBeInTheDocument();
    expect(screen.getByText('The server is running...')).toBeInTheDocument();
  });

  it('shows Offline when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    renderHealth();

    expect(await screen.findByText('Offline')).toBeInTheDocument();
  });

  it('retries when "Check again" is pressed', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'back online' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    renderHealth();
    expect(await screen.findByText('Offline')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Check again' }));
    await waitFor(() => expect(screen.getByText('Connected')).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
