// Endpoint: GET /api/v1/quotes
// Returns a paginated list of quotes. Needs a valid API key.
// Optional query parameters:
//   page   - which page to return (default 1)
//   limit  - quotes per page, 1 to 20 (default 5)
//   tag    - only quotes with this tag, e.g. programming
//   author - only quotes whose author name contains this text

import { NextResponse } from "next/server";
import { protect } from "@/lib/protect";
import { listQuotesSchema, formatZodErrors } from "@/lib/validators";
import { quotes } from "@/data/quotes";

export async function GET(request) {
  try {
    // 1. Check the API key and the rate limit first.
    const guard = await protect(request);
    if (!guard.ok) return guard.response;

    // 2. Validate the query parameters from the URL.
    const parsed = listQuotesSchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams)
    );
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: formatZodErrors(parsed.error) },
        { status: 400, headers: guard.headers }
      );
    }
    const { page, limit, tag, author } = parsed.data;

    // 3. Apply the filters.
    let results = quotes;
    if (tag) {
      results = results.filter((q) => q.tags.includes(tag));
    }
    if (author) {
      results = results.filter((q) => q.author.toLowerCase().includes(author));
    }

    // 4. Cut out the requested page.
    const total = results.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const data = results.slice(start, start + limit);

    return NextResponse.json(
      { data, pagination: { page, limit, total, totalPages } },
      { headers: guard.headers } // adds the X-RateLimit-* headers
    );
  } catch (error) {
    console.error("GET /api/v1/quotes failed:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}