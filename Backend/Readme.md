# Backend Starter: Express, TypeScript, Prisma (MongoDB), Zod

A production-minded API starter. It ships with security defaults and a generator that
creates a complete CRUD module in one command.

## Quick start

```bash
npm install            # also runs `prisma generate`
cp .env.example .env   # then fill in DATABASE_URL and JWT_ACCESS_SECRET
npm run dev            # http://localhost:5000
```

The server refuses to start if the environment is invalid (missing `DATABASE_URL`, or a
`JWT_ACCESS_SECRET` shorter than 32 characters).

## Scripts

| Command                                   | What it does                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| `npm run dev`                             | Dev server with auto reload (tsx)                                               |
| `npm run build`                           | `prisma generate` + TypeScript compile to `dist/`                               |
| `npm start`                               | Run the compiled server (`dist/server.js`)                                      |
| `npm run generate-module -- <name>`       | Create a new CRUD module (see below)                                            |
| `npm run pg`                              | Regenerate the Prisma client after schema changes                               |
| `npm run pm`                              | Push the Prisma schema to MongoDB (`prisma db push`; MongoDB has no migrations) |
| `npm run lint:check` / `lint:fix`         | ESLint (flat config in `eslint.config.mjs`)                                     |
| `npm run prettier:check` / `prettier:fix` | Formatting check / fix                                                          |
| `npm run lint-prettier`                   | Lint and format check together                                                  |
| `npm run typecheck`                       | `tsc --noEmit`                                                                  |
| `npm run audit`                           | Full `npm audit` (dev and prod dependencies)                                    |
| `npm run audit:prod`                      | `npm audit` for production dependencies only                                    |
| `npm run audit:high`                      | Production audit, fails on high and critical findings                           |

## Generate a module

```bash
npm run generate-module -- product
```

This creates:

```
src/app/modules/product/
  product.validation.ts   zod schemas (body, query, params)
  product.service.ts      Prisma queries
  product.controller.ts   request handlers (catchAsync + sendResponse)
  product.routes.ts       routes, protected with auth() by default
prisma/schema/product.prisma   Prisma model (MongoDB ObjectId id)
```

It also registers `/products` in `src/app/routes/index.ts`. Module names must be lowercase
letters or digits (2 to 40 characters, starting with a letter). Reserved names such as
`utils` or `routes` are rejected. A failed run is rolled back.

After generating:

1. `npm run pg`, to regenerate the Prisma client
2. Replace the example `name` field in `prisma/schema/product.prisma` and `product.validation.ts`
3. `npm run build`

Routes are protected by default. Use `auth('ADMIN')` to restrict a route by role, or remove
`auth()` to make it public.

## Project layout

```
src/
  app.ts                 Express setup: helmet, CORS allow-list, rate limit, body limit
  server.ts              HTTP server, graceful shutdown
  config/index.ts        Env validation (zod), fails fast on bad config
  app/
    routes/index.ts      Module registry (generator edits this)
    modules/             Feature modules
    middlewares/         auth, validateRequest, globalErrorHandler
    errors/              AppError, zod error mapping
    utils/               prisma client, sendResponse, catchAsync, JWT, mail, Stripe, uploads
    builder/             QueryBuilder (search, filter, sort, paginate, fields)
prisma/schema/           Prisma schema files (multi-file schema)
```

## Security defaults

- **Helmet** security headers, `x-powered-by` disabled.
- **CORS** allow-list from `CORS_ORIGINS`. No hardcoded origins.
- **Rate limiting** on `/api/v1` (`RATE_LIMIT_MAX` per `RATE_LIMIT_WINDOW_MS`).
- **Body size limit** (`BODY_LIMIT`).
- **JWT** verified with a pinned `HS256` algorithm. Secrets must be at least 32 characters.
- **Strict validation.** Module schemas reject unknown fields and validate ObjectIds.
- **Error handler** never leaks stacks or internal messages in production.
- **Graceful shutdown** on `SIGTERM`/`SIGINT`, with Prisma disconnect.
- **Secrets** come only from environment variables. `.env` is git-ignored.

## Deployment

`vercel.json` routes all requests to `dist/server.js`. Set the environment variables in the
hosting dashboard. Set `TRUST_PROXY` when the app is behind a proxy.

## Technology

- MongoDB with Prisma ORM (provider `mongodb`)
- Express 4, TypeScript (strict)
- Zod 4 for validation
- JWT (jsonwebtoken), Helmet, express-rate-limit
- Nodemailer, Stripe, AWS S3 SDK (DigitalOcean Spaces) helpers
