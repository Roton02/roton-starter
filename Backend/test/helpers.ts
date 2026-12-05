import { spawn, spawnSync, type SpawnSyncReturns } from 'node:child_process';
import path from 'node:path';

export const ROOT = path.resolve(__dirname, '..');
const TSX = path.join(ROOT, 'node_modules', '.bin', 'tsx');

export const TEST_ENV = {
  DATABASE_URL: 'mongodb://localhost:27017/test',
  JWT_ACCESS_SECRET: '0123456789abcdef0123456789abcdef0123',
  NODE_ENV: 'test',
};

// Runs a TypeScript file in a child process with a clean environment.
export const runTs = (script: string, env: Record<string, string> = {}): SpawnSyncReturns<string> =>
  spawnSync(TSX, [script], {
    cwd: ROOT,
    env: { PATH: process.env.PATH ?? '', ...env },
    encoding: 'utf8',
    timeout: 30_000,
  });

// Starts the real server (src/server.ts) on a port and returns a stop function.
export const startServer = (port: number, env: Record<string, string> = {}) => {
  const child = spawn(TSX, ['src/server.ts'], {
    cwd: ROOT,
    env: { PATH: process.env.PATH ?? '', ...TEST_ENV, PORT: String(port), ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', chunk => (output += chunk));
  child.stderr.on('data', chunk => (output += chunk));

  const ready = new Promise<void>((resolve, reject) => {
    const deadline = setTimeout(
      () => reject(new Error(`server did not start:\n${output}`)),
      20_000,
    );
    const poll = setInterval(() => {
      if (output.includes('Server is running')) {
        clearInterval(poll);
        clearTimeout(deadline);
        resolve();
      }
    }, 100);
  });

  const stop = () =>
    new Promise<number | null>(resolve => {
      child.once('exit', code => resolve(code));
      child.kill('SIGTERM');
    });

  return { ready, stop, output: () => output, child };
};
