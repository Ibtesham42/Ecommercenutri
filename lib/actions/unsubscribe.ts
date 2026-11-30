"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { recordUnsubscribe, verifyUnsubscribeToken } from "@/lib/marketing/consent";

const schema = z.object({ e: z.string().email().max(254), t: z.string().min(10).max(64) });

/** Confirm button on /unsubscribe. The signed token is the only authority —
 *  no login needed, and it can only unsubscribe the address it was issued for. */
export async function confirmUnsubscribe(formData: FormData): Promise<void> {
  const parsed = schema.safeParse({ e: formData.get("e"), t: formData.get("t") });
  if (!parsed.success || !verifyUnsubscribeToken(parsed.data.e, parsed.data.t)) {
    redirect("/unsubscribe");
  }
  const { e, t } = parsed.data;
  try {
    await recordUnsubscribe(e);
  } catch (err) {
    console.error("[unsubscribe] failed:", err);
    redirect(`/unsubscribe?e=${encodeURIComponent(e)}&t=${encodeURIComponent(t)}`);
  }
  redirect(`/unsubscribe?e=${encodeURIComponent(e)}&t=${encodeURIComponent(t)}&done=1`);
}
