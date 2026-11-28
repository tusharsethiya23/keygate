// Tests for src/lib/rateLimit.js: the rate limiter.
// We replace the real Redis with a fake one, so these tests run instantly
// and need no internet connection or Upstash account.
// The fake's `exec` returns whatever counter value we choose.

import { describe, it, expect, vi, beforeEach } from "vitest";

// vi.hoisted makes `exec` available inside the vi.mock call below.
const { exec } = vi.hoisted(() => ({ exec: vi.fn() }));

vi.mock("@/lib/redis", () => ({
  redis: {
    pipeline: () => ({ incr: vi.fn(), expire: vi.fn(), exec }),
  },
}));

import { checkRateLimit, rateLimitHeaders } from "@/lib/rateLimit";

const apiKey = { _id: "abc123", rateLimit: 5 };

beforeEach(() => {
  exec.mockReset();
});

describe("checkRateLimit", () => {
  it("allows a request under the limit", async () => {
    exec.mockResolvedValue([3, 1]); // this is the 3rd request in the window
    const result = await checkRateLimit(apiKey);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(2);
  });

  it("allows the last request that fits the limit", async () => {
    exec.mockResolvedValue([5, 1]);
    const result = await checkRateLimit(apiKey);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(0);
  });

  it("blocks a request over the limit", async () => {
    exec.mockResolvedValue([6, 1]);
    const result = await checkRateLimit(apiKey);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("lets requests through when Redis is down (fail open)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // keep test output clean
    exec.mockRejectedValue(new Error("redis down"));
    const result = await checkRateLimit(apiKey);
    expect(result.allowed).toBe(true);
  });
});

describe("rateLimitHeaders", () => {
  it("builds the X-RateLimit headers as strings", () => {
    const headers = rateLimitHeaders({ limit: 60, remaining: 59, resetSeconds: 42 });
    expect(headers).toEqual({
      "X-RateLimit-Limit": "60",
      "X-RateLimit-Remaining": "59",
      "X-RateLimit-Reset": "42",
    });
  });
});