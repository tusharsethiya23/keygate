// Helpers for creating and hashing API keys.
// The real key is shown to the user exactly once, when it is created.
// In the database we only store its SHA-256 hash, so even if the database
// leaks, nobody can recover working keys from it.
// (SHA-256 is fine here because keys are long random strings. Slow hashes
// like bcrypt are only needed for short, guessable passwords.)

import { randomBytes, createHash } from "node:crypto";

export const KEY_PREFIX = "kg_live_";

// Creates a new random key and returns everything we need to save it.
export function generateApiKey() {
  // 24 random bytes = 48 hex characters, far too many to guess.
  const secret = randomBytes(24).toString("hex");
  const key = `${KEY_PREFIX}${secret}`;

  return {
    key, // the full key: show to the user once, never store
    prefix: key.slice(0, KEY_PREFIX.length + 6), // e.g. "kg_live_a1b2c3", safe to display later
    keyHash: hashApiKey(key), // what we store in the database
  };
}

// Turns a key into its SHA-256 hash.
// Step 4 uses this to look up an incoming key without storing the key itself.
export function hashApiKey(key) {
  return createHash("sha256").update(key).digest("hex");
}