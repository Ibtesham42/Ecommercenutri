"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { trackEvent } from "@/lib/recommendations/events";

export type ToggleWishlistResult =
  /** `count`: the shopper's wishlist size afterwards (tab-bar badge). */
  | { wishlisted: boolean; count: number }
  | { error: "UNAUTHENTICATED" };

export async function toggleWishlist(
  productId: string,
): Promise<ToggleWishlistResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "UNAUTHENTICATED" };

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  const count = () => prisma.wishlistItem.count({ where: { userId: user.id } });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    revalidatePath("/account/wishlist");
    return { wishlisted: false, count: await count() };
  }

  await prisma.wishlistItem.create({ data: { userId: user.id, productId } });
  await trackEvent({ type: "WISHLIST_ADD", userId: user.id, productId });
  revalidatePath("/account/wishlist");
  return { wishlisted: true, count: await count() };
}

export async function removeFromWishlist(productId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await prisma.wishlistItem.deleteMany({ where: { userId: user.id, productId } });
  revalidatePath("/account/wishlist");
}
