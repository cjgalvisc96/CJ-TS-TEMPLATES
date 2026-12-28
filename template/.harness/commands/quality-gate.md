# Command: quality-gate

Run the full pre-merge gate. It must pass before any change is merged.

## Run

```bash
task check:all
task test:e2e      # also in CI; run it when a journey, a route or the styles changed
```

## What it checks

| Step | Checks |
|------|--------|
| `task check:linter` | Biome: lint, accessibility, import and class order, format |
| `task check:types` | tsc |
| `task check:deadcode` | Knip: unused files, exports and dependencies |
| `task test:coverage` | the tests and the coverage gate |
| `task check:architecture` | Steiger: layers, slices and public APIs |
| `task check:build` | the production build and its size budget |

## If it fails

- **Lint, types, dead code** → fix the code (`task fix:linter` does part of it); do not relax the
  configuration.
- **Architecture** → the violation is a real boundary break. Move the code or go through `index.ts`.
- **Coverage** → add the missing tests; do not lower the threshold.
- **Size** → find what grew before touching the budget.

Do not merge on a red gate.
