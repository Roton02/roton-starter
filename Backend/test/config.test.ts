import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { runTs, TEST_ENV } from './helpers';

// Each case loads the config module in a fresh process, because config reads env at import time.
describe('config validation', () => {
  it('boots with a valid environment', () => {
    const result = runTs('test/fixtures/load-config.ts', TEST_ENV);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /port=5000/);
  });

  it('fails fast when DATABASE_URL is missing', () => {
    const env: Record<string, string> = { ...TEST_ENV };
    delete env.DATABASE_URL;
    const result = runTs('test/fixtures/load-config.ts', env);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /DATABASE_URL/);
  });

  it('rejects a JWT secret shorter than 32 characters', () => {
    const result = runTs('test/fixtures/load-config.ts', {
      ...TEST_ENV,
      JWT_ACCESS_SECRET: 'short',
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /JWT_ACCESS_SECRET/);
  });

  it('parses CORS origins into a clean list', () => {
    const result = runTs('test/fixtures/load-config.ts', {
      ...TEST_ENV,
      CORS_ORIGINS: ' http://a.test , https://b.test ,',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /cors=http:\/\/a\.test,https:\/\/b\.test/);
  });
});
