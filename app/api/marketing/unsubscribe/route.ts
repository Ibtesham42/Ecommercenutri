import { NextResponse } from "next/server";
import { recordUnsubscribe, verifyUnsubscribeToken } from "@/lib/marketing/consent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * RFC 8058 one-click unsubscribe target (the `List-Unsubscribe` header's URL).
 * Mail providers POST `List-Unsubscribe=One-Click` here; the signed token proves
 * the link was issued for this address. GET is refused on purpose — link
 * scanners prefetch URLs, and a prefetch must never unsubscribe anyone (people
 * use the confirm button on /unsubscribe instead).
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const email = url.searchParams.get("e") ?? "";
  const token = url.searchParams.get("t") ?? "";
  if (!email || !verifyUnsubscribeToken(email, token)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    await recordUnsubscribe(email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[unsubscribe] one-click failed:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export function GET() {
  return NextResponse.json({ ok: false, error: "Use the unsubscribe page." }, { status: 405 });
}
