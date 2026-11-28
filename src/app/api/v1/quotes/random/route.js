// Endpoint: GET /api/v1/quotes/random
// Returns one random quote. Needs a valid API key.

import { NextResponse } from "next/server";
import { protect } from "@/lib/protect";
import { quotes } from "@/data/quotes";

export async function GET(request) {
  try {
    const guard = await protect(request);
    if (!guard.ok) return guard.response;

    // Pick a random position in the array.
    const quote = quotes[Math.floor(Math.random() * quotes.length)];

    return NextResponse.json({ data: quote }, { headers: guard.headers });
  } catch (error) {
    console.error("GET /api/v1/quotes/random failed:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}