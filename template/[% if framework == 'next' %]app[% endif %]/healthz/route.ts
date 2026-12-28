/** Whether this server is up. It says nothing about the API, which has its own check. */
export function GET() {
  return new Response('ok');
}
