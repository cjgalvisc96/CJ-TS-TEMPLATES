import { z } from 'zod';

/** What the form accepts: the same limits as the API. */
export const createDummySchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(200, 'Use 200 characters or fewer'),
  description: z.string().trim(),
});

export type CreateDummyInput = z.infer<typeof createDummySchema>;
