// Endpoint: GET /api/whoami
// Returns details about the API key that was used for the request.
// It exists mainly to test authentication, and it is handy for developers
// who want to check that their key works.

import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";

export async function GET(request) {
  try {
    // Check the key first. If it's bad, stop and send the 401 reply.
    const auth = await authenticateApiKey(request);
    if (!auth.ok) return auth.response;

    const { apiKey } = auth;

    return NextResponse.json({
      id: apiKey._id,
      name: apiKey.name,
      prefix: apiKey.prefix,
      rateLimit: apiKey.rateLimit,
      createdAt: apiKey.createdAt,
      lastUsedAt: apiKey.lastUsedAt,
    });
  } catch (error) {
    console.error("GET /api/whoami failed:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}