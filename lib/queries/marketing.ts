import "server-only";
import type { Prisma, CampaignStatus, CampaignChannel, OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ensureBuiltInTemplates } from "@/lib/marketing/templates";
import { isConfigured } from "@/lib/env";

/** Which channels have their provider configured (drives the "needs setup" hint). */
export function getChannelConfig(): Record<CampaignChannel, boolean> {
  return {
    IN_APP: true,
    EMAIL: isConfigured.email(),
    PUSH: isConfigured.webPush(),
    WHATSAPP: isConfigured.whatsapp(),
    SMS: isConfigured.sms(),
  };
}

export async function getCampaigns(filters: { status?: string; q?: string } = {}) {
  const where: Prisma.CampaignWhereInput = {};
  if (filters.status && filters.status !== "ALL") where.status = filters.status as CampaignStatus;
  if (filters.q?.trim()) {
    const q = filters.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { title: { contains: q, mode: "insensitive" } },
    ];
  }
  return prisma.campaign.findMany({ where, orderBy: { createdAt: "desc" }, take: 300 });
}

export async function getCampaign(id: string) {
  return prisma.campaign.findUnique({ where: { id } });
}

/** Aggregate marketing performance + recent activity for the overview dashboard. */
export async function getMarketingOverview() {
  const [agg, total, statusGroups, recent] = await Promise.all([
    prisma.campaign.aggregate({
      where: { status: "SENT" },
      _sum: {
        sentCount: true,
        deliveredCount: true,
        openCount: true,
        clickCount: true,
        conversionCount: true,
        revenue: true,
      },
    }),
    prisma.campaign.count(),
    prisma.campaign.groupBy({ by: ["status"], _count: true }),
    prisma.campaign.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const s = agg._sum;
  return {
    totals: {
      campaigns: total,
      sent: s.sentCount ?? 0,
      delivered: s.deliveredCount ?? 0,
      opened: s.openCount ?? 0,
      clicked: s.clickCount ?? 0,
      conversions: s.conversionCount ?? 0,
      revenue: s.revenue ?? 0,
    },
    byStatus: Object.fromEntries(statusGroups.map((g) => [g.status, g._count])) as Record<string, number>,
    recent,
  };
}

export async function getSegments() {
  return prisma.audienceSegment.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getAutomationRules() {
  return prisma.automationRule.findMany({ orderBy: { createdAt: "desc" } });
}

/** Recent automation deliveries (the Automation History) with recipient details. */
export async function getAutomationLogs(limit = 60) {
  const logs = await prisma.automationLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { rule: { select: { name: true, trigger: true } } },
  });
  const userIds = [...new Set(logs.map((l) => l.userId))];
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true, email: true },
      })
    : [];
  const byId = new Map(users.map((u) => [u.id, u]));
  return logs.map((l) => {
    const u = byId.get(l.userId);
    return {
      id: l.id,
      ruleName: l.rule.name,
      trigger: l.rule.trigger,
      recipientName: u?.name ?? null,
      recipientEmail: u?.email ?? null,
      status: l.status,
      channels: l.channels,
      error: l.error,
      createdAt: l.createdAt.toISOString(),
    };
  });
}

export async function getTemplates() {
  await ensureBuiltInTemplates();
  return prisma.campaignTemplate.findMany({
    orderBy: [{ isBuiltIn: "desc" }, { name: "asc" }],
  });
}

/** Products / coupons / categories / saved segments / templates for the compose editor. */
export async function getComposeData() {
  await ensureBuiltInTemplates();
  const [products, coupons, categories, segments, templates] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" }, take: 500 }),
    // Personal Spin & Win coupons are owner-only — never offer them for campaigns.
    prisma.coupon.findMany({ where: { isActive: true, spinResult: { is: null } }, select: { id: true, code: true }, orderBy: { code: "asc" }, take: 200 }),
    prisma.category.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.audienceSegment.findMany({ orderBy: { name: "asc" } }),
    prisma.campaignTemplate.findMany({ orderBy: [{ isBuiltIn: "desc" }, { name: "asc" }] }),
  ]);
  return { products, coupons, categories, segments, templates, channelConfig: getChannelConfig() };
}

const DAY = 86_400_000;
const LIVE_ORDER = { notIn: ["CANCELLED", "REFUNDED", "RETURNED"] as OrderStatus[] };

/**
 * Real, verifiable marketing-health figures for the Hub overview — every value is
 * a count over existing rows (no estimates). Metrics that need data we don't
 * collect (provider bounces/confirmed delivery) are NOT computed here; the page
 * labels them "not tracked" instead of inventing them.
 */
export async function getMarketingHealth() {
  const since30 = new Date(Date.now() - 30 * DAY);
  const [
    subsActive,
    subsNew30,
    unsubscribed,
    customersWithEmail,
    suppressedCustomers,
    popupViews,
    popupConverts,
    orders30,
    couponOrders30,
    buyerGroups,
    autoGroups,
  ] = await Promise.all([
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null, createdAt: { gte: since30 } } }),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: { not: null } } }),
    prisma.user.count({ where: { role: "USER", isActive: true, email: { not: "" } } }),
    prisma.$queryRaw<{ n: bigint }[]>`
      SELECT COUNT(*)::bigint AS n FROM "User" u
      JOIN "NewsletterSubscriber" s ON lower(s.email) = lower(u.email)
      WHERE u.role = 'USER' AND u."isActive" = true AND s."unsubscribedAt" IS NOT NULL`,
    prisma.userEvent.count({ where: { type: "POPUP_VIEW", createdAt: { gte: since30 } } }),
    prisma.userEvent.count({ where: { type: "POPUP_CONVERT", createdAt: { gte: since30 } } }),
    prisma.order.count({ where: { createdAt: { gte: since30 }, status: LIVE_ORDER } }),
    prisma.order.count({ where: { createdAt: { gte: since30 }, status: LIVE_ORDER, couponCode: { not: null } } }),
    prisma.order.groupBy({ by: ["userId"], where: { status: LIVE_ORDER }, _count: { _all: true } }),
    prisma.automationLog.groupBy({ by: ["status"], where: { createdAt: { gte: since30 } }, _count: { _all: true } }),
  ]);

  const buyers = buyerGroups.length;
  const repeatBuyers = buyerGroups.filter((g) => g._count._all >= 2).length;
  const auto = Object.fromEntries(autoGroups.map((g) => [g.status, g._count._all])) as Record<string, number>;

  return {
    channels: {
      email: isConfigured.email(),
      push: isConfigured.webPush(),
      whatsapp: isConfigured.whatsapp(),
      sms: isConfigured.sms(),
    },
    audience: {
      subscribersActive: subsActive,
      subscribersNew30: subsNew30,
      unsubscribed,
      customersReachable: Math.max(0, customersWithEmail - Number(suppressedCustomers[0]?.n ?? 0)),
    },
    conversion: {
      popupViews30: popupViews,
      popupConverts30: popupConverts,
      orders30,
      couponOrders30,
      buyers,
      repeatBuyers,
    },
    automations30: {
      sent: auto.SENT ?? 0,
      partial: auto.PARTIAL ?? 0,
      failed: auto.FAILED ?? 0,
    },
  };
}
