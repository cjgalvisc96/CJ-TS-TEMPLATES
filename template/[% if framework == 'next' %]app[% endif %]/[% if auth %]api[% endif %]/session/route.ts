import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { userSchema } from '@/entities/user';
import {
  ACCESS_COOKIE,
  ApiError,
  request as callApi,
  clearTokens,
  SessionExpiredError,
  saveTokens,
  tokensSchema,
} from '@/shared/api';

const credentialsSchema = z.object({ email: z.string(), password: z.string() });

/** Who is logged in, or `null`. */
export async function GET(request: NextRequest) {
  if (!request.cookies.has(ACCESS_COOKIE)) return NextResponse.json(null);
  try {
    return NextResponse.json(await callApi(userSchema, '/v1/auth/me'));
  } catch (error) {
    if (!(error instanceof SessionExpiredError)) return toResponse(error);
    const response = NextResponse.json(null);
    clearTokens(response.cookies);
    return response;
  }
}

/** Logs in. The tokens go to cookies, never to the scripts of the page. */
export async function POST(request: NextRequest) {
  const credentials = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!credentials.success) {
    return NextResponse.json({ detail: 'Send an email and a password' }, { status: 422 });
  }
  try {
    const tokens = await callApi(tokensSchema, '/v1/auth/token', {
      method: 'POST',
      body: credentials.data,
      anonymous: true,
    });
    const response = new NextResponse(null, { status: 204 });
    saveTokens(response.cookies, tokens);
    return response;
  } catch (error) {
    return toResponse(error);
  }
}

/** Logs out. The API keeps no sessions, so there is nothing to tell it. */
export function DELETE() {
  const response = new NextResponse(null, { status: 204 });
  clearTokens(response.cookies);
  return response;
}

function toResponse(error: unknown) {
  // Anything else, such as an API that does not answer, is for Next.js to log.
  if (!(error instanceof ApiError)) throw error;
  return NextResponse.json({ detail: error.message }, { status: error.status });
}
