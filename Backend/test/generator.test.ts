import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { after, before, describe, it } from 'node:test';
import { ROOT } from './helpers';

// The generator writes into the project, so every case runs in a throwaway copy of its inputs.
let sandbox: string;
const gen = (...args: string[]) =>
  spawnSync(process.execPath, [path.join(sandbox, 'module.js'), ...args], {
    cwd: sandbox,
    encoding: 'utf8',
  });

before(() => {
  sandbox = mkdtempSync(path.join(tmpdir(), 'gen-test-'));
  cpSync(path.join(ROOT, 'module.js'), path.join(sandbox, 'module.js'));
  mkdirSync(path.join(sandbox, 'src/app/modules'), { recursive: true });
  mkdirSync(path.join(sandbox, 'src/app/routes'), { recursive: true });
  mkdirSync(path.join(sandbox, 'prisma/schema'), { recursive: true });
  cpSync(path.join(ROOT, 'src/app/routes/index.ts'), path.join(sandbox, 'src/app/routes/index.ts'));
});

after(() => rmSync(sandbox, { recursive: true, force: true }));

describe('module generator', () => {
  it('rejects path traversal and invalid names', () => {
    for (const name of ['../evil', 'a/b', 'Bad Name', '1abc', 'x']) {
      const result = gen(name);
      assert.notEqual(result.status, 0, `"${name}" should be rejected`);
      assert.match(result.stderr, /Invalid module name/);
    }
    assert.equal(existsSync(path.join(sandbox, 'src/app/evil')), false);
  });

  it('rejects reserved names', () => {
    const result = gen('utils');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /reserved/);
  });

  it('creates a complete module, registers its route and writes the Prisma model', () => {
    const result = gen('category');
    assert.equal(result.status, 0, result.stderr);

    const dir = path.join(sandbox, 'src/app/modules/category');
    for (const file of [
      'category.validation.ts',
      'category.service.ts',
      'category.controller.ts',
      'category.routes.ts',
    ]) {
      assert.ok(existsSync(path.join(dir, file)), `${file} missing`);
    }
    const schema = readFileSync(path.join(sandbox, 'prisma/schema/category.prisma'), 'utf8');
    assert.match(schema, /model Category \{/);
    assert.match(schema, /@db\.ObjectId/);

    const routes = readFileSync(path.join(sandbox, 'src/app/routes/index.ts'), 'utf8');
    assert.match(
      routes,
      /import \{ categoryRoutes \} from '\.\.\/modules\/category\/category\.routes';/,
    );
    // Plural rule: "category" -> "categories".
    assert.match(routes, /\{ path: '\/categories', route: categoryRoutes \}/);

    const service = readFileSync(path.join(dir, 'category.service.ts'), 'utf8');
    assert.match(service, /from '\.\.\/\.\.\/utils\/prisma'/);
    assert.doesNotMatch(service, /new PrismaClient/);

    const controller = readFileSync(path.join(dir, 'category.controller.ts'), 'utf8');
    assert.match(controller, /from '\.\.\/\.\.\/utils\/sendResponse'/);
    assert.match(controller, /from '\.\.\/\.\.\/utils\/catchAsync'/);
  });

  it('refuses to overwrite an existing module', () => {
    const result = gen('category');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /already exists/);
  });

  it('leaves the route registry unchanged when generation fails', () => {
    writeFileSync(path.join(sandbox, 'prisma/schema/orphan.prisma'), '// existing schema');
    const before = readFileSync(path.join(sandbox, 'src/app/routes/index.ts'), 'utf8');
    const result = gen('orphan');
    assert.notEqual(result.status, 0);
    assert.equal(readFileSync(path.join(sandbox, 'src/app/routes/index.ts'), 'utf8'), before);
    assert.equal(existsSync(path.join(sandbox, 'src/app/modules/orphan')), false);
  });
});
