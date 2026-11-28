// Tests for src/lib/apiKey.js: key generation and hashing.
// These protect the most security-sensitive part of the project.

import { describe, it, expect } from "vitest";
import { generateApiKey, hashApiKey, KEY_PREFIX } from "@/lib/apiKey";

describe("generateApiKey", () => {
  it("creates a key that starts with the kg_live_ prefix", () => {
    const { key } = generateApiKey();
    expect(key.startsWith(KEY_PREFIX)).toBe(true);
  });

  it("returns a hash that matches the key", () => {
    const { key, keyHash } = generateApiKey();
    expect(keyHash).toBe(hashApiKey(key));
  });

  it("creates a different key every time", () => {
    const first = generateApiKey();
    const second = generateApiKey();
    expect(first.key).not.toBe(second.key);
    expect(first.keyHash).not.toBe(second.keyHash);
  });

  it("never exposes the full key in the stored prefix", () => {
    const { key, prefix } = generateApiKey();
    expect(key.startsWith(prefix)).toBe(true);
    expect(prefix.length).toBeLessThan(key.length);
  });
});

describe("hashApiKey", () => {
  it("gives the same hash for the same input", () => {
    expect(hashApiKey("kg_live_abc")).toBe(hashApiKey("kg_live_abc"));
  });

  it("gives different hashes for different inputs", () => {
    expect(hashApiKey("kg_live_abc")).not.toBe(hashApiKey("kg_live_abd"));
  });

  it("produces a 64-character hex string (SHA-256)", () => {
    expect(hashApiKey("anything")).toMatch(/^[a-f0-9]{64}$/);
  });
});