import Link from "next/link";
import { Banknote, MessageCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Assurances } from "@/lib/assurances";

/**
 * The buyer's real terms in one compact list: secure payment, Cash on Delivery
 * (with its actual limit/fee), the returns window (linked to the policy) and
 * WhatsApp help. Every line comes from store settings — nothing is shown that
 * the store doesn't offer. Pure presentational (safe inside client islands).
 */
export function BuyingAssurances({
  assurances: { cod, returnDays, whatsapp },
  productName,
  compact = false,
  className,
}: {
  assurances: Assurances;
  /** Pre-fills the WhatsApp message ("I have a question about …"). */
  productName?: string;
  /** Cart summary: tighter type. */
  compact?: boolean;
  className?: string;
}) {
  const codNote = cod
    ? [
        cod.maxOrder ? `on orders up to ${formatPrice(cod.maxOrder)}` : null,
        cod.fee > 0 ? `${formatPrice(cod.fee)} fee` : null,
        cod.limitedPincodes ? "select pincodes" : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  const waText = encodeURIComponent(
    productName ? `Hi Nutriyet, I have a question about ${productName}.` : "Hi Nutriyet, I have a question about my order.",
  );
  const row = cn("flex items-start gap-2.5", compact ? "text-[13px]" : "text-sm");
  const icon = cn("mt-0.5 shrink-0 text-leaf-text", compact ? "size-3.5" : "size-4");
  return (
    <ul className={cn("grid gap-2.5", className)} aria-label="Buying with Nutriyet">
      <li className={row}>
        <ShieldCheck aria-hidden className={icon} strokeWidth={1.75} />
        <span>Secure payments via Razorpay — UPI, cards, net banking</span>
      </li>
      {cod && (
        <li className={row}>
          <Banknote aria-hidden className={icon} strokeWidth={1.75} />
          <span>
            Cash on Delivery available
            {codNote && <span className="text-muted-foreground"> ({codNote})</span>}
          </span>
        </li>
      )}
      {returnDays !== null && (
        <li className={row}>
          <RotateCcw aria-hidden className={icon} strokeWidth={1.75} />
          <span>
            {returnDays}-day returns ·{" "}
            <Link href="/returns-refunds" className="font-medium text-primary underline-offset-4 hover:underline">
              Return policy
            </Link>
          </span>
        </li>
      )}
      {whatsapp && (
        <li className={row}>
          <MessageCircle aria-hidden className={icon} strokeWidth={1.75} />
          <span>
            Questions?{" "}
            <a
              href={`https://wa.me/${whatsapp}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Chat with us on WhatsApp
            </a>
          </span>
        </li>
      )}
    </ul>
  );
}
