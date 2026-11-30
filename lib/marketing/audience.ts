import "server-only";
import type { Prisma, SegmentType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type Recipient = {
  userId: string;
  email: string | null;
  name: string | null;
  phone: string | null;
};

export type SegmentConfig = {
  productId?: string | null;
  categoryId?: string | null;
  userIds?: string[];
  inactiveDays?: number | null;
  /** CUSTOMERS: first-time (exactly 1 order), repeat (2+), high-value (spend ≥ minSpend). */
  buyerType?: "any" | "first" | "repeat" | "high" | null;
  /** Lifetime spend threshold for "high", in paise. */
  minSpend?: number | null;
  /** ALL_USERS: signed up within N days. */
  joinedWithinDays?: number | null;
  /** ALL_USERS: never placed an order. */
  neverOrdered?: boolean | null;
};

/** Orders that count as a real purchase for segmentation. */
const LIVE_ORDER = { notIn: ["CANCELLED", "REFUNDED", "RETURNED"] } as const;

/** Customer ids matching a buyer type, from live-order counts/spend. */
async function buyerIds(type: "first" | "repeat" | "high", minSpend: number): Promise<string[]> {
  const groups = await prisma.order.groupBy({
    by: ["userId"],
    where: { status: { notIn: [...LIVE_ORDER.notIn] } },
    _count: { _all: true },
    _sum: { total: true },
  });
  return groups
    .filter((g) =>
      type === "first" ? g._count._all === 1 : type === "repeat" ? g._count._all >= 2 : (g._sum.total ?? 0) >= minSpend,
    )
    .map((g) => g.userId);
}

const DAY_MS = 86_400_000;

/** Build the Prisma `where` (scoped to active customer accounts) for a segment. */
async function segmentWhere(type: SegmentType, config: SegmentConfig): Promise<Prisma.UserWhereInput> {
  const base: Prisma.UserWhereInput = { role: "USER", isActive: true };
  switch (type) {
    case "ALL_USERS": {
      const where: Prisma.UserWhereInput = { ...base };
      if (config.joinedWithinDays && config.joinedWithinDays > 0) {
        where.createdAt = { gte: new Date(Date.now() - config.joinedWithinDays * DAY_MS) };
      }
      if (config.neverOrdered) where.orders = { none: {} };
      return where;
    }
    case "CUSTOMERS": {
      const t = config.buyerType;
      if (t === "first" || t === "repeat" || t === "high") {
        const ids = await buyerIds(t, Math.max(0, config.minSpend ?? 0));
        return { ...base, id: { in: ids.length ? ids : ["__none__"] } };
      }
      return { ...base, orders: { some: {} } };
    }
    case "AFFILIATES":
      return { ...base, affiliate: { is: { status: "APPROVED" } } };
    case "PRODUCT_BUYERS":
      return config.productId
        ? { ...base, orders: { some: { items: { some: { productId: config.productId } } } } }
        : { ...base, id: "__none__" };
    case "CATEGORY_BUYERS":
      return config.categoryId
        ? { ...base, orders: { some: { items: { some: { product: { categoryId: config.categoryId } } } } } }
        : { ...base, id: "__none__" };
    case "WISHLIST":
      return {
        ...base,
        wishlist: config.productId ? { some: { productId: config.productId } } : { some: {} },
      };
    case "ABANDONED_CART":
      return { ...base, cart: { is: { items: { some: {} } } } };
    case "INACTIVE": {
      const days = config.inactiveDays && config.inactiveDays > 0 ? config.inactiveDays : 60;
      const cutoff = new Date(Date.now() - days * DAY_MS);
      return { ...base, orders: { none: { createdAt: { gte: cutoff } } } };
    }
    case "SELECTED":
      return { ...base, id: { in: config.userIds?.length ? config.userIds : ["__none__"] } };
    default:
      return { ...base, id: "__none__" };
  }
}

/** Resolve the recipient list (id + email + name) for a segment. */
export async function resolveAudience(
  type: SegmentType,
  config: SegmentConfig = {},
): Promise<Recipient[]> {
  const users = await prisma.user.findMany({
    where: await segmentWhere(type, config),
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      addresses: { orderBy: { updatedAt: "desc" }, take: 1, select: { phone: true } },
    },
    take: 50_000,
  });
  return users.map((u) => ({
    userId: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone ?? u.addresses[0]?.phone ?? null,
  }));
}

/** Fast count for the audience preview (no row fetch). */
export async function countAudience(type: SegmentType, config: SegmentConfig = {}): Promise<number> {
  return prisma.user.count({ where: await segmentWhere(type, config) });
}
