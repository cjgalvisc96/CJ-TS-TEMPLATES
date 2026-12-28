import { type Logger, SeverityNumber } from '@opentelemetry/api';
import type { Metric } from 'web-vitals';
import { routeOf } from './route-of';

// The collector turns both into metrics (observability/otel-collector.yaml).

export function reportVital(
  logger: Logger,
  { name, value, rating }: Pick<Metric, 'name' | 'value' | 'rating'>,
) {
  logger.emit({
    eventName: 'browser.web_vital',
    severityNumber: SeverityNumber.INFO,
    severityText: 'INFO',
    body: `${name} ${rating}`,
    attributes: {
      'web_vital.name': name,
      'web_vital.value': value,
      'web_vital.rating': rating,
      route: routeOf(window.location.pathname),
    },
  });
}

export function reportFailure(logger: Logger, thrown: unknown) {
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));
  logger.emit({
    eventName: 'browser.error',
    severityNumber: SeverityNumber.ERROR,
    severityText: 'ERROR',
    body: error.message,
    attributes: {
      'exception.type': error.name,
      'exception.message': error.message,
      'exception.stacktrace': error.stack ?? '',
      route: routeOf(window.location.pathname),
    },
  });
}
