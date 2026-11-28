// Endpoint: GET /api/whoami
// Returns details about the API key that was used for the request.
// withApiKey() handles the key check, rate limit, logging and errors.

import { NextResponse } from "next/server";
import { withApiKey } from "@/lib/protect";

export const GET = withApiKey(async (request, { apiKey }) => {
  return NextResponse.json({
    id: apiKey._id,
    name: apiKey.name,
    prefix: apiKey.prefix,
    rateLimit: apiKey.rateLimit,
    createdAt: apiKey.createdAt,
    lastUsedAt: apiKey.lastUsedAt,
  });
});