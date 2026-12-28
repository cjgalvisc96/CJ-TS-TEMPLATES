import { setupServer } from 'msw/node';

/** Empty: each test says what the API holds, `server.use(...createHandlers(createDummies(3)))`. */
export const server = setupServer();
