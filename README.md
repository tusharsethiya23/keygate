# KeyGate

A small public Quotes API with **API key authentication, per-key rate limiting and usage analytics**.
Built with Next.js (JavaScript), MongoDB and Redis.

**Live demo:** https://YOUR-APP.vercel.app

## Features

- **API key management:** keys are generated with a secure random generator, shown once, and stored only as SHA-256 hashes
- **Authentication:** every protected endpoint checks the `x-api-key` header (or `Authorization: Bearer`)
- **Rate limiting:** per-key requests per minute, tracked in Redis, with `429 Too Many Requests` and `X-RateLimit-*` headers
- **Usage analytics:** every request is logged, and `GET /api/usage` returns totals per day, endpoint and status code
- **Input validation** with Zod and consistent JSON error responses
- **Unit tests** with Vitest

## Tech stack

Next.js (App Router), MongoDB + Mongoose, Upstash Redis, Zod, Vitest

## API reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/keys` | Create an API key (no auth). Body: `{ "name", "email" }` |
| GET | `/api/whoami` | Details about the key you are using |
| GET | `/api/v1/quotes` | List quotes. Query: `page`, `limit` (1-20), `tag`, `author` |
| GET | `/api/v1/quotes/random` | One random quote |
| GET | `/api/v1/quotes/:id` | One quote by id |
| GET | `/api/usage` | Your usage stats. Query: `days` (1-30) |
| GET | `/api/health` | Database health check (no auth) |

### Quick start

```bash
# 1. Create a key (the full key is shown only once)
curl -X POST https://YOUR-APP.vercel.app/api/keys \
  -H "Content-Type: application/json" \
  -d '{"name": "My app", "email": "me@example.com"}'

# 2. Use it
curl https://YOUR-APP.vercel.app/api/v1/quotes/random \
  -H "x-api-key: kg_live_your_key_here"
```

Every response includes `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers.
When the limit is exceeded, the API returns `429` with a `Retry-After` header.

## Design decisions

- **Hashed keys.** Only the SHA-256 hash is stored, so a database leak does not expose working keys. SHA-256 is enough because keys are long random strings, unlike guessable passwords that need slow hashes such as bcrypt.
- **Redis fixed-window rate limiting.** One counter per key per 60-second window, updated with `INCR` + `EXPIRE` in a single round trip. Redis is used instead of the database because counters change on every request and expire on their own.
- **Fail open.** If Redis is unreachable, requests are allowed rather than taking the whole API down. A stricter service could choose to fail closed.
- **One wrapper for cross-cutting concerns.** `withApiKey()` handles authentication, rate limiting, logging and error handling in one place, so each endpoint contains only its own logic.
- **Logging never breaks requests.** Usage logging errors are caught and printed, and logs expire automatically after 30 days (MongoDB TTL index).
- **Serverless-friendly.** The MongoDB connection is cached across invocations, and Upstash Redis uses HTTP instead of persistent connections.

## Run locally

1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/tusharsethiya23/keygate.git
   cd keygate
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   MONGODB_URI="mongodb://127.0.0.1:27017/keygate"
   UPSTASH_REDIS_REST_URL="https://your-database.upstash.io"
   UPSTASH_REDIS_REST_TOKEN="your-token"
   ```
3. Start the dev server: `npm run dev`
4. Run the tests: `npm test`

## Known limitations and future work

- Email ownership is not verified when creating keys (a production service would add email verification or user login)
- Requests with a missing or invalid key are not rate limited (a per-IP limit would close this gap)
- A fixed window allows a short burst at window boundaries; a sliding window would smooth this out
- There is no endpoint to revoke a key yet (revocation is supported in the data model and checked on every request)
- Quotes are stored in a static file; they could move into MongoDB with admin endpoints