import './setup-env';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { createServer, type Server } from 'node:http';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import app from '../src/app';
import config from '../src/config';
import auth from '../src/app/middlewares/auth';
import globalErrorHandler from '../src/app/middlewares/globalErrorHandler';
import validateRequest from '../src/app/middlewares/validateRequest';
import { z } from 'zod';
import AppError from '../src/app/errors/AppError';

let server: Server;
let base: string;

// No feature modules are registered in the starter, so auth tests use a probe route
// that is protected the same way generated module routes are.
const protectedProbe = express();
protectedProbe.get('/protected', auth(), (_req, res) => {
  res.json({ ok: true });
});
protectedProbe.use(globalErrorHandler);
let protectedServer: Server;
let protectedBase: string;

before(async () => {
  server = createServer(app).listen(0);
  await once(server, 'listening');
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  protectedServer = createServer(protectedProbe).listen(0);
  await once(protectedServer, 'listening');
  protectedBase = `http://127.0.0.1:${(protectedServer.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
  await new Promise<void>(resolve => protectedServer.close(() => resolve()));
});

const sign = (
  payload: object,
  secret = config.jwt.access_secret as string,
  alg: 'HS256' | 'HS512' = 'HS256',
) => jwt.sign(payload, secret, { algorithm: alg, expiresIn: '5m' });

describe('HTTP surface', () => {
  it('serves the health root with security headers and no fingerprint', async () => {
    const res = await fetch(`${base}/`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
    assert.ok(res.headers.get('content-security-policy'));
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await fetch(`${base}/does-not-exist`);
    assert.equal(res.status, 404);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, 'API NOT FOUND!');
  });

  it('answers CORS preflight only for allowed origins', async () => {
    const allowed = config.cors_origins[0];
    const ok = await fetch(`${base}/api/v1/products`, {
      method: 'OPTIONS',
      headers: { Origin: allowed, 'Access-Control-Request-Method': 'GET' },
    });
    assert.equal(ok.headers.get('access-control-allow-origin'), allowed);

    const denied = await fetch(`${base}/api/v1/products`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'GET' },
    });
    assert.equal(denied.headers.get('access-control-allow-origin'), null);
  });

  it('rejects malformed JSON with a 400', async () => {
    const res = await fetch(`${base}/api/v1/products`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${sign({ id: 'u', role: 'USER' })}`,
      },
      body: '{bad',
    });
    assert.equal(res.status, 400);
  });
});

describe('JWT auth', () => {
  it('rejects a request with no token', async () => {
    const res = await fetch(`${protectedBase}/protected`);
    assert.equal(res.status, 401);
  });

  it('rejects a token without the Bearer prefix', async () => {
    const res = await fetch(`${protectedBase}/protected`, {
      headers: { authorization: sign({ id: 'u', role: 'USER' }) },
    });
    assert.equal(res.status, 401);
  });

  it('rejects a token signed with the wrong secret', async () => {
    const res = await fetch(`${protectedBase}/protected`, {
      headers: { authorization: `Bearer ${sign({ id: 'u' }, 'x'.repeat(40))}` },
    });
    assert.equal(res.status, 401);
  });

  it('rejects a token signed with an algorithm other than the pinned HS256', async () => {
    const res = await fetch(`${protectedBase}/protected`, {
      headers: { authorization: `Bearer ${sign({ id: 'u', role: 'USER' }, undefined, 'HS512')}` },
    });
    assert.equal(res.status, 401);
  });

  it('rejects an unsigned "alg: none" token', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(JSON.stringify({ id: 'u', role: 'ADMIN' })).toString('base64url');
    const res = await fetch(`${protectedBase}/protected`, {
      headers: { authorization: `Bearer ${header}.${body}.` },
    });
    assert.equal(res.status, 401);
  });

  it('rejects an expired token', async () => {
    const expired = jwt.sign(
      { id: 'u', role: 'USER', exp: Math.floor(Date.now() / 1000) - 10 },
      config.jwt.access_secret as string,
    );
    const res = await fetch(`${protectedBase}/protected`, {
      headers: { authorization: `Bearer ${expired}` },
    });
    assert.equal(res.status, 401);
    assert.match(((await res.json()) as { message: string }).message, /expired/i);
  });

  it('enforces roles on a protected route', async () => {
    const probe = express();
    probe.get('/admin', auth('ADMIN'), (_req, res) => {
      res.json({ ok: true });
    });
    probe.use(globalErrorHandler);
    const probeServer = createServer(probe).listen(0);
    await once(probeServer, 'listening');
    const url = `http://127.0.0.1:${(probeServer.address() as AddressInfo).port}/admin`;
    try {
      const forbidden = await fetch(url, {
        headers: { authorization: `Bearer ${sign({ id: 'u', role: 'USER' })}` },
      });
      assert.equal(forbidden.status, 403);
      const allowed = await fetch(url, {
        headers: { authorization: `Bearer ${sign({ id: 'a', role: 'ADMIN' })}` },
      });
      assert.equal(allowed.status, 200);
    } finally {
      await new Promise<void>(resolve => probeServer.close(() => resolve()));
    }
  });
});

describe('validation and errors', () => {
  const schema = z.object({
    body: z.object({ name: z.string().min(3) }).strict(),
  });

  const probe = express();
  probe.use(express.json());
  probe.post('/v', validateRequest(schema), (req, res) => {
    res.json({ name: req.body.name });
  });
  probe.get('/boom', () => {
    throw new AppError(418, 'teapot');
  });
  probe.get('/db-down', () => {
    const error = new Error('connect ECONNREFUSED');
    error.name = 'PrismaClientInitializationError';
    throw error;
  });
  probe.get('/crash', () => {
    throw new Error('internal detail');
  });
  probe.use(globalErrorHandler);

  let probeServer: Server;
  let probeBase: string;
  before(async () => {
    probeServer = createServer(probe).listen(0);
    await once(probeServer, 'listening');
    probeBase = `http://127.0.0.1:${(probeServer.address() as AddressInfo).port}`;
  });
  after(() => new Promise<void>(resolve => probeServer.close(() => resolve())));

  it('returns field-level issues for invalid bodies', async () => {
    const res = await fetch(`${probeBase}/v`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'ab', extra: true }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { errorDetails: { issues: { path: string }[] } };
    const paths = body.errorDetails.issues.map(issue => issue.path);
    assert.ok(paths.includes('body.name'));
  });

  it('passes valid bodies through the parsed value', async () => {
    const res = await fetch(`${probeBase}/v`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'valid' }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { name: 'valid' });
  });

  it('maps AppError to its status code', async () => {
    const res = await fetch(`${probeBase}/boom`);
    assert.equal(res.status, 418);
    assert.equal(((await res.json()) as { message: string }).message, 'teapot');
  });

  it('returns 503 when the database is unreachable', async () => {
    const res = await fetch(`${probeBase}/db-down`);
    assert.equal(res.status, 503);
    const body = (await res.json()) as { message: string };
    assert.match(body.message, /unavailable/i);
    assert.doesNotMatch(JSON.stringify(body), /ECONNREFUSED/);
  });

  it('shows internal detail outside production', async () => {
    const res = await fetch(`${probeBase}/crash`);
    assert.equal(res.status, 500);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    // NODE_ENV is "test" here, so the detail is shown. Production is covered in production.test.ts.
    assert.equal(config.isProduction, false);
    assert.equal(body.message, 'internal detail');
  });
});
