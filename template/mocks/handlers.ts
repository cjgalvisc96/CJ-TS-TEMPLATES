import { HttpResponse, http } from 'msw';
import type { Dummy } from '@/entities/dummy';

/**
 * The API this app expects, in memory. The component tests, the end-to-end tests and `task run`
 * all use these handlers. Each call starts from its own copy of `initial`.
 */
export function createHandlers(initial: Dummy[] = []) {
  let dummies = [...initial];

  return [
    http.get('*/api/v1/dummies', ({ request }) => {
      const params = new URL(request.url).searchParams;
      const limit = Number(params.get('limit') ?? 20);
      const offset = Number(params.get('offset') ?? 0);
      const items = dummies.slice(offset, offset + limit);
      return HttpResponse.json({ items, total: dummies.length, limit, offset });
    }),

    http.post('*/api/v1/dummies', async ({ request }) => {
      const { name, description = '' } = (await request.json()) as Partial<Dummy>;
      if (!name?.trim()) return error(422, 'A dummy needs a name');
      const dummy = { id: `dummy-${crypto.randomUUID()}`, name: name.trim(), description };
      dummies = [dummy, ...dummies];
      return HttpResponse.json(dummy, { status: 201 });
    }),

    http.delete('*/api/v1/dummies/:id', ({ params }) => {
      const left = dummies.filter((dummy) => dummy.id !== params.id);
      if (left.length === dummies.length) return error(404, `No dummy ${params.id}`);
      dummies = left;
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}

function error(status: number, detail: string) {
  return HttpResponse.json({ detail }, { status });
}

export function createDummies(count: number): Dummy[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `dummy-${index + 1}`,
    name: `Dummy ${index + 1}`,
    description: `Example number ${index + 1}`,
  }));
}
