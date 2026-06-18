# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Homelabber — "PCPartPicker for the homelab community": plan a homelab rig, see the running cost,
and get buy buttons that deep-link to retailers (Amazon, Newegg, Best Buy, eBay).

**Phase progress:** Phase 0 (scaffold + config) ✅ · DB schema + migration + seed ✅ · Phase 1 (catalog UI + API) ✅ · Phase 2 (build creation + anonymous editing) ✅ · Phase 3 (compatibility warnings) ✅ · Phase 4 (accounts, save, share, copy) ✅ · Phase 5 (polish, affiliate-ready, admin) ✅ · **All phases complete.**

**The design source of truth is the plan file**, not this doc:
`~/.claude/plans/i-m-building-a-web-async-thimble.md` — it holds the full data model, REST API
surface, scope decisions, and the 6-phase build plan. Read it before implementing a feature.

## Commands

```bash
npm run dev          # next dev — but see "Verification" below; do NOT rely on it here
npm run build        # next build (production; static gen hits the DB — proves the data layer)
npm run start        # next start (serve the production build)
npm run lint         # eslint
npm run typecheck    # tsc --noEmit

npm test                              # vitest run (all unit tests)
npm test -- path/to/file.test.ts      # single file
npm test -- -t "name of test"         # single test by name
npm run test:watch                    # vitest watch
npm run test:e2e                      # playwright (builds + serves, then runs e2e/)

# Database (local Postgres via docker compose up -d)
npm run db:generate  # prisma generate  ← REQUIRED after schema changes / fresh install
npm run db:migrate   # prisma migrate dev
npm run db:reset     # prisma migrate reset --force (clean reseed)
npm run db:seed      # prisma db seed (tsx prisma/seed.ts)
npm run db:studio    # prisma studio
```

## Environment gotchas (read these — they will bite you)

- **DB scripts load `.env` automatically.** `prisma.config.ts` imports `dotenv/config`, so all
  `db:*` scripts work without manually sourcing the env. `.env` is gitignored; `.env.example` is
  the template.
- **`prisma generate` / `npm run build` fail until npm install scripts are approved.** The user's
  global `~/.npmrc` sets `allow-scripts=@anthropic-ai/claude-code`, which blocks lifecycle scripts
  for everything else — including `@prisma/engines` (so the client never generates) and `sharp`.
  This is deliberate; don't silently override it. Before generating/building in a fresh install,
  ask the user to run `npm approve-scripts prisma @prisma/engines` (add `sharp` if image
  optimization is needed), then `npm run db:generate`.
- **Don't trust `next dev` for verification.** In this sandbox, long-running dev servers get reaped
  between tool calls. Verify with `npm run build` + a short-lived `npm run start` curl smoke test
  (start with `(... &)` + a bounded poll loop) + `npm test`.
- **Prisma 7, not 6.** `url` is NOT allowed in `schema.prisma`. The connection string lives in
  `prisma.config.ts` (for Migrate/seed); the runtime client connects via a **driver adapter** in
  `lib/db.ts` (`@prisma/adapter-pg`, works for local Docker and Neon over TCP). Seed is configured
  in `prisma.config.ts` `migrations.seed`, not the deprecated package.json `prisma` key.
- **Avoid the `app/app/` route trap.** Do not use an unnamed `(app)` route group that adds no URL
  segment (a prior iteration accidentally produced literal `/app/...` paths). Use explicit segments.

## Architecture

Single full-stack Next.js (App Router) + TypeScript app. Stack: React 19, Tailwind v4,
Prisma 7 + Postgres, Auth.js v5 beta (`next-auth` + `@auth/prisma-adapter`), Zod, Vitest +
Playwright, pino. Import alias `@/* → ./*`. Hosting target: Vercel + Neon.

**Service layer is the architectural rule.** All business logic lives in `lib/services/`. Both
Route Handlers (`app/api/**`) and any Server Actions call services — never put logic in route
handlers or components directly. This keeps the documented REST API and the UI in sync and lets
logic be unit-tested without a server. `lib/validation/` holds pure resource/compatibility
functions; `lib/schemas/` holds shared Zod request/response schemas. `lib/db.ts` is the Prisma
client singleton; `lib/logger.ts` is pino (pretty in dev, JSON otherwise).

**Data model** (`prisma/schema.prisma`): catalog is `Category` → `Subcategory` → `Product`, with
per-retailer `Offer` rows (price + buy URL + condition) so a part can list Amazon/Newegg/eBay/etc.
A `Product` carries free-form `specs` JSON plus a structured `resources` JSON ledger
(`provides`/`consumes` of `powerW`/`rackU`/`driveBays`/`pcieSlots`/`netPorts`). A `Build` has many
`BuildItem`s (product + quantity + chosen offer). Money is Prisma `Decimal` — never float.

**Builds are hybrid-auth.** A `Build` has a shareable `publicId` (in URLs, view-only for
recipients) and a secret `editToken`. Anonymous builds (no `ownerId`) are editable only by holding
the `editToken` (stored client-side in localStorage); signed-in owners edit via session. Sign-in
lets a user claim anonymous builds; recipients of a shared link can view and copy (fork via
`forkedFromId`) but not edit the original.

**Compatibility is computed, not stored** (MVP): a service aggregates `BuildItem × quantity ×
product.resources` and returns `{ issues, summary }` (power vs. PSU, rack U, drive bays, PCIe).
Keep these as pure functions in `lib/validation/` so they're cheap to unit-test.

**shadcn/ui uses `@base-ui/react` (not Radix).** The `asChild` prop does not exist. For
polymorphic link buttons, apply `buttonVariants({ variant, size })` directly to `<Link>` or `<a>`
rather than wrapping them in `<Button asChild>`. `buttonVariants` is exported from
`components/ui/button.tsx`. All other shadcn components follow the same `@base-ui/react` pattern.

**`npm run build` requires `DATABASE_URL` in env.** The build exports static pages that call
the DB at build time. Either have the DB running and `.env` present, or pre-source the env:
`export $(grep -v '^#' .env | grep -v '^$' | xargs) && npm run build`.
