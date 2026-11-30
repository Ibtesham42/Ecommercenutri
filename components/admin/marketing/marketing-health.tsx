import Link from "next/link";
import { CheckCircle2, CircleSlash, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { getMarketingHealth } from "@/lib/queries/marketing";

type Health = Awaited<ReturnType<typeof getMarketingHealth>>;

const pct = (n: number, d: number) => (d > 0 ? `${Math.round((n / d) * 100)}%` : "—");

/**
 * Marketing health for the Hub overview. Every figure is a real count; anything
 * the store can't measure yet is listed under "Not tracked yet" with what it
 * would take — never estimated. Channel chips show whether a provider is
 * actually configured, so nothing reads as live when it would silently no-op.
 */
export function MarketingHealth({ h }: { h: Health }) {
  const channels: { label: string; ready: boolean; setup: string }[] = [
    { label: "Email", ready: h.channels.email, setup: "SMTP or Resend keys" },
    { label: "In-app", ready: true, setup: "" },
    { label: "Web push", ready: h.channels.push, setup: "VAPID keys" },
    { label: "WhatsApp", ready: h.channels.whatsapp, setup: "Meta Cloud API keys" },
    { label: "SMS", ready: h.channels.sms, setup: "Twilio keys" },
  ];
  const groups: { title: string; note?: string; stats: { label: string; value: string; hint?: string }[] }[] = [
    {
      title: "Audience",
      note: "Unsubscribed addresses are excluded from every campaign and automation email.",
      stats: [
        { label: "Customers reachable by email", value: String(h.audience.customersReachable) },
        { label: "Newsletter subscribers", value: String(h.audience.subscribersActive), hint: `+${h.audience.subscribersNew30} in 30 days` },
        { label: "Unsubscribed", value: String(h.audience.unsubscribed) },
      ],
    },
    {
      title: "Conversion signals · last 30 days",
      stats: [
        {
          label: "Welcome popup",
          value: `${h.conversion.popupConverts30} / ${h.conversion.popupViews30}`,
          hint: `claims / views · ${pct(h.conversion.popupConverts30, h.conversion.popupViews30)}`,
        },
        {
          label: "Orders using a coupon",
          value: `${h.conversion.couponOrders30} / ${h.conversion.orders30}`,
          hint: pct(h.conversion.couponOrders30, h.conversion.orders30),
        },
        {
          label: "Repeat-purchase rate",
          value: pct(h.conversion.repeatBuyers, h.conversion.buyers),
          hint: `${h.conversion.repeatBuyers} of ${h.conversion.buyers} buyers ordered twice+ (all time)`,
        },
      ],
    },
    {
      title: "Automations · last 30 days",
      stats: [
        { label: "Fully delivered", value: String(h.automations30.sent) },
        { label: "Partly delivered", value: String(h.automations30.partial), hint: "a channel was skipped" },
        { label: "Failed", value: String(h.automations30.failed) },
      ],
    },
  ];

  return (
    <section aria-labelledby="mk-health" className="mt-6 rounded-2xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
        <h2 id="mk-health" className="font-semibold">
          Marketing health
        </h2>
        <ul className="flex flex-wrap gap-1.5" aria-label="Channel status">
          {channels.map((c) => (
            <li
              key={c.label}
              title={c.ready ? `${c.label} is configured` : `${c.label} needs ${c.setup} — messages on it are skipped`}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                c.ready ? "bg-leaf-wash text-leaf-text" : "bg-muted text-muted-foreground",
              )}
            >
              {c.ready ? <CheckCircle2 className="size-3.5" aria-hidden /> : <CircleSlash className="size-3.5" aria-hidden />}
              {c.label}
              <span className="sr-only">{c.ready ? " ready" : " not configured"}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-px bg-border md:grid-cols-3">
        {groups.map((g) => (
          <div key={g.title} className="bg-card p-4">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.title}</h3>
            <dl className="mt-3 space-y-3">
              {g.stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-muted-foreground">{s.label}</dt>
                  <dd className="text-lg font-semibold tabular-nums">
                    {s.value}
                    {s.hint && <span className="ml-2 text-xs font-normal text-muted-foreground">{s.hint}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            {g.note && <p className="mt-3 text-xs text-muted-foreground">{g.note}</p>}
          </div>
        ))}
      </div>
      <div className="flex gap-2 border-t p-4 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <p>
          <span className="font-medium text-foreground">Not tracked yet:</span> confirmed delivery and bounce rates (need the
          email provider&apos;s delivery webhook) and UTM/ad attribution (see the growth audit). Opens rely on a tracking
          pixel, which some mail apps load automatically, so treat open rates as approximate. Campaign revenue counts
          orders placed within 7 days of a tracked email click.{" "}
          <Link href="/admin/subscribers" className="font-medium text-primary hover:underline">
            Manage subscribers
          </Link>
        </p>
      </div>
    </section>
  );
}
