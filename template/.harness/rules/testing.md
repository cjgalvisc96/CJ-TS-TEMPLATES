# Rule: Testing

Enforced via `task test:coverage` (part of `task check:all`) and `task test:e2e`.

## Coverage gate

Statements, functions and lines **≥ 95 %**, branches **≥ 90 %** (`vitest.config.ts`). Do not lower a
threshold or exclude a file to pass.

## Test tiers

- **Component and unit** (`src/**/*.test.tsx`, next to the code) — the bulk. Render the component
  as the page does and act as a user would. Vitest, Testing Library, and MSW for the API.
- **End to end** (`e2e/`) — few: the main journeys in a real browser on the production build, plus
  accessibility (axe) and console errors. Playwright.
- **Architecture** (`tests/architecture/`) — the harness: every task, link and skill it names must
  exist. The layers are checked by Steiger.

## How

- Find elements by role and accessible name, as a user does; no test ids, no class names.
- Test what the user sees, not state, props or how many times something rendered.
- Do not mock modules or `fetch`. Say what the API holds —
  `server.use(...createHandlers(createDummies(3)))` — or override one answer with `http.get(...)`.
  A request without a handler fails the test.
- `mocks/handlers.ts` is the API this app expects. When the real API changes, change it there first.
- Tests run in random order, and end-to-end tests in parallel on one mock API: never depend on
  another test or on a total count.

## When adding code

A new feature ships with its happy path, its validation and its API failure; a new page with its
loading, empty and error states. Both go in the same change as the code.
