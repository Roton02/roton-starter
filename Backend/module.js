/**
 * Module generator
 *
 *   npm run generate-module -- product
 *
 * Creates:
 *   src/app/modules/product/product.{validation,service,controller,routes}.ts
 *   prisma/schema/product.prisma           (Prisma model, MongoDB ObjectId id)
 * and registers the routes in src/app/routes/index.ts.
 *
 * Next steps printed at the end: run `npm run pg` (prisma generate), then edit the model and validation.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const MODULES_DIR = path.join(ROOT, 'src', 'app', 'modules');
const SCHEMA_DIR = path.join(ROOT, 'prisma', 'schema');
const ROUTES_FILE = path.join(ROOT, 'src', 'app', 'routes', 'index.ts');

const IMPORT_MARKER = '// @module-imports';
const ROUTE_MARKER = '// @module-routes';

// Names that would collide with existing folders or globals.
const RESERVED = new Set([
  'app',
  'config',
  'shared',
  'utils',
  'middlewares',
  'middleware',
  'routes',
  'errors',
  'interface',
  'builder',
  'modules',
  'prisma',
  'upload',
  'auth',
]);

const fail = message => {
  console.error(`❌ ${message}`);
  process.exit(1);
};

const rawName = process.argv[2];
if (!rawName) {
  fail('Please provide a module name.\nUsage: npm run generate-module -- product');
}

// Lowercase letters and digits only, starting with a letter. This keeps folder, file,
// route and Prisma identifiers safe (no path traversal, no code injection).
const name = rawName.trim().toLowerCase();
if (!/^[a-z][a-z0-9]{1,39}$/.test(name)) {
  fail(
    `Invalid module name "${rawName}". Use 2-40 letters or digits, starting with a letter (e.g. product, blogpost).`,
  );
}
if (RESERVED.has(name)) {
  fail(`"${name}" is a reserved name. Choose another module name.`);
}

const Cap = name.charAt(0).toUpperCase() + name.slice(1); // Prisma model + type names
const plural = word => {
  if (/(s|x|z|ch|sh)$/.test(word)) return `${word}es`;
  if (/[^aeiou]y$/.test(word)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
};
const routePath = `/${plural(name)}`;
const routeVar = `${name}Routes`;

const moduleDir = path.join(MODULES_DIR, name);
const schemaFile = path.join(SCHEMA_DIR, `${name}.prisma`);
const routesFile = ROUTES_FILE;

if (fs.existsSync(moduleDir)) fail(`Module "${name}" already exists at src/app/modules/${name}.`);
if (fs.existsSync(schemaFile))
  fail(`Prisma schema file prisma/schema/${name}.prisma already exists.`);
if (!fs.existsSync(routesFile))
  fail(`Route registry not found at ${path.relative(ROOT, routesFile)}.`);

const routesSource = fs.readFileSync(routesFile, 'utf8');
if (!routesSource.includes(IMPORT_MARKER) || !routesSource.includes(ROUTE_MARKER)) {
  fail(
    `Route markers missing in ${path.relative(ROOT, routesFile)}. Add "${IMPORT_MARKER}" and "${ROUTE_MARKER}" back.`,
  );
}
if (routesSource.includes(`from '../modules/${name}/`)) {
  fail(`Routes for "${name}" are already registered.`);
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

const validationTs = `import { z } from 'zod';

// MongoDB ObjectId: 24 hex characters. Validating it here avoids a database error on bad ids.
const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid id');

// TODO: replace the example fields with the real ones from prisma/schema/${name}.prisma
export const create${Cap}Schema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(200),
    })
    .strict(),
});

export const update${Cap}Schema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().trim().min(1).max(200).optional(),
    })
    .strict()
    .refine(data => Object.keys(data).length > 0, 'Provide at least one field to update'),
});

export const get${Cap}Schema = z.object({
  params: z.object({ id: objectId }),
});

export const list${Cap}sSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const ${name}Validation = {
  create${Cap}Schema,
  update${Cap}Schema,
  get${Cap}Schema,
  list${Cap}sSchema,
};
`;

const serviceTs = `import prisma from '../../utils/prisma';

// Only fields that the validation schema allows reach this layer (see ${name}.validation.ts).
export type Create${Cap}Input = { name: string };
export type Update${Cap}Input = Partial<Create${Cap}Input>;

const create${Cap} = async (data: Create${Cap}Input) => {
  return prisma.${name}.create({ data });
};

const getAll${Cap}s = async (page: number, limit: number) => {
  const skip = (page - 1) * limit;
  const [items, total] = await prisma.$transaction([
    prisma.${name}.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.${name}.count(),
  ]);
  return {
    items,
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
  };
};

const get${Cap}ById = async (id: string) => {
  return prisma.${name}.findUniqueOrThrow({ where: { id } });
};

const update${Cap} = async (id: string, data: Update${Cap}Input) => {
  return prisma.${name}.update({ where: { id }, data });
};

const delete${Cap} = async (id: string) => {
  return prisma.${name}.delete({ where: { id } });
};

export const ${name}Services = {
  create${Cap},
  getAll${Cap}s,
  get${Cap}ById,
  update${Cap},
  delete${Cap},
};
`;

const controllerTs = `import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { ${name}Services } from './${name}.service';

const create${Cap} = catchAsync(async (req: Request, res: Response) => {
  const result = await ${name}Services.create${Cap}(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: '${Cap} created successfully',
    data: result,
  });
});

const getAll${Cap}s = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const { items, meta } = await ${name}Services.getAll${Cap}s(page, limit);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: '${Cap}s retrieved successfully',
    meta,
    data: items,
  });
});

const get${Cap}ById = catchAsync(async (req: Request, res: Response) => {
  const result = await ${name}Services.get${Cap}ById(String(req.params.id));
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: '${Cap} retrieved successfully',
    data: result,
  });
});

const update${Cap} = catchAsync(async (req: Request, res: Response) => {
  const result = await ${name}Services.update${Cap}(String(req.params.id), req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: '${Cap} updated successfully',
    data: result,
  });
});

const delete${Cap} = catchAsync(async (req: Request, res: Response) => {
  await ${name}Services.delete${Cap}(String(req.params.id));
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: '${Cap} deleted successfully',
    data: null,
  });
});

export const ${name}Controllers = {
  create${Cap},
  getAll${Cap}s,
  get${Cap}ById,
  update${Cap},
  delete${Cap},
};
`;

const routesTs = `import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ${name}Controllers } from './${name}.controller';
import { ${name}Validation } from './${name}.validation';

const router = express.Router();

// Every route requires a valid access token by default.
// Use auth('ADMIN') (or another role) to restrict a route further, or remove auth() to make it public.
router.post(
  '/',
  auth(),
  validateRequest(${name}Validation.create${Cap}Schema),
  ${name}Controllers.create${Cap},
);
router.get(
  '/',
  auth(),
  validateRequest(${name}Validation.list${Cap}sSchema),
  ${name}Controllers.getAll${Cap}s,
);
router.get(
  '/:id',
  auth(),
  validateRequest(${name}Validation.get${Cap}Schema),
  ${name}Controllers.get${Cap}ById,
);
router.patch(
  '/:id',
  auth(),
  validateRequest(${name}Validation.update${Cap}Schema),
  ${name}Controllers.update${Cap},
);
router.delete(
  '/:id',
  auth(),
  validateRequest(${name}Validation.get${Cap}Schema),
  ${name}Controllers.delete${Cap},
);

export const ${routeVar} = router;
`;

const prismaModel = `model ${Cap} {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
`;

// ---------------------------------------------------------------------------
// Write (all or nothing)
// ---------------------------------------------------------------------------

const moduleFiles = {
  [`${name}.validation.ts`]: validationTs,
  [`${name}.service.ts`]: serviceTs,
  [`${name}.controller.ts`]: controllerTs,
  [`${name}.routes.ts`]: routesTs,
};

const originalRoutes = routesSource;
let createdDir = false;

try {
  fs.mkdirSync(moduleDir, { recursive: true });
  createdDir = true;
  for (const [file, content] of Object.entries(moduleFiles)) {
    fs.writeFileSync(path.join(moduleDir, file), content, { flag: 'wx' });
  }
  fs.writeFileSync(schemaFile, prismaModel, { flag: 'wx' });

  const importLine = `import { ${routeVar} } from '../modules/${name}/${name}.routes';`;
  const routeLine = `  { path: '${routePath}', route: ${routeVar} },`;
  const updatedRoutes = originalRoutes
    .replace(IMPORT_MARKER, `${IMPORT_MARKER}\n${importLine}`)
    .replace(ROUTE_MARKER, `${ROUTE_MARKER}\n${routeLine}`);
  fs.writeFileSync(routesFile, updatedRoutes);
} catch (error) {
  // Roll back so a failed run does not leave half a module behind.
  if (createdDir) fs.rmSync(moduleDir, { recursive: true, force: true });
  if (fs.existsSync(schemaFile)) fs.rmSync(schemaFile, { force: true });
  fs.writeFileSync(routesFile, originalRoutes);
  fail(`Could not create module "${name}": ${error.message}`);
}

console.log(`✅ ${Cap} module created`);
console.log(`   • src/app/modules/${name}/  (validation, service, controller, routes)`);
console.log(`   • prisma/schema/${name}.prisma`);
console.log(`   • registered at ${routePath} in src/app/routes/index.ts`);
console.log('');
console.log('Next steps:');
console.log('   1. npm run pg          # regenerate the Prisma client');
console.log(`   2. edit prisma/schema/${name}.prisma and ${name}.validation.ts for your fields`);
console.log('   3. npm run build && npm run lint-prettier');
