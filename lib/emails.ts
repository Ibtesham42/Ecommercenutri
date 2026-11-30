import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

type Email = { subject: string; html: string; text: string };

function shell(opts: {
  heading: string;
  intro: string;
  ctaLabel: string;
  ctaUrl: string;
  outro?: string;
}): string {
  const { heading, intro, ctaLabel, ctaUrl, outro } = opts;
  return `<!doctype html>
<html>
  <body style="margin:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;color:#141c32">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 0">
      <tr><td align="center">
        <table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e1d3">
          <tr><td style="background:#253776;padding:20px 28px">
            <!--NUTRIYET_BRAND-->
          </td></tr>
          <tr><td style="height:3px;background:#c99a3f;line-height:3px;font-size:0">&nbsp;</td></tr>
          <tr><td style="padding:28px">
            <h1 style="margin:0 0 12px;font-size:20px;color:#141c32">${heading}</h1>
            <p style="margin:0 0 20px;font-size:14px;line-height:22px;color:#4a5068">${intro}</p>
            <a href="${ctaUrl}" style="display:inline-block;background:#253776;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;font-weight:600">${ctaLabel}</a>
            <p style="margin:20px 0 0;font-size:12px;line-height:20px;color:#7d8196">${outro ?? "If the button doesn't work, copy and paste this link into your browser:"}<br><a href="${ctaUrl}" style="color:#253776;word-break:break-all">${ctaUrl}</a></p>
          </td></tr>
          <tr><td style="padding:18px 28px;border-top:1px solid #efe9dc;font-size:12px;color:#7d8196">
            © ${new Date().getFullYear()} ${siteConfig.name} · ${siteConfig.contact.email}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function esc(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Confirmation sent to a business buyer after they submit a B2B inquiry. */
export function b2bConfirmationEmail(name: string): Email {
  return {
    subject: "Thank You for Contacting Nutriyet Business",
    html: shell({
      heading: "Thank you for contacting Nutriyet Business",
      intro:
        `Hi ${esc(name)}, thank you for your interest in partnering with Nutriyet. ` +
        "We have received your business inquiry successfully. Our dedicated B2B team will " +
        "review your request and get back to you within <strong>24 hours</strong>. " +
        "If your inquiry is urgent, you may also contact us using our business support " +
        "details.<br><br>We look forward to working with you.<br><br>Warm regards,<br>" +
        "Nutriyet Business Team",
      ctaLabel: "Explore Nutriyet",
      ctaUrl: `${siteConfig.url}/b2b`,
      outro: "Our B2B team will be in touch within 24 hours.",
    }),
    text:
      `Thank you for contacting Nutriyet Business.\n\nHi ${name}, we have received your ` +
      "business inquiry successfully. Our dedicated B2B team will review your request and get " +
      "back to you within 24 hours.\n\nWarm regards,\nNutriyet Business Team",
  };
}

/** Internal alert emailed to the store inbox when a new B2B inquiry arrives. */
export function b2bAdminAlertEmail(d: {
  fullName: string;
  companyName?: string | null;
  businessType: string;
  phone: string;
  email: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  purpose: string;
  message: string;
  businessCardUrl?: string | null;
}): Email {
  const location = [d.city, d.state, d.country].filter(Boolean).join(", ") || "—";
  const rows: [string, string][] = [
    ["Name", d.fullName],
    ["Company", d.companyName || "—"],
    ["Business type", d.businessType],
    ["Phone", d.phone],
    ["Email", d.email],
    ["Location", location],
    ["Purpose", d.purpose],
  ];
  const table = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px;font-size:13px;color:#7d8196;width:130px">${k}</td>` +
        `<td style="padding:6px 12px;font-size:13px;color:#141c32;font-weight:600">${esc(v)}</td></tr>`,
    )
    .join("");
  return {
    subject: `New B2B inquiry — ${d.purpose} (${d.businessType})`,
    html: `<!doctype html><html><body style="margin:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;color:#141c32">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 0"><tr><td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e7e1d3">
          <tr><td style="background:#253776;padding:20px 28px"><!--NUTRIYET_BRAND--></td></tr>
          <tr><td style="padding:24px 28px">
            <h1 style="margin:0 0 6px;font-size:18px;color:#141c32">New B2B business inquiry</h1>
            <p style="margin:0 0 16px;font-size:13px;color:#4a5068">A new wholesale/business inquiry was submitted.</p>
            <table role="presentation" width="100%" style="border:1px solid #efe9dc;border-radius:10px;border-collapse:separate;overflow:hidden">${table}</table>
            <p style="margin:16px 0 6px;font-size:13px;color:#7d8196">Message</p>
            <p style="margin:0;font-size:13px;line-height:20px;color:#141c32;white-space:pre-wrap">${esc(d.message)}</p>
            ${
              d.businessCardUrl
                ? `<p style="margin:14px 0 0;font-size:13px"><a href="${esc(d.businessCardUrl)}" style="color:#253776;font-weight:600">View visiting / business card →</a></p>`
                : ""
            }
            <p style="margin:18px 0 0;font-size:12px;color:#7d8196">Reply directly to this email to respond to ${esc(d.fullName)}.</p>
          </td></tr>
          <tr><td style="padding:16px 28px;border-top:1px solid #efe9dc;font-size:12px;color:#7d8196">© ${new Date().getFullYear()} ${siteConfig.name}</td></tr>
        </table>
      </td></tr></table></body></html>`,
    text:
      `New B2B inquiry\n` +
      rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
      `\n\nMessage:\n${d.message}` +
      (d.businessCardUrl ? `\n\nBusiness card: ${d.businessCardUrl}` : ""),
  };
}

/** Welcome email for a new newsletter subscriber (footer/blog signup). */
export function newsletterWelcomeEmail(): Email {
  return {
    subject: `Welcome to the Nutriyet family 🌿`,
    html: shell({
      heading: "You're on the list! 🌿",
      intro:
        "Thanks for subscribing to Nutriyet. You'll be first to hear about new " +
        "launches, honest nutrition tips, simple recipes and member-only offers — " +
        "no spam, ever.<br><br>While you're here, take our free 60-second AI Health " +
        "Assessment for snack picks matched to your goals, and unlock a welcome reward " +
        "on your first order.",
      ctaLabel: "Take the free assessment",
      ctaUrl: `${siteConfig.url}/quiz`,
      outro: "Prefer to browse? Explore the shop:",
    }),
    text:
      "Welcome to Nutriyet! You'll be first to hear about new launches, nutrition " +
      `tips, recipes and member-only offers. Take the free assessment: ${siteConfig.url}/quiz`,
  };
}

export function verificationEmail(url: string, name?: string | null): Email {
  return {
    subject: `Verify your email — ${siteConfig.name}`,
    html: shell({
      heading: `Welcome${name ? `, ${esc(name)}` : ""}! 🌿`,
      intro:
        "Thanks for joining Nutriyet. Please confirm your email address to secure your account.",
      ctaLabel: "Verify email",
      ctaUrl: url,
    }),
    text: `Welcome to Nutriyet! Verify your email: ${url}`,
  };
}

export function passwordResetEmail(url: string, name?: string | null): Email {
  return {
    subject: `Reset your password — ${siteConfig.name}`,
    html: shell({
      heading: "Reset your password",
      intro: `Hi${name ? ` ${esc(name)}` : ""}, we received a request to reset your Nutriyet password. This link expires in 1 hour. If you didn't request it, you can safely ignore this email.`,
      ctaLabel: "Reset password",
      ctaUrl: url,
    }),
    text: `Reset your Nutriyet password (expires in 1 hour): ${url}`,
  };
}

/** Security notice to the PREVIOUS address after an account email change. */
export function emailChangedNotice(newEmail: string, name?: string | null): Email {
  return {
    subject: `Your account email was changed — ${siteConfig.name}`,
    html: shell({
      heading: "Your account email was changed",
      intro: `Hi${name ? ` ${esc(name)}` : ""}, the email on your Nutriyet account was just changed to <strong>${esc(newEmail)}</strong>. If you didn't make this change, contact us right away at ${siteConfig.contact.email}.`,
      ctaLabel: "Review your account",
      ctaUrl: `${siteConfig.url}/account`,
    }),
    text: `The email on your Nutriyet account was changed to ${newEmail}. If this wasn't you, contact ${siteConfig.contact.email}.`,
  };
}

type OrderEmailData = {
  orderNumber: string;
  invoiceNumber?: string;
  paymentMethod?: "RAZORPAY" | "COD";
  subtotal: number;
  discount: number;
  shipping: number;
  shippingSaved: number;
  codFee: number;
  tax: number;
  total: number;
  user?: { name?: string | null } | null;
  items: { productName: string; variantLabel: string; quantity: number; price: number }[];
};

export function orderConfirmationEmail(order: OrderEmailData): Email {
  const url = `${siteConfig.url}/account/orders/${order.orderNumber}`;
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;font-size:13px;color:#4a5068">${i.productName} <span style="color:#7d8196">(${i.variantLabel}) × ${i.quantity}</span></td><td align="right" style="padding:6px 0;font-size:13px;color:#141c32;font-weight:600">${formatPrice(i.price * i.quantity)}</td></tr>`,
    )
    .join("");
  const summary = `
    <table role="presentation" width="100%" style="margin:16px 0;border-top:1px solid #efe9dc;border-bottom:1px solid #efe9dc;padding:8px 0">
      ${rows}
    </table>
    <table role="presentation" width="100%" style="font-size:13px;color:#4a5068">
      <tr><td>Subtotal</td><td align="right">${formatPrice(order.subtotal)}</td></tr>
      ${order.discount > 0 ? `<tr><td>Discount</td><td align="right" style="color:#253776">−${formatPrice(order.discount)}</td></tr>` : ""}
      <tr><td>Delivery</td><td align="right"${order.shipping === 0 ? ' style="color:#253776;font-weight:600"' : ""}>${order.shipping === 0 ? "Free Delivery" : formatPrice(order.shipping)}</td></tr>
      ${order.shipping === 0 && order.shippingSaved > 0 ? `<tr><td colspan="2" align="right" style="font-size:11px;color:#253776">You saved ${formatPrice(order.shippingSaved)} on shipping</td></tr>` : ""}
      ${order.codFee > 0 ? `<tr><td>Cash on Delivery fee</td><td align="right">${formatPrice(order.codFee)}</td></tr>` : ""}
      <tr><td style="padding-top:8px;font-weight:700;color:#141c32">Total</td><td align="right" style="padding-top:8px;font-weight:700;color:#141c32">${formatPrice(order.total)}</td></tr>
      ${order.tax > 0 ? `<tr><td colspan="2" style="padding-top:4px;font-size:11px;color:#7d8196">Inclusive of GST ${formatPrice(order.tax)}</td></tr>` : ""}
      ${order.paymentMethod === "COD" ? `<tr><td colspan="2" style="padding-top:4px;font-size:11px;color:#7d8196">Payment: Cash on Delivery — pay ${formatPrice(order.total)} at delivery</td></tr>` : ""}
    </table>`;

  const invoiceNote = order.invoiceNumber
    ? `<p style="margin:16px 0 0;font-size:12px;color:#7d8196">Tax invoice <strong>${order.invoiceNumber}</strong> is attached to this email. You can also download it from your order page.</p>`
    : "";

  return {
    subject: `Order confirmed #${order.orderNumber} — ${siteConfig.name}`,
    html: shell({
      heading: `Thanks for your order${order.user?.name ? `, ${esc(order.user.name)}` : ""}! 🌿`,
      intro: `We've received your order <strong>#${order.orderNumber}</strong> and it's now being processed.${summary}${invoiceNote}`,
      ctaLabel: "View your order",
      ctaUrl: url,
      outro: "We'll email you again when it ships.",
    }),
    text: `Order #${order.orderNumber} confirmed. Total ${formatPrice(order.total)}. View it: ${url}`,
  };
}

type OrderStatus =
  | "PENDING"
  | "PAID"
  | "APPROVED"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"
  | "REFUNDED";

const STATUS_COPY: Partial<Record<OrderStatus, { heading: string; intro: string }>> = {
  APPROVED: {
    heading: "Your order is confirmed! ✅",
    intro: "Good news — we've approved your order and started preparing it.",
  },
  SHIPPED: {
    heading: "Your order is on its way! 📦",
    intro: "Good news — your order has shipped and is heading to you.",
  },
  OUT_FOR_DELIVERY: {
    heading: "Out for delivery! 🚚",
    intro: "Your order is out for delivery and should arrive today.",
  },
  DELIVERED: {
    heading: "Delivered — enjoy! 🌿",
    intro: "Your order has been delivered. We hope you love it!",
  },
  CANCELLED: {
    heading: "Your order was cancelled",
    intro:
      "Your order has been cancelled. If this was paid for, a refund has been initiated.",
  },
  RETURNED: {
    heading: "Your return is complete",
    intro: "We've processed the return for your order.",
  },
  REFUNDED: {
    heading: "Your refund is on the way",
    intro: "We've processed a refund for your order. It may take a few days to reflect.",
  },
};

/** Notification when an order's fulfillment status changes. Returns null for
 *  statuses that don't warrant a customer email (e.g. internal PROCESSING). */
export function orderStatusEmail(order: {
  orderNumber: string;
  status: OrderStatus;
  name?: string | null;
  reason?: string | null;
}): Email | null {
  const copy = STATUS_COPY[order.status];
  if (!copy) return null;
  const url = `${siteConfig.url}/account/orders/${order.orderNumber}`;
  const reasonLine =
    order.status === "CANCELLED" && order.reason
      ? ` Reason: <em>${esc(order.reason)}</em>.`
      : "";
  return {
    subject: `Order #${order.orderNumber} — ${order.status.replace(/_/g, " ").toLowerCase()} · ${siteConfig.name}`,
    html: shell({
      heading: copy.heading,
      intro: `Hi${order.name ? ` ${esc(order.name)}` : ""}, ${copy.intro} (Order <strong>#${order.orderNumber}</strong>.)${reasonLine}`,
      ctaLabel: "Track your order",
      ctaUrl: url,
    }),
    text: `Order #${order.orderNumber} is now ${order.status}. Track it: ${url}`,
  };
}

type ReturnStatusName =
  | "REQUESTED"
  | "UNDER_REVIEW"
  | "INFO_REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "PICKUP_SCHEDULED"
  | "ITEM_RECEIVED"
  | "REFUNDED"
  | "CANCELLED";

/** Customer notification when a return/refund request changes status. Returns null
 *  for statuses that don't warrant an email (e.g. internal ITEM_RECEIVED). */
export function returnStatusEmail(data: {
  returnNumber: string;
  orderNumber: string;
  status: ReturnStatusName;
  name?: string | null;
  reason?: string | null; // rejection reason / info request message
  amount?: number; // paise (REFUNDED)
  method?: string | null; // refund method (REFUNDED)
  pickupAt?: string | null; // ISO (PICKUP_SCHEDULED)
}): Email | null {
  const url = `${siteConfig.url}/account/returns/${data.returnNumber}`;
  const hi = `Hi${data.name ? ` ${esc(data.name)}` : ""},`;
  const ref = `return <strong>${data.returnNumber}</strong> (order #${data.orderNumber})`;

  const copy: Partial<Record<ReturnStatusName, { heading: string; intro: string }>> = {
    REQUESTED: {
      heading: "We've received your return request 📋",
      intro: `${hi} we've received your ${ref}. Our team will review it shortly.`,
    },
    UNDER_REVIEW: {
      heading: "Your return is under review 🔎",
      intro: `${hi} your ${ref} is now being reviewed by our team.`,
    },
    INFO_REQUESTED: {
      heading: "We need a little more information",
      intro: `${hi} to proceed with your ${ref}, we need more info.${data.reason ? ` <em>${esc(data.reason)}</em>` : ""}`,
    },
    APPROVED: {
      heading: "Your return is approved ✅",
      intro: `${hi} good news — your ${ref} has been approved. We'll process the refund shortly.`,
    },
    REJECTED: {
      heading: "About your return request",
      intro: `${hi} unfortunately your ${ref} could not be approved.${data.reason ? ` Reason: <em>${esc(data.reason)}</em>.` : ""}`,
    },
    PICKUP_SCHEDULED: {
      heading: "Pickup scheduled 🚚",
      intro: `${hi} a pickup has been scheduled for your ${ref}${data.pickupAt ? ` on <strong>${new Date(data.pickupAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</strong>` : ""}. Please keep the item packed and ready.`,
    },
    REFUNDED: {
      heading: "Your refund is on the way 💸",
      intro: `${hi} we've processed a refund of <strong>${formatPrice(data.amount ?? 0)}</strong> for your ${ref}${data.method ? ` via ${data.method.replace(/_/g, " ").toLowerCase()}` : ""}. It may take a few days to reflect.`,
    },
  };

  const c = copy[data.status];
  if (!c) return null;
  return {
    subject: `Return ${data.returnNumber} — ${data.status.replace(/_/g, " ").toLowerCase()} · ${siteConfig.name}`,
    html: shell({ heading: c.heading, intro: c.intro, ctaLabel: "View your return", ctaUrl: url }),
    text: `Return ${data.returnNumber} for order #${data.orderNumber} is now ${data.status}. View it: ${url}`,
  };
}

// --- Affiliate program --------------------------------------------------------

const AFF_URL = `${siteConfig.url}/account/affiliate`;

/** Affiliate application status change (approved / rejected / suspended). */
export function affiliateStatusEmail(data: {
  status: "APPROVED" | "REJECTED" | "SUSPENDED";
  name?: string | null;
  code?: string | null;
  couponCode?: string | null;
  reason?: string | null;
}): Email | null {
  const hi = `Hi${data.name ? ` ${esc(data.name)}` : ""},`;
  const map: Record<string, { heading: string; intro: string }> = {
    APPROVED: {
      heading: "You're in — welcome to the Nutriyet Partner Program! 🎉",
      intro: `${hi} your affiliate application has been approved.${
        data.code ? ` Your referral link and${data.couponCode ? ` coupon <strong>${data.couponCode}</strong> are` : " QR code are"} ready in your dashboard.` : ""
      } Start sharing and earning.`,
    },
    REJECTED: {
      heading: "About your affiliate application",
      intro: `${hi} thanks for applying to the Nutriyet Partner Program. Unfortunately we couldn't approve your application at this time.${
        data.reason ? ` Reason: <em>${esc(data.reason)}</em>.` : ""
      }`,
    },
    SUSPENDED: {
      heading: "Your affiliate account has been suspended",
      intro: `${hi} your affiliate account has been suspended.${
        data.reason ? ` Reason: <em>${esc(data.reason)}</em>.` : ""
      } Please contact support if you think this is a mistake.`,
    },
  };
  const c = map[data.status];
  if (!c) return null;
  return {
    subject: `Affiliate ${data.status.toLowerCase()} · ${siteConfig.name}`,
    html: shell({ heading: c.heading, intro: c.intro, ctaLabel: "Open your dashboard", ctaUrl: AFF_URL }),
    text: `Your affiliate application is ${data.status}. ${AFF_URL}`,
  };
}

/** Commission earned / approved notification. */
export function commissionEmail(data: {
  name?: string | null;
  amount: number;
  kind: "earned" | "approved";
}): Email {
  const hi = `Hi${data.name ? ` ${esc(data.name)}` : ""},`;
  const heading = data.kind === "earned" ? "You earned a commission! 💸" : "Commission approved ✅";
  const intro =
    data.kind === "earned"
      ? `${hi} you earned <strong>${formatPrice(data.amount)}</strong> on a new referred order. It becomes payable after the order is delivered and the return window passes.`
      : `${hi} <strong>${formatPrice(data.amount)}</strong> of commission is now approved and available to withdraw.`;
  return {
    subject: `Commission ${data.kind} · ${siteConfig.name}`,
    html: shell({ heading, intro, ctaLabel: "View earnings", ctaUrl: AFF_URL }),
    text: `Commission ${data.kind}: ${formatPrice(data.amount)}. ${AFF_URL}`,
  };
}

/** Coupon used by a shopper. */
export function couponUsedEmail(data: { name?: string | null; code: string }): Email {
  const hi = `Hi${data.name ? ` ${esc(data.name)}` : ""},`;
  return {
    subject: `Your coupon ${data.code} was used · ${siteConfig.name}`,
    html: shell({
      heading: "Your coupon was just used 🎟️",
      intro: `${hi} someone used your coupon <strong>${data.code}</strong> on an order. Keep sharing!`,
      ctaLabel: "View your stats",
      ctaUrl: AFF_URL,
    }),
    text: `Your coupon ${data.code} was used. ${AFF_URL}`,
  };
}

/** Payout request status update (approved for processing / rejected). */
export function payoutUpdateEmail(data: {
  status: "APPROVED" | "REJECTED";
  name?: string | null;
  amount: number;
  reason?: string | null;
}): Email {
  const hi = `Hi${data.name ? ` ${esc(data.name)}` : ""},`;
  const approved = data.status === "APPROVED";
  return {
    subject: `Payout ${approved ? "approved" : "declined"} · ${siteConfig.name}`,
    html: shell({
      heading: approved ? "Your payout was approved ✅" : "About your payout request",
      intro: approved
        ? `${hi} your payout request of <strong>${formatPrice(data.amount)}</strong> has been approved and is queued for processing. We'll notify you once it's paid.`
        : `${hi} your payout request of <strong>${formatPrice(data.amount)}</strong> couldn't be approved${
            data.reason ? `: <em>${esc(data.reason)}</em>` : ""
          }. The amount has been returned to your available balance — you can request it again.`,
      ctaLabel: "View payouts",
      ctaUrl: AFF_URL,
    }),
    text: `Payout ${approved ? "approved" : "declined"}: ${formatPrice(data.amount)}. ${AFF_URL}`,
  };
}

/** Payout processed notification. */
export function payoutEmail(data: {
  name?: string | null;
  amount: number;
  method?: string | null;
  reference?: string | null;
}): Email {
  const hi = `Hi${data.name ? ` ${esc(data.name)}` : ""},`;
  return {
    subject: `Payout processed · ${siteConfig.name}`,
    html: shell({
      heading: "Your payout is on the way 🏦",
      intro: `${hi} we've processed your payout of <strong>${formatPrice(data.amount)}</strong>${
        data.method ? ` via ${data.method.replace(/_/g, " ").toLowerCase()}` : ""
      }${data.reference ? ` (ref ${data.reference})` : ""}.`,
      ctaLabel: "View payout history",
      ctaUrl: AFF_URL,
    }),
    text: `Payout of ${formatPrice(data.amount)} processed. ${AFF_URL}`,
  };
}

/**
 * Marketing campaign email — supports a hero image, free-form body, a tracked CTA
 * button and an open-tracking pixel. `ctaUrl` should already be the click-tracking
 * URL; `openUrl` is the 1×1 pixel endpoint.
 */
export function marketingEmail(data: {
  title: string;
  body: string;
  imageUrl?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  openUrl?: string | null;
  name?: string | null;
  /** Signed one-click unsubscribe link (`lib/marketing/consent.ts`). Marketing
   *  email must always carry one; omitted only for admin test sends. */
  unsubscribeUrl?: string | null;
  /** Store address line for the footer (from settings), when known. */
  address?: string | null;
}): Email {
  const greeting = data.name ? `<p style="margin:0 0 14px;font-size:15px;line-height:24px;color:#3b4159">Hi ${escapeBasic(data.name.split(" ")[0])},</p>` : "";
  const bodyHtml = data.body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:24px;color:#3b4159">${escapeBasic(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const image = data.imageUrl
    ? `<tr><td style="background:#f6f1e7"><img src="${data.imageUrl}" alt="" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0"></td></tr>`
    : "";
  // Turmeric button with indigo ink — the storefront's primary promo action.
  const cta =
    data.ctaText && data.ctaUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px"><tr><td style="background:#f8c143;border-radius:10px;border-bottom:3px solid #d99a1e"><a href="${data.ctaUrl}" style="display:inline-block;padding:14px 28px;color:#141c32;text-decoration:none;font-size:15px;font-weight:700;font-family:Arial,Helvetica,sans-serif">${escapeBasic(data.ctaText)} &rarr;</a></td></tr></table>`
      : "";
  const pixel = data.openUrl
    ? `<img src="${data.openUrl}" alt="" width="1" height="1" style="display:block;width:1px;height:1px;opacity:0">`
    : "";
  const unsub = data.unsubscribeUrl
    ? `You're receiving this because you have an account with ${siteConfig.name}. <a href="${data.unsubscribeUrl}" style="color:#4a5068;text-decoration:underline">Unsubscribe from marketing emails</a> — order and delivery updates will still reach you.`
    : `Test send — not delivered to customers.`;

  const html = `<!doctype html>
<html lang="en">
  <head><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"></head>
  <body style="margin:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;color:#141c32">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fcfaf6;border-radius:16px;overflow:hidden;border:1px solid #e7e1d3">
          <tr><td style="background:#253776;padding:20px 28px">
            <!--NUTRIYET_BRAND-->
          </td></tr>
          <tr><td style="height:3px;background:#c99a3f;line-height:3px;font-size:0">&nbsp;</td></tr>
          ${image}
          <tr><td style="padding:30px 28px 32px">
            <p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:700;color:#8b5500">From the Mithila kitchen</p>
            <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:32px;font-weight:normal;color:#141c32">${escapeBasic(data.title)}</h1>
            ${greeting}
            ${bodyHtml}
            ${cta}
          </td></tr>
          <tr><td style="padding:20px 28px 24px;border-top:1px solid #efe9dc;background:#f6f1e7;font-size:12px;line-height:19px;color:#7d8196">
            <strong style="color:#4a5068">${siteConfig.name}</strong> · Rooted in tradition. Made for today.<br>
            ${data.address ? `${escapeBasic(data.address)} · ` : ""}<a href="mailto:${siteConfig.contact.email}" style="color:#4a5068">${siteConfig.contact.email}</a><br><br>
            ${unsub}
          </td></tr>
        </table>
      </td></tr>
    </table>
    ${pixel}
  </body>
</html>`;

  const textFooter = data.unsubscribeUrl ? `\n\n—\nUnsubscribe from marketing emails: ${data.unsubscribeUrl}` : "";
  const textCta = data.ctaUrl ? `\n\n${data.ctaText ?? "Shop now"}: ${data.ctaUrl}` : "";
  return {
    subject: data.title,
    html,
    text: `${data.title}\n\n${data.body}${textCta}${textFooter}`,
  };
}

function escapeBasic(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
