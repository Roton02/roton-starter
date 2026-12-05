import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { runTs, TEST_ENV } from './helpers';

describe('production error handling', () => {
  it('never leaks internal messages or stacks on 500', () => {
    const result = runTs('test/fixtures/prod-error.ts', { ...TEST_ENV, NODE_ENV: 'production' });
    assert.equal(result.status, 0, result.stderr);
    const line = result.stdout.trim().split('\n').pop() ?? '';
    const { status, body } = JSON.parse(line) as { status: number; body: Record<string, unknown> };
    assert.equal(status, 500);
    assert.equal(body.message, 'Something went wrong!');
    assert.equal(body.errorDetails, undefined);
    assert.doesNotMatch(JSON.stringify(body), /hunter2|stack/);
  });
});
