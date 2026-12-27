import { NextRequest, NextResponse } from "next/server";
import { syncEventsFromICS } from "@/lib/calendar.server";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncEventsFromICS();
  return NextResponse.json({
    ok: !result.error,
    ...result,
    timestamp: new Date().toISOString(),
  });
}

// Vercel Crons issue GET requests with Authorization: Bearer <CRON_SECRET>.
// Authenticated GET triggers a real ICS sync; unauthenticated GET returns config status only.
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (secret && authHeader === `Bearer ${secret}`) {
    const result = await syncEventsFromICS();
    return NextResponse.json({
      ok: !result.error,
      ...result,
      trigger: "cron-get",
      timestamp: new Date().toISOString(),
    });
  }

  const icsUrl = process.env.GOOGLE_CALENDAR_ICS_URL;
  return NextResponse.json({
    configured: Boolean(icsUrl),
    hint: icsUrl
      ? "GET or POST with Authorization: Bearer <CRON_SECRET> to sync now."
      : "Set GOOGLE_CALENDAR_ICS_URL in environment variables to enable calendar sync.",
  });
}
