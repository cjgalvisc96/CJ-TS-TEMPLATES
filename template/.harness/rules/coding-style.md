# Rule: Coding Style

Enforced by `task check:all` (Biome, tsc, Knip). Style is checked, not optional.

## TypeScript

- `strict`, plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. No `any`, and no `as`
  to silence an error: narrow the value, or parse it with zod where it enters the app.
- Infer types from schemas (`z.infer`) instead of writing both.
- Named exports only, except where the framework asks for a default.

## Naming

- Files and folders: `kebab-case`. Components and types: `PascalCase`. Hooks: `useSomething`.
- A feature is named after the action (`create-dummy`), an entity after the thing (`dummy`).

## React

- Function components with typed props. Derive during render; an effect is only for synchronising
  with something outside React — never for fetching or for reacting to a prop.
- React Compiler memoises. Do not write `useMemo`, `useCallback` or `memo` by hand.
- Every request has its loading, error and empty state.

## Styling

- Tailwind classes, with the tokens of `src/app/styles.css` (`bg-surface`, `text-muted`), never raw
  colours: that is what makes dark mode work.
- Variants of a component go through `cva`; components that accept `className` merge it with `cn`.

## Accessibility

- The right HTML element first: `button`, `a`, `dialog`, `label`. ARIA only when no element does it.
- Every field has a label and announces its error; everything works with the keyboard.

## Design principles

| Principle | What it means here |
|---|---|
| **KISS** | The simplest arrangement that meets today's requirement. |
| **YAGNI** | Nothing for a hypothetical future: no unused prop, variant, option or slice. |
| **DRY** | One source of truth for a rule or a value — but three similar lines are better than a wrong abstraction. |
| **Low coupling** | Slices know each other only through their `index.ts`, and only downwards. |
| **High cohesion** | What changes together lives together: the component, its request and its schema in one slice. |
| **Legibility** | Intention-revealing names, short components, comments only for the *why*. |

Overengineering is a **defect**. Before adding an abstraction or a dependency, check that it removes
duplication or coupling that exists **today**, that the code reads better with it, and that nothing
already in the project or the platform does the job. If any answer is no, do not add it.
