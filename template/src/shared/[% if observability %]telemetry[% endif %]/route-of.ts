/** `/orders/42/lines` → `/orders/:id/lines`: one name for each screen, not one for each record. */
export function routeOf(pathname: string) {
  return pathname.replace(/\/[^/]*\d[^/]*/g, '/:id');
}
