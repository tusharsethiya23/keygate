// Endpoint: GET /api/v1/quotes/random
// Returns one random quote. Needs a valid API key.

import { NextResponse } from "next/server";
import { withApiKey } from "@/lib/protect";
import { quotes } from "@/data/quotes";

export const GET = withApiKey(async () => {
  // Pick a random position in the array.
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  return NextResponse.json({ data: quote });
});