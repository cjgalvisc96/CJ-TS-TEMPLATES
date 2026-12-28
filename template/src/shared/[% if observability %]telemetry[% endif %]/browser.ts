import { context, propagation, trace } from '@opentelemetry/api';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { DocumentLoadInstrumentation } from '@opentelemetry/instrumentation-document-load';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { BatchLogRecordProcessor, LoggerProvider } from '@opentelemetry/sdk-logs';
import { BatchSpanProcessor, StackContextManager, TracerProvider } from '@opentelemetry/sdk-trace';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';
import { APP_NAME } from '@/shared/config';
import { reportFailure, reportVital } from './report';

// The server of the app forwards /otlp to the collector, as it does with /api: no CORS, nothing
// for the Content-Security-Policy to allow, and no address in the bundle.
const endpoint = () => `${window.location.origin}/otlp`;

export function start() {
  const resource = resourceFromAttributes({ 'service.name': `${APP_NAME}-browser` });

  const tracerProvider = new TracerProvider({
    resource,
    spanProcessors: [
      new BatchSpanProcessor({
        exporter: new OTLPTraceExporter({ url: `${endpoint()}/v1/traces` }),
      }),
    ],
  });
  trace.setGlobalTracerProvider(tracerProvider);
  // Each request to the API carries the trace, so the spans of the backend join it. That needs both:
  // the manager says which span is active, and the propagator writes it in the headers.
  context.setGlobalContextManager(new StackContextManager().enable());
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  registerInstrumentations({
    instrumentations: [
      new DocumentLoadInstrumentation(),
      new FetchInstrumentation({ ignoreUrls: [/\/otlp\//] }),
    ],
  });

  const loggerProvider = new LoggerProvider({
    resource,
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({ url: `${endpoint()}/v1/logs` }),
      }),
    ],
  });
  const logger = loggerProvider.getLogger('browser');
  window.addEventListener('error', (event) => reportFailure(logger, event.error ?? event.message));
  window.addEventListener('unhandledrejection', (event) => reportFailure(logger, event.reason));
  for (const onVital of [onCLS, onFCP, onINP, onLCP, onTTFB]) {
    onVital((metric) => reportVital(logger, metric));
  }

  // The last moment when a page can still send something. The vitals above report then, too.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    void tracerProvider.forceFlush();
    void loggerProvider.forceFlush();
  });
}
