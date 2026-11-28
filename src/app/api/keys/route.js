// Endpoint: POST /api/keys
// Creates a new API key for a developer.
// Body (JSON): { "name": "My app", "email": "me@example.com" }
// The full key is returned ONCE in this response. We only store its hash,
// so it can never be shown again.

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ApiKey } from "@/models/ApiKey";
import { generateApiKey } from "@/lib/apiKey";
import { createKeySchema } from "@/lib/validators";

// Stops one email from creating unlimited keys.
const MAX_ACTIVE_KEYS_PER_EMAIL = 5;

export async function POST(request) {
  // 1. Read the JSON body (return 400 if it isn't valid JSON).
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  // 2. Validate the input with Zod.
  const parsed = createKeySchema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return NextResponse.json({ error: "Invalid input", details: errors }, { status: 400 });
  }
  const { name, email } = parsed.data;

  try {
    await connectDB();

    // 3. Enforce the per-email key limit (revoked keys don't count).
    const activeKeys = await ApiKey.countDocuments({ ownerEmail: email, revokedAt: null });
    if (activeKeys >= MAX_ACTIVE_KEYS_PER_EMAIL) {
      return NextResponse.json(
        { error: `Limit reached: maximum ${MAX_ACTIVE_KEYS_PER_EMAIL} active keys per email` },
        { status: 403 }
      );
    }

    // 4. Generate the key and save only its hash.
    const { key, prefix, keyHash } = generateApiKey();
    const created = await ApiKey.create({ name, ownerEmail: email, prefix, keyHash });

    // 5. Return the full key one time, with a reminder to save it.
    return NextResponse.json(
      {
        id: created._id,
        name: created.name,
        prefix: created.prefix,
        rateLimit: created.rateLimit,
        createdAt: created.createdAt,
        key,
        warning: "Save this key now. For security, it will never be shown again.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/keys failed:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}