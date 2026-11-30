import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";

/**
 * Marketing-email consent ledger. Uses the existing `NewsletterSubscriber` table
 * (no schema change): a row whose `unsubscribedAt` is set means "never send this
 * address marketing email". Campaign and automation emails check it before every
 * send; transactional mail (orders, delivery, account) is never suppressed.
 *
 * Unsubscribe links are signed (HMAC of the address with the app secret) so a
 * link can only unsubscribe the address it was sent to, and need no login.
 */

const normal = (email: string) => email.trim().toLowerCase();

export function unsubscribeToken(email: string): string {
  return createHmac("sha256", env.authSecret || "nutriyet-dev-secret")
    .update(`unsubscribe:${normal(email)}`)
    .digest("base64url")
    .slice(0, 32);
}

export function verifyUnsubscribeToken(email: string, token: string): boolean {
  const expected = Buffer.from(unsubscribeToken(email));
  const given = Buffer.from(String(token ?? ""));
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** The signed, one-click unsubscribe page for an address. */
export function unsubscribeUrl(email: string): string {
  const base = env.appUrl.replace(/\/$/, "");
  return `${base}/unsubscribe?e=${encodeURIComponent(normal(email))}&t=${unsubscribeToken(email)}`;
}

/** RFC 8058 one-click headers (Gmail/Yahoo bulk-sender requirement). The POST
 *  target unsubscribes without a page visit. */
export function unsubscribeHeaders(email: string): Record<string, string> {
  const base = env.appUrl.replace(/\/$/, "");
  const post = `${base}/api/marketing/unsubscribe?e=${encodeURIComponent(normal(email))}&t=${unsubscribeToken(email)}`;
  return {
    // HTTPS only — no mailto target, since no unsubscribe inbox is confirmed to exist.
    "List-Unsubscribe": `<${post}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

/** The subset of `emails` that have unsubscribed from marketing email. */
export async function suppressedEmails(emails: string[]): Promise<Set<string>> {
  const list = [...new Set(emails.filter(Boolean).map(normal))];
  if (list.length === 0) return new Set();
  const rows = await prisma.newsletterSubscriber.findMany({
    where: { email: { in: list, mode: "insensitive" }, unsubscribedAt: { not: null } },
    select: { email: true },
  });
  return new Set(rows.map((r) => normal(r.email)));
}

export async function isSuppressed(email: string): Promise<boolean> {
  return (await suppressedEmails([email])).has(normal(email));
}

/** Record an unsubscribe (idempotent). Creates the ledger row when the address
 *  was never a newsletter subscriber (e.g. a customer account). */
export async function recordUnsubscribe(email: string): Promise<void> {
  const e = normal(email);
  const existing = await prisma.newsletterSubscriber.findFirst({
    where: { email: { equals: e, mode: "insensitive" } },
    select: { id: true, unsubscribedAt: true },
  });
  if (existing) {
    if (!existing.unsubscribedAt) {
      await prisma.newsletterSubscriber.update({ where: { id: existing.id }, data: { unsubscribedAt: new Date() } });
    }
    return;
  }
  await prisma.newsletterSubscriber.create({ data: { email: e, source: "unsubscribe-link", unsubscribedAt: new Date() } });
}
