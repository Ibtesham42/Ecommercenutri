"use client";

import { useEffect } from "react";
import { CONSENT_EVENT } from "@/lib/consent";
import { TAGS_READY_EVENT, emitPurchase, type PurchasePayload } from "@/lib/tracking";

/**
 * Reports a confirmed sale to GA4 / Meta. Rendered by the order success page
 * only when the server has already decided the order counts (lib/tracking.ts#
 * isPurchaseTrackable). Retries when consent is given or a tag finishes loading;
 * `emitPurchase` guarantees at most one send per order per platform.
 */
export function PurchaseEvent({ payload }: { payload: PurchasePayload }) {
  useEffect(() => {
    const send = () => emitPurchase(payload);
    send();
    window.addEventListener(CONSENT_EVENT, send);
    window.addEventListener(TAGS_READY_EVENT, send);
    return () => {
      window.removeEventListener(CONSENT_EVENT, send);
      window.removeEventListener(TAGS_READY_EVENT, send);
    };
  }, [payload]);
  return null;
}
