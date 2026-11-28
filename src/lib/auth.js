// Checks the API key on an incoming request.
// Every protected endpoint calls authenticateApiKey(request) first.
//
// It returns one of two things:
//   { ok: true, apiKey }      -> the key is valid, `apiKey` is its database record
//   { ok: false, response }   -> the key is bad, `response` is a ready-made 401 reply
//
// How it works: we hash the key that was sent and look for that hash in the
// database. We never store or compare real keys.

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ApiKey } from "@/models/ApiKey";
import { hashApiKey, KEY_PREFIX } from "@/lib/apiKey";

// Builds the failure result with a 401 Unauthorized response.
function unauthorized(message) {
  return {
    ok: false,
    response: NextResponse.json({ error: message }, { status: 401 }),
  };
}

// Reads the key from the "x-api-key" header, or from
// "Authorization: Bearer <key>" as a second option.
function extractKey(request) {
  const headerKey = request.headers.get("x-api-key");
  if (headerKey) return headerKey.trim();

  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }

  return null;
}

export async function authenticateApiKey(request) {
  // 1. Was a key sent at all?
  const key = extractKey(request);
  if (!key) {
    return unauthorized("Missing API key. Send it in the x-api-key header.");
  }

  // 2. Quick format check, so obviously fake keys never hit the database.
  if (!key.startsWith(KEY_PREFIX)) {
    return unauthorized("Invalid API key");
  }

  // 3. Look up the key by its hash.
  await connectDB();
  const apiKey = await ApiKey.findOne({ keyHash: hashApiKey(key) });
  if (!apiKey) {
    return unauthorized("Invalid API key");
  }

  // 4. Revoked keys are rejected even though they exist.
  if (apiKey.revokedAt) {
    return unauthorized("This API key has been revoked");
  }

  // 5. Remember when the key was last used (shown to the owner later).
  await ApiKey.updateOne({ _id: apiKey._id }, { lastUsedAt: new Date() });

  return { ok: true, apiKey };
}