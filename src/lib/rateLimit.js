// Fixed-window rate limiter backed by Redis.
//
// Time is split into 60-second windows. For each key and window we keep a
// counter in Redis: every request adds 1, and when the counter goes above
// the key's limit, the request is rejected. The counter expires by itself,
// so Redis cleans up after us.
//
// Tradeoff: a fixed window allows a short burst at a window edge (for
// example 60 requests at 12:00:59 and 60 more at 12:01:00). A sliding
// window fixes that, at the cost of more complexity.

import { redis } from "@/lib/redis";

const WINDOW_SECONDS = 60;

export async function checkRateLimit(apiKey) {
  const limit = apiKey.rateLimit;

  // Work out which 60-second window we are in, and how long until it ends.
  const now = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(now / WINDOW_SECONDS) * WINDOW_SECONDS;
  const resetSeconds = windowStart + WINDOW_SECONDS - now;

  // One counter per key per window, e.g. "ratelimit:6749c1f2...:1764300000"
  const redisKey = `ratelimit:${apiKey._id}:${windowStart}`;

  try {
    // Add 1 to the counter and set its expiry in a single round trip.
    const pipeline = redis.pipeline();
    pipeline.incr(redisKey);
    pipeline.expire(redisKey, WINDOW_SECONDS);
    const [count] = await pipeline.exec();

    return {
      allowed: count <= limit,
      limit,
      remaining: Math.max(0, limit - count),
      resetSeconds,
    };
  } catch (error) {
    // If Redis is down we let the request through instead of taking the
    // whole API down with it ("fail open"). A stricter service might
    // choose to block instead.
    console.error("Rate limiter failed, allowing request:", error);
    return { allowed: true, limit, remaining: limit, resetSeconds };
  }
}

// Turns a rate limit result into standard response headers,
// so developers can see their usage on every response.
export function rateLimitHeaders(result) {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetSeconds), // seconds until the window resets
  };
}