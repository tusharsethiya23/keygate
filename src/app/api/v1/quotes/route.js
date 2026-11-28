// Endpoint: GET /api/v1/quotes
// Returns a paginated list of quotes. Needs a valid API key.
// Optional query parameters:
//   page   - which page to return (default 1)
//   limit  - quotes per page, 1 to 20 (default 5)
//   tag    - only quotes with this tag, e.g. programming
//   author - only quotes whose author name contains this text

import { NextResponse } from "next/server";
import { withApiKey } from "@/lib/protect";
import { listQuotesSchema, formatZodErrors } from "@/lib/validators";
import { quotes } from "@/data/quotes";

export const GET = withApiKey(async (request) => {
  // 1. Validate the query parameters from the URL.
  const parsed = listQuotesSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: formatZodErrors(parsed.error) },
      { status: 400 }
    );
  }
  const { page, limit, tag, author } = parsed.data;

  // 2. Apply the filters.
  let results = quotes;
  if (tag) {
    results = results.filter((q) => q.tags.includes(tag));
  }
  if (author) {
    results = results.filter((q) => q.author.toLowerCase().includes(author));
  }

  // 3. Cut out the requested page.
  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const data = results.slice(start, start + limit);

  return NextResponse.json({ data, pagination: { page, limit, total, totalPages } });
});