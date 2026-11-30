import type { Metadata } from "next";
import Link from "next/link";
import { MailX, MailCheck } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { verifyUnsubscribeToken } from "@/lib/marketing/consent";
import { confirmUnsubscribe } from "@/lib/actions/unsubscribe";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = buildMetadata({ title: "Email preferences", path: "/unsubscribe", noindex: true });
export const dynamic = "force-dynamic";

/** Mask the address so a forwarded link doesn't expose it in full. */
function mask(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, user.length - 2))}@${domain}`;
}

/**
 * Public unsubscribe page, reached from the footer link of every marketing
 * email. Opening it changes nothing — the shopper confirms with a button (link
 * scanners prefetch URLs). Order and delivery emails are unaffected.
 */
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string; t?: string; done?: string }>;
}) {
  const { e = "", t = "", done } = await searchParams;
  const valid = Boolean(e) && verifyUnsubscribeToken(e, t);

  return (
    <div className="shop-container flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl bg-oat px-6 py-10 text-center sm:px-10">
        {!valid ? (
          <>
            <MailX aria-hidden className="mx-auto size-9 text-muted-foreground" strokeWidth={1.5} />
            <h1 className="mt-4 font-heading text-2xl font-medium">This link isn&apos;t valid</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              Please use the unsubscribe link from the email itself, or write to us and we&apos;ll take care of it.
            </p>
            <Button asChild variant="outline" className="mt-6 h-11 rounded-md">
              <Link href="/contact">Contact us</Link>
            </Button>
          </>
        ) : done ? (
          <>
            <MailCheck aria-hidden className="mx-auto size-9 text-leaf-text" strokeWidth={1.5} />
            <h1 className="mt-4 font-heading text-2xl font-medium">You&apos;re unsubscribed</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              {mask(e)} won&apos;t receive marketing emails from Nutriyet any more. Order, delivery and account emails
              will still reach you.
            </p>
            <Button asChild className="mt-6 h-11 rounded-md">
              <Link href="/">Back to the shop</Link>
            </Button>
          </>
        ) : (
          <>
            <MailX aria-hidden className="mx-auto size-9 text-primary" strokeWidth={1.5} />
            <h1 className="mt-4 font-heading text-2xl font-medium">Unsubscribe from marketing emails?</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              We&apos;ll stop sending offers and news to {mask(e)}. Order, delivery and account emails will still
              reach you.
            </p>
            <form action={confirmUnsubscribe} className="mt-6">
              <input type="hidden" name="e" value={e} />
              <input type="hidden" name="t" value={t} />
              <Button type="submit" className="h-11 w-full rounded-md sm:w-auto sm:px-8">
                Unsubscribe
              </Button>
            </form>
            <Link href="/" className="mt-4 inline-block text-sm text-muted-foreground underline-offset-4 hover:underline">
              Keep me subscribed
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
