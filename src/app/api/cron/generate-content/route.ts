export const maxDuration = 60;
import { NextResponse } from "next/server";

const GATEWAY = "https://bob.lisascustomkeychains.com";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const timestamp = new Date().toISOString();
  const apiKey = process.env.BOB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      ok: true,
      triggered: timestamp,
      skipped: "BOB_API_KEY not configured",
    });
  }

  try {
    const res = await fetch(`${GATEWAY}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content:
              "Draft one short, warm Instagram spotlight caption (under 80 words, no emojis) for Lisa's Custom Keychains hand-woven macrame keychains and handmade heart bead earrings.",
          },
        ],
        catalog: "",
        persona: "owner",
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, triggered: timestamp, error: `gateway ${res.status}` },
        { status: 502 }
      );
    }

    const data = (await res.json()) as { reply?: string };
    return NextResponse.json({
      ok: true,
      triggered: timestamp,
      draftPreview: (data.reply ?? "").slice(0, 280),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, triggered: timestamp, error: String(err).slice(0, 120) },
      { status: 502 }
    );
  }
}
