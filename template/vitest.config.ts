import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    sequence: { shuffle: true },
    projects: [
      {
        extends: true,
        test: {
          name: 'components',
          include: ['src/**/*.test.{ts,tsx}'],
          environment: 'jsdom',
          setupFiles: ['./tests/setup.ts'],
          testTimeout: 15_000,
        },
      },
      {
        extends: true,
        test: { name: 'architecture', include: ['tests/architecture/**/*.test.ts'] },
      },
    ],
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      // The app layer only wires things together: the end-to-end tests cover it.
      exclude: ['src/app/**', '**/index.ts', '**/*.test.{ts,tsx}'],
      thresholds: { statements: 95, branches: 90, functions: 95, lines: 95 },
    },
  },
});
