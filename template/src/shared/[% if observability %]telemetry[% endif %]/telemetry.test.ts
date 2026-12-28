import type { LogRecord } from '@opentelemetry/api';
import { expect, it, vi } from 'vitest';
import { reportFailure, reportVital } from './report';
import { routeOf } from './route-of';

// What the browser really sends is tested in a browser: e2e/telemetry.spec.ts.

it.each([
  ['/', '/'],
  ['/dummies', '/dummies'],
  ['/dummies/dummy-3f2a/lines/7', '/dummies/:id/lines/:id'],
])('names the route of %s', (pathname, route) => {
  expect(routeOf(pathname)).toBe(route);
});

it('reports a web vital with its route', () => {
  const emit = vi.fn<(record: LogRecord) => void>();

  reportVital({ emit, enabled: () => true }, { name: 'LCP', value: 1200, rating: 'good' });

  expect(emit).toHaveBeenCalledWith(
    expect.objectContaining({
      eventName: 'browser.web_vital',
      attributes: { 'web_vital.name': 'LCP', 'web_vital.value': 1200, 'web_vital.rating': 'good', route: '/' },
    }),
  );
});

it('reports an error, whatever was thrown', () => {
  const emit = vi.fn<(record: LogRecord) => void>();
  const logger = { emit, enabled: () => true };

  reportFailure(logger, new TypeError('Broken'));
  reportFailure(logger, 'just text');

  expect(emit.mock.calls.map(([record]) => [record.body, record.attributes?.['exception.type']])).toEqual([
    ['Broken', 'TypeError'],
    ['just text', 'Error'],
  ]);
});
