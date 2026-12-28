import { useMutation } from '@tanstack/react-query';
import { type Credentials, logIn, userSchema } from '@/entities/user';
import { request } from '@/shared/api';

/** Creates the user and logs them in. */
export function useRegister(onSuccess: () => void) {
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      await request(userSchema, '/v1/auth/register', {
        method: 'POST',
        body: credentials,
        anonymous: true,
      });
      await logIn(credentials);
    },
    onSuccess,
  });
}
