// Endpoint: GET /api/usage?days=7
// Shows how much the calling API key has been used over the last N days
// (default 7, maximum 30): total requests, requests per day, per endpoint,
// and per status code. Needs a valid API key.
//
// Note: the request you are making right now is logged after this response
// is built, so it appears in the next call's numbers, not this one's.

import { NextResponse } from "next/server";
import { withApiKey } from "@/lib/protect";
import { usageQuerySchema, formatZodErrors } from "@/lib/validators";
import { UsageLog } from "@/models/UsageLog";

export const GET = withApiKey(async (request, { apiKey }) => {
  // 1. Validate ?days=
  const parsed = usageQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: formatZodErrors(parsed.error) },
      { status: 400 }
    );
  }
  const { days } = parsed.data;

  // 2. Only look at this key's logs from the last N days.
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const match = { apiKeyId: apiKey._id, createdAt: { $gte: since } };

  // 3. Three MongoDB aggregations (group + count), run in parallel.
  const [byDay, byEndpoint, byStatus] = await Promise.all([
    UsageLog.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          requests: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    UsageLog.aggregate([
      { $match: match },
      { $group: { _id: "$endpoint", requests: { $sum: 1 } } },
      { $sort: { requests: -1 } },
    ]),
    UsageLog.aggregate([
      { $match: match },
      { $group: { _id: "$statusCode", requests: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  // 4. Shape the result into a friendly response.
  return NextResponse.json({
    keyPrefix: apiKey.prefix,
    periodDays: days,
    since,
    totalRequests: byDay.reduce((sum, day) => sum + day.requests, 0),
    byDay: byDay.map((d) => ({ date: d._id, requests: d.requests })),
    byEndpoint: byEndpoint.map((e) => ({ endpoint: e._id, requests: e.requests })),
    byStatus: byStatus.map((s) => ({ statusCode: s._id, requests: s.requests })),
  });
});