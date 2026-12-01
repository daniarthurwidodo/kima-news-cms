<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Architecture: feature based (required)

```
app/                 routes only: pages and app/api/v1/** handlers
features/<feature>/  models/ data/ services/ lib/ hooks/ components/ screens/ (add only what the feature needs)
shared/              lib/ data/ hooks/ models/ components/ components/ui/ (shadcn) screens/
```

- Layers inside a feature: data → services → hooks → components → screens. Route handlers call services only.
- `shared/` never imports from `features/` or `app/` (enforced by ESLint). Features don't import each other's internals; compose them in `app/`.
- Import across folders with `@/…`; use `./` only within the same folder.
- Log through `@/shared/lib/logger` (pino). No `console`. See `../docs/specs/10-logging.md`.

## Test-driven development (required)

Every change to behaviour follows red → green → refactor:

1. **Red** — write or update a test that describes the new behaviour (or reproduces the bug). Run it and confirm it fails for the expected reason.
2. **Green** — write the minimum code to make it pass.
3. **Refactor** — clean up with tests still green.

Rules:
- No production code without a failing test first. Bug fixes start with a test that reproduces the bug.
- Tests live next to the code they cover as `*.test.ts` / `*.test.tsx`.
- Mock the layer below, not the unit under test (screens mock hooks, hooks mock data, services mock repositories).
- Run `npm test` (Vitest) and `npx tsc --noEmit` before declaring a task done; both must pass.
