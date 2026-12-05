import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { startServer } from './helpers';

// Full process test: real entry point, real rate limiter, graceful shutdown.
describe('server process', () => {
  it('serves requests, rate limits, and shuts down cleanly on SIGTERM', async () => {
    const port = 5100 + Math.floor(Math.random() * 500);
    const srv = startServer(port, { RATE_LIMIT_MAX: '3', RATE_LIMIT_WINDOW_MS: '60000' });
    try {
      await srv.ready;
      const statuses: number[] = [];
      for (let i = 0; i < 4; i++) {
        const res = await fetch(`http://127.0.0.1:${port}/api/v1/ping`);
        statuses.push(res.status);
        await res.body?.cancel();
      }
      // With no modules registered, the first three reach the router (404). The fourth is rate limited (429).
      assert.deepEqual(statuses, [404, 404, 404, 429]);
    } finally {
      const code = await srv.stop();
      assert.equal(code, 0, srv.output());
    }
  });
});
