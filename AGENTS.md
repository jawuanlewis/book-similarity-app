# Project Context - `book-similarity-app`

A "find similar books" web tool: search Open Library, pick one or more seed
books, get a ranked list of similar books with cover art, descriptions, and
links to Open Library and Amazon.

## Architecture

pnpm monorepo, two workspaces under `apps/`:

- **apps/api** — Fastify + TypeScript (ESM). Holds all secrets and external
  integrations.
  - `config.ts` — env loading/validation (throws if a key is missing)
  - `openlibrary.ts` — Search, cover URLs, work descriptions. No auth needed.
  - `bigbook.ts` — Big Book API: search (for cross-resolving seed titles to
    Big Book IDs) and `/{id}/similar` (the similarity engine)
  - `similar.ts` — orchestration: seeds → resolve to Big Book IDs → get
    similar → merge/rank → resolve back to Open Library → enrich with
    descriptions → top N
  - `index.ts` — routes: `GET /api/search?q=`, `POST /api/similar`
    (body: `{ seeds: {id,title,authors}[] }`)
- **apps/web** — React + Vite + TypeScript. UI only; talks to the API via `/api`
  (Vite dev proxy → :3001). Warm beige theme in `src/styles.css`.

## Conventions

- pnpm only; Node 20+. API is ESM (`"type": "module"`, NodeNext) — relative
  imports use `.js` extensions.
- Formatting via Prettier (config in `.prettierrc.json`). Run `pnpm format`
  before committing; `pnpm format:check` verifies in CI/locally.
- Husky pre-commit hook (`.husky/pre-commit`) blocks commits unless
  `pnpm format:check` and `pnpm build` both pass.
- Secrets live in `apps/api/.env` (gitignored); `.env.example` is the template.
- Normalized `Book` shape is duplicated in `apps/api/src/openlibrary.ts` and
  `apps/web/src/types.ts` (no shared package yet — keep them in sync).

## Known decisions

- **Search uses Open Library, similarity uses Big Book API.** Open Library is
  free and unlimited — handles all typeahead search volume. Big Book API's
  `/{id}/similar` endpoint is the similarity engine (free tier: 50 req/day).
- **Cross-resolution flow:** seeds come from Open Library with OL IDs. To get
  similar books, we search Big Book API by title+author to get their ID, call
  similar, then resolve results back to Open Library for covers/metadata.
- **Big Book API free tier** is 50 requests/day at 1 req/sec. Each "find
  similar" action for N seeds uses ~2N requests (N resolves + N similar calls).
  Sufficient for dev; paid tier needed for production.
- **No user auth** — Big Book API uses an app-level API key. Open Library
  requires no auth at all.
- **Amazon links** are search URLs (`amazon.com/s?k=...`), not direct product
  links, since we don't have ASINs.
- Seeds capped at 5; results capped at 20. Books that don't resolve from
  Big Book back to Open Library are silently dropped.
- Big Book failures are non-fatal per seed: `findSimilarBooks` returns `[]` on
  any error so one bad seed can't 500 the whole request.

## Deployment

- Frontend and backend deploy as separate projects from this one repo,
  each pointed at its own subdirectory.
- **Fastify must bind `0.0.0.0`** (done in `index.ts`).
- Frontend reaches the backend via `VITE_API_BASE_URL` (unset in dev → Vite
  proxy; set to the deployed backend origin in prod). Backend allows the
  frontend origin via `CORS_ORIGIN`.
