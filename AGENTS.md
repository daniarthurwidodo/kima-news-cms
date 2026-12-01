<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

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
