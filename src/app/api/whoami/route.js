// Endpoint: GET /api/whoami
// Returns details about the API key that was used for the request.
// It is protected: the key is checked and rate limited before anything else.

import { NextResponse } from "next/server";
import { protect } from "@/lib/protect";

export async function GET(request) {
  try {
    // Check the key and the rate limit first. If either fails, stop here.
    const guard = await protect(request);
    if (!guard.ok) return guard.response;

    const { apiKey, headers } = guard;

    return NextResponse.json(
      {
        id: apiKey._id,
        name: apiKey.name,
        prefix: apiKey.prefix,
        rateLimit: apiKey.rateLimit,
        createdAt: apiKey.createdAt,
        lastUsedAt: apiKey.lastUsedAt,
      },
      { headers } // adds the X-RateLimit-* headers to the response
    );
  } catch (error) {
    console.error("GET /api/whoami failed:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}