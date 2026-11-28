// Saves one usage log entry for each API request.
// These entries power the GET /api/usage endpoint.
//
// Logging must never break the API itself: if saving the log fails,
// we print the error and carry on, so the user still gets their response.

import { connectDB } from "@/lib/mongodb";
import { UsageLog } from "@/models/UsageLog";

export async function logUsage(apiKeyId, request, statusCode) {
  try {
    await connectDB();

    // Group by endpoint: "/api/v1/quotes/7" and "/api/v1/quotes/12"
    // are both stored as "/api/v1/quotes/:id".
    const endpoint = request.nextUrl.pathname.replace(/\/\d+$/, "/:id");

    await UsageLog.create({ apiKeyId, endpoint, statusCode });
  } catch (error) {
    console.error("Failed to log usage:", error);
  }
}