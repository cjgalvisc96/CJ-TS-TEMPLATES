import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Asks to merge a feature into the only page that uses it. Where a slice belongs is a
    // judgement (see .harness/rules/architecture.md), not a count of its importers.
    rules: { 'fsd/insignificant-slice': 'off' },
  },
]);
