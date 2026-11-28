// Endpoint: GET /api/v1/quotes/:id   (for example /api/v1/quotes/3)
// Returns one quote by its id. Needs a valid API key.
// The folder name [id] tells Next.js that this part of the URL is a variable.

import { NextResponse } from "next/server";
import { withApiKey } from "@/lib/protect";
import { quotes } from "@/data/quotes";

export const GET = withApiKey(async (request, { params }) => {
  // The id from the URL is text, so convert it and check it's a valid number.
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) {
    return NextResponse.json(
      { error: "id must be a positive whole number" },
      { status: 400 }
    );
  }

  const quote = quotes.find((q) => q.id === numericId);
  if (!quote) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }

  return NextResponse.json({ data: quote });
});