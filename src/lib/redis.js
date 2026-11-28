// Creates the Redis client used for rate limiting.
// We use Upstash, which talks to Redis over HTTPS, so it works on
// serverless hosts like Vercel without keeping a connection open.
// The URL and token come from the .env file.

import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});