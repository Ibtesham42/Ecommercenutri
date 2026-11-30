import "server-only";
import { Prisma } from "@prisma/client";
import type { Campaign, CampaignChannel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notifications";
import { sendEmail } from "@/lib/email";
import { marketingEmail } from "@/lib/emails";
import { env } from "@/lib/env";
import { resolveAudience, type Recipient, type SegmentConfig } from "./audience";
import { CHANNEL_LIVE } from "./channels";
import { sendPush, sendWhatsApp, sendSMS, type ChannelMessage } from "./providers";
import { suppressedEmails, unsubscribeHeaders, unsubscribeUrl } from "./consent";
import { getStoreSettings } from "@/lib/queries/settings";

function trackingUrls(campaignId: string, userId: string, ctaUrl: string | null) {
  const base = env.appUrl.replace(/\/$/, "");
  const open = `${base}/api/marketing/open/${campaignId}?u=${userId}`;
  const click = ctaUrl
    ? `${base}/api/marketing/click/${campaignId}?u=${userId}&to=${encodeURIComponent(ctaUrl)}`
    : null;
  return { open, click };
}

/** A channel adapter sends a campaign to recipients and returns the delivered count. */
type Adapter = (c: Campaign, recipients: Recipient[]) => Promise<number>;

const inAppAdapter: Adapter = async (c, recipients) => {
  let delivered = 0;
  for (const r of recipients) {
    const { click } = trackingUrls(c.id, r.userId, c.ctaUrl);
    await notify(r.userId, {
      type: "GENERAL",
      title: c.title,
      body: c.body,
      link: click ?? c.ctaUrl ?? null,
    });
    delivered++;
  }
  return delivered;
};

/**
 * Email adapter. Skips addresses that unsubscribed (consent ledger), counts only
 * messages a real provider accepted — a keyless console "stub" is NOT delivered —
 * and gives every message a signed unsubscribe link + RFC 8058 one-click headers.
 */
const emailAdapter: Adapter = async (c, recipients) => {
  let delivered = 0;
  const suppressed = await suppressedEmails(recipients.map((r) => r.email ?? ""));
  const address = await getStoreSettings()
    .then((s) => s.address)
    .catch(() => null);
  for (const r of recipients) {
    if (!r.email || suppressed.has(r.email.trim().toLowerCase())) continue;
    const { open, click } = trackingUrls(c.id, r.userId, c.ctaUrl);
    try {
      const res = await sendEmail({
        to: r.email,
        headers: unsubscribeHeaders(r.email),
        ...marketingEmail({
          title: c.title,
          body: c.body,
          imageUrl: c.imageUrl,
          ctaText: c.ctaText,
          ctaUrl: click ?? c.ctaUrl,
          openUrl: open,
          name: r.name,
          unsubscribeUrl: unsubscribeUrl(r.email),
          address,
        }),
      });
      if (!res.stubbed) delivered++;
    } catch (e) {
      console.error("[marketing] email send failed:", e);
    }
  }
  return delivered;
};

function campaignMessage(c: Campaign): ChannelMessage {
  return { title: c.title, body: c.body, imageUrl: c.imageUrl, ctaText: c.ctaText, ctaUrl: c.ctaUrl };
}

/** Provider-backed adapter (Push/WhatsApp/SMS). Env-gated — no-ops when unconfigured. */
function providerAdapter(
  send: (t: Recipient, m: ChannelMessage) => Promise<boolean>,
): Adapter {
  return async (c, recipients) => {
    let delivered = 0;
    const msg = campaignMessage(c);
    for (const r of recipients) {
      if (await send(r, msg)) delivered++;
    }
    return delivered;
  };
}

/** Push adapter: like `providerAdapter(sendPush)`, but routes the CTA through the
 *  click-tracking redirect (same as email) so push clicks accrue to clickCount.
 *  The SW opens the URL with `client.navigate`/`openWindow`, which follow the
 *  same-origin 302 to the real destination. */
const pushAdapter: Adapter = async (c, recipients) => {
  let delivered = 0;
  const msg = campaignMessage(c);
  for (const r of recipients) {
    const { click } = trackingUrls(c.id, r.userId, c.ctaUrl);
    if (await sendPush(r, { ...msg, ctaUrl: click ?? msg.ctaUrl })) delivered++;
  }
  return delivered;
};

const ADAPTERS: Record<CampaignChannel, Adapter> = {
  IN_APP: inAppAdapter,
  EMAIL: emailAdapter,
  PUSH: pushAdapter,
  // WhatsApp/SMS keep the raw CTA — long tracking URLs are hostile in message text.
  WHATSAPP: providerAdapter(sendWhatsApp),
  SMS: providerAdapter(sendSMS),
};

/**
 * Send a campaign now: resolve the audience, deliver across each live channel,
 * record aggregate stats and mark it SENT (or FAILED). Idempotent guard against
 * double-send. Open/click/conversion metrics accrue afterwards via the tracking
 * routes (`/api/marketing/open|click`).
 */
export async function dispatchCampaign(
  campaignId: string,
): Promise<{ ok: boolean; sent: number; error?: string }> {
  // The whole body is one try/catch (not just the send itself): the initial
  // lookup + the SENDING status flip are real DB round-trips too (a Neon
  // cold-start P1001, a network blip), and dispatchDueCampaigns's plain
  // (non-recurring) branch calls this with no try/catch of its own — if this
  // function ever threw, that would abort the ENTIRE due-campaigns loop and
  // skip every other campaign due that tick (the same bug shape already
  // fixed in the social planner and the intelligence engine this cycle).
  try {
    // Atomic claim: of two concurrent dispatches (overlapping cron runs, a
    // double-clicked "Send now"), only the one whose UPDATE flips the status
    // to SENDING delivers. A read-then-write check let both through.
    const claim = await prisma.campaign.updateMany({
      where: { id: campaignId, status: { notIn: ["SENT", "SENDING"] } },
      data: { status: "SENDING" },
    });
    if (claim.count === 0) {
      const exists = await prisma.campaign.count({ where: { id: campaignId } });
      return { ok: false, sent: 0, error: exists ? "This campaign was already sent." : "Campaign not found." };
    }
    const c = await prisma.campaign.findUniqueOrThrow({ where: { id: campaignId } });

    const recipients = await resolveAudience(c.segmentType, (c.segmentConfig as SegmentConfig) ?? {});
    let sentCount = 0;
    let delivered = 0;
    for (const channel of c.channels) {
      if (!CHANNEL_LIVE[channel]) continue;
      sentCount += recipients.length;
      delivered += await ADAPTERS[channel](c, recipients);
    }
    await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: "SENT",
        sentAt: new Date(),
        audienceSize: recipients.length,
        sentCount,
        deliveredCount: delivered,
      },
    });
    return { ok: true, sent: delivered };
  } catch (err) {
    console.error("[marketing] dispatch failed:", err);
    // Best-effort — if the DB itself is what's down, this second call can
    // fail too; swallow it rather than let a failure INSIDE error recovery
    // escape and crash the caller's loop anyway.
    await prisma.campaign
      .update({ where: { id: campaignId }, data: { status: "FAILED" } })
      .catch(() => undefined);
    return { ok: false, sent: 0, error: "Dispatch failed." };
  }
}

const RECURRING = new Set(["DAILY", "WEEKLY", "MONTHLY"]);

/** Next occurrence strictly after `now`, advancing from `from` by the cadence
 *  (skips any missed windows so a slow cron doesn't fire a backlog). */
export function nextRun(recurrence: string, from: Date, now = new Date()): Date {
  const next = new Date(from);
  const step = () => {
    if (recurrence === "DAILY") next.setDate(next.getDate() + 1);
    else if (recurrence === "WEEKLY") next.setDate(next.getDate() + 7);
    else if (recurrence === "MONTHLY") next.setMonth(next.getMonth() + 1);
  };
  do {
    step();
  } while (next <= now);
  return next;
}

/**
 * Process all due scheduled campaigns. A one-off campaign is dispatched in place
 * (→ SENT). A **recurring** campaign acts as a series: each due fire spawns a
 * one-off child snapshot (dispatched for its own per-occurrence analytics) and the
 * parent is re-armed to its next occurrence. Called by the Vercel Cron route.
 */
export async function dispatchDueCampaigns(now = new Date()): Promise<number> {
  const due = await prisma.campaign.findMany({
    where: { status: "SCHEDULED", scheduledFor: { lte: now } },
    take: 50,
  });
  let processed = 0;

  for (const c of due) {
    const recurrence = c.recurrence ?? "NONE";
    if (!RECURRING.has(recurrence)) {
      const res = await dispatchCampaign(c.id);
      if (res.ok) processed++;
      continue;
    }

    // Recurring series: claim this occurrence by advancing the parent first —
    // conditional on the scheduledFor we read, so a concurrent cron run that
    // saw the same occurrence loses the claim and sends nothing. (If the send
    // then fails, this occurrence is skipped rather than ever sent twice.)
    try {
      const claim = await prisma.campaign.updateMany({
        where: { id: c.id, status: "SCHEDULED", scheduledFor: c.scheduledFor },
        data: { scheduledFor: nextRun(recurrence, c.scheduledFor ?? now, now), sentAt: new Date() },
      });
      if (claim.count === 0) continue;

      const stamp = (c.scheduledFor ?? now).toISOString().slice(0, 16).replace("T", " ");
      const child = await prisma.campaign.create({
        data: {
          name: `${c.name} · ${stamp}`,
          type: c.type,
          status: "DRAFT",
          channels: c.channels,
          title: c.title,
          body: c.body,
          imageUrl: c.imageUrl,
          ctaText: c.ctaText,
          ctaUrl: c.ctaUrl,
          segmentType: c.segmentType,
          segmentConfig: (c.segmentConfig as Prisma.InputJsonValue) ?? Prisma.JsonNull,
          productId: c.productId,
          couponId: c.couponId,
          recurrence: null,
        },
      });
      const res = await dispatchCampaign(child.id);
      if (res.ok) processed++;
    } catch (err) {
      console.error("[marketing] recurring dispatch failed:", c.id, err);
    }
  }

  return processed;
}
