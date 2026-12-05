# Frontend Starter: Next.js, TypeScript, Tailwind, Redux Toolkit

Next.js 16 App Router, TypeScript (strict), Tailwind CSS 4 with design tokens, Redux Toolkit
with RTK Query, and a feature-based folder structure. It talks to the Express backend in `../Backend`.

## Quick start

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev                  # http://localhost:3000
```

Start the backend first (`cd ../Backend && npm run dev`) to see the live "Connected" status.

## Scripts

| Command                           | What it does                                            |
| --------------------------------- | ------------------------------------------------------- |
| `npm run dev`                     | Dev server                                              |
| `npm run build` / `npm start`     | Production build and server                             |
| `npm run lint`                    | ESLint: Next.js rules plus the architecture rules below |
| `npm run typecheck`               | `tsc --noEmit`                                          |
| `npm run format` / `format:check` | Prettier                                                |
| `npm run audit`                   | Full `npm audit`                                        |
| `npm run audit:prod`              | Production dependencies only                            |
| `npm run audit:high`              | Production audit, fails on high and critical findings   |

## Architecture

```
src/
  app/                       ROUTES ONLY: thin pages, layouts, error/not-found
    layout.tsx               fonts, metadata, theme script, providers, app shell
    page.tsx                 home
    design-system/page.tsx   component showcase
    globals.css              imports the token stylesheet
  components/
    ui/                      design system primitives (Button, Card, Badge, Stack, Grid, Container...)
    layout/                  app shell, header, footer (composes features)
    providers/               AppProviders: the one place to add client providers
  features/                  FEATURE MODULES: state, API, components behind one public index
    ui/                      theme + mobile menu state, ThemeToggle, ThemeSync
    health/                  backend status: RTK Query endpoint, BackendHealth card
  store/                     makeStore, root reducer, typed hooks (useAppDispatch, useAppSelector)
  hooks/                     shared hooks (useMediaQuery)
  lib/                       cn(), storage (safe localStorage), server-side API client
  config/                    site config, breakpoints, public env (zod-validated)
  styles/tokens.css          design tokens: colours, radius, type, containers, breakpoints
```

### Rules

1. **Features are the unit of work.** Add a feature under `src/features/<name>/` with
   `index.ts` as its only public surface. Other code imports `@/features/<name>`, never its
   internals. Lint enforces this.
2. **`components/ui` is a leaf layer.** It holds generic primitives with no business logic.
   It must not import features, store, config or routes. Lint enforces this.
3. **Routes stay thin.** A page composes feature components and UI primitives. It does not
   hold state or fetch data directly.
4. **Redux for client state, RTK Query for client-side server data.** A new store is made per
   provider (`makeStore`), so state is never shared across requests. Register each feature
   reducer in `src/store/root-reducer.ts`, and each API middleware in `make-store.ts`.
5. **Use the typed hooks.** Import `useAppDispatch` and `useAppSelector` from `@/store/hooks`.
6. **Styles come from tokens.** Use semantic classes (`bg-background`, `text-muted-foreground`,
   `border-border`, `text-danger`). Do not hard-code colours. Change a theme in `styles/tokens.css`.
7. **Components own variants with cva.** Compose `className` through `cn()`, which merges
   Tailwind classes safely.

### Responsive system

- **Mobile first.** Base styles target phones, and `sm:`, `md:`, `lg:` add larger layouts.
- **Breakpoints:** `xs` 480, `sm` 640, `md` 768, `lg` 1024, `xl` 1280 (defined in `tokens.css`).
- **Containers:** `<Container size="prose | content | full">` gives a centred page width with
  a responsive gutter.
- **Grid:** `<Grid cols={{ base: 1, md: 2, lg: 3 }}>` for per-breakpoint column counts.
- **Stack:** `<Stack direction gap align wrap>` for consistent spacing.
- **Fluid type:** `text-display` and `text-title` scale smoothly between screen sizes.
- **Behaviour by breakpoint:** `useMediaQuery(mediaUp('md'))` (see `src/config/breakpoints.ts`).
  Use it only when logic depends on the screen size. Prefer CSS classes otherwise.

### Theming

Light is the default. Dark follows the OS when no choice is stored. The user picks
Light, Dark or System in the header. The choice is stored in `localStorage` and applied by an
inline script before first paint, so there is no flash.

## Data flow

- **Browser to backend:** RTK Query (`features/health/health-api.ts`). Caching, loading and
  error states come from the library.
- **Server to backend:** `src/lib/api.ts` (`apiFetch`) for Server Components, Route Handlers
  and Server Actions. It has a timeout and returns a result type, so it never throws.
- **Environment:** `NEXT_PUBLIC_API_URL` is the only variable. It is validated in
  `src/config/env.public.ts`.

## Adding a feature (checklist)

1. `src/features/<name>/` with `<name>-slice.ts` (if it has state), `<name>-api.ts` (if it calls
   the API), and `components/`.
2. `index.ts` exporting only the public API.
3. Register the reducer in `src/store/root-reducer.ts` and API middleware in `make-store.ts`.
4. Use it from a route in `src/app/` or from a layout component.

## Security

- Security headers in `next.config.ts` (`nosniff`, `X-Frame-Options: DENY`, Referrer and
  Permissions policies, COOP, HSTS in production). `poweredByHeader` is off.
- Server-only code imports `server-only`, so it cannot be bundled into the browser.
- Only `NEXT_PUBLIC_*` variables reach the browser.
