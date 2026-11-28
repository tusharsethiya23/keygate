// Guards the API endpoints. It has two parts:
//
// 1. protect(request): checks the API key (Step 4) and the rate limit (Step 5).
// 2. withApiKey(handler): wraps an endpoint so that, in one place, it:
//      - runs protect() first and rejects bad or over-limit requests
//      - calls the endpoint's own code
//      - adds the X-RateLimit-* headers to the response
//      - logs the request (endpoint and status code) for usage stats
//      - catches unexpected errors and returns a clean 500
//
// Usage in a route file:
//   export const GET = withApiKey(async (request, { apiKey }) => { ... });

import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rateLimit";
import { logUsage } from "@/lib/usage";

export async function protect(request) {
  // 1. Is the key valid?
  const auth = await authenticateApiKey(request);
  if (!auth.ok) return auth;

  // 2. Is the key still within its limit?
  const result = await checkRateLimit(auth.apiKey);
  const headers = rateLimitHeaders(result);

  if (!result.allowed) {
    return {
      ok: false,
      apiKey: auth.apiKey, // so the wrapper can log the rejected request
      response: NextResponse.json(
        {
          error: "Rate limit exceeded",
          limit: result.limit,
          retryAfterSeconds: result.resetSeconds,
        },
        {
          status: 429,
          headers: { ...headers, "Retry-After": String(result.resetSeconds) },
        }
      ),
    };
  }

  return { ok: true, apiKey: auth.apiKey, headers };
}

export function withApiKey(handler) {
  return async function (request, context) {
    const guard = await protect(request);

    // Rejected: bad key (401) or over the limit (429).
    if (!guard.ok) {
      // Only requests with a real key can be logged. A bad key has no owner.
      if (guard.apiKey) {
        await logUsage(guard.apiKey._id, request, guard.response.status);
      }
      return guard.response;
    }

    try {
      // Run the endpoint's own code and give it the verified key.
      const response = await handler(request, { ...context, apiKey: guard.apiKey });

      // Attach the rate limit headers to whatever the endpoint returned.
      for (const [name, value] of Object.entries(guard.headers)) {
        response.headers.set(name, value);
      }

      await logUsage(guard.apiKey._id, request, response.status);
      return response;
    } catch (error) {
      console.error(`${request.method} ${request.nextUrl.pathname} failed:`, error);
      await logUsage(guard.apiKey._id, request, 500);
      return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
  };
}