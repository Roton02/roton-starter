import 'server-only';
import { publicEnv } from '@/config/env.public';

export type ApiResult<T> =
  { ok: true; data: T; status: number } | { ok: false; status: number; message: string };

const DEFAULT_TIMEOUT_MS = 8000;

// Server-side client for the backend. Call it from Server Components, Server Actions
// and Route Handlers so the API URL and any tokens never reach the browser.
export const apiFetch = async <T>(
  path: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<ApiResult<T>> => {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...rest } = init;
  const url = `${publicEnv.apiUrl}${path.startsWith('/') ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    const body = (await response.json().catch(() => null)) as {
      message?: string;
      data?: T;
    } | null;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: body?.message ?? `Request failed with status ${response.status}`,
      };
    }

    return {
      ok: true,
      status: response.status,
      data: (body?.data ?? body) as T,
    };
  } catch {
    // Network errors and timeouts. Details are not exposed to the caller.
    return { ok: false, status: 503, message: 'Backend is unreachable' };
  }
};
