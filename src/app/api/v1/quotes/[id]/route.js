// Endpoint: GET /api/v1/quotes/:id   (for example /api/v1/quotes/3)
// Returns one quote by its id. Needs a valid API key.
// The folder name [id] tells Next.js that this part of the URL is a variable.

import { NextResponse } from "next/server";
import { protect } from "@/lib/protect";
import { quotes } from "@/data/quotes";

export async function GET(request, { params }) {
  try {
    const guard = await protect(request);
    if (!guard.ok) return guard.response;

    // The id from the URL is text, so convert it and check it's a valid number.
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId < 1) {
      return NextResponse.json(
        { error: "id must be a positive whole number" },
        { status: 400, headers: guard.headers }
      );
    }

    const quote = quotes.find((q) => q.id === numericId);
    if (!quote) {
      return NextResponse.json(
        { error: "Quote not found" },
        { status: 404, headers: guard.headers }
      );
    }

    return NextResponse.json({ data: quote }, { headers: guard.headers });
  } catch (error) {
    console.error("GET /api/v1/quotes/[id] failed:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}