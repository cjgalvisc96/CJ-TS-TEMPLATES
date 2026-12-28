/** Serves the mock API over HTTP: `task run:mock`. Node.js runs TypeScript as it is. */
import { createServer } from 'node:http';
import { text } from 'node:stream/consumers';
import { getResponse } from 'msw';
import { createDummies, createHandlers } from './handlers.ts';

const port = Number(process.env.PORT ?? 8100);
const handlers = createHandlers(createDummies(12));

async function answer(url: string, method: string, body: string): Promise<Response> {
  if (url === '/health') return Response.json({ status: 'ok' });
  const request = new Request(new URL(url, `http://localhost:${port}`), {
    method,
    ...(body && { body, headers: { 'content-type': 'application/json' } }),
  });
  const response = await getResponse(handlers, request);
  return response ?? Response.json({ detail: `No mock for ${method} ${url}` }, { status: 404 });
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const response = await answer(incoming.url ?? '/', incoming.method ?? 'GET', await text(incoming));
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(await response.text());
  } catch (cause) {
    console.error(cause);
    outgoing.writeHead(500).end();
  }
});

server.listen(port, () => console.log(`Mock API → http://localhost:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(0));
