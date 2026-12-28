import { z } from 'zod';

export const dummySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
});

export type Dummy = z.infer<typeof dummySchema>;
