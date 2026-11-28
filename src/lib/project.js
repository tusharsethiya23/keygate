// One function that guards an endpoint: it checks the API key (Step 4)
// and then applies the rate limit (this step).
//
// Endpoints call it first:
//   const guard = await protect(request);
//   if (!guard.ok) return guard.response;
//
// On success it returns { ok: true, apiKey, headers }, where `headers`
// are the X-RateLimit-* headers to attach to the endpoint's response.

import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rateLimit";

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