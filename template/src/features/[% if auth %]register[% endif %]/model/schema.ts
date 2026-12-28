import { z } from 'zod';

/** The same limits as the API. Length is what makes a password strong. */
export const registerSchema = z.object({
  email: z.email('Enter a valid email').max(254),
  password: z.string().min(12, 'Use 12 characters or more').max(128, 'Use 128 characters or fewer'),
});
