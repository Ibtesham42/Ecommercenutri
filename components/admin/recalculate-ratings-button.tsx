"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recalculateAllRatings } from "@/lib/actions/admin/reviews";

/** Re-syncs every product's star rating with its approved reviews. */
export function RecalculateRatingsButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      className="gap-1.5"
      onClick={() =>
        start(async () => {
          const res = await recalculateAllRatings();
          if (!res.ok) {
            toast.error(res.error);
            return;
          }
          const changed = res.data?.changed ?? 0;
          toast.success(
            changed === 0
              ? "All product ratings already match their approved reviews."
              : `Updated ${changed} product rating${changed === 1 ? "" : "s"}.`,
          );
          router.refresh();
        })
      }
    >
      <RefreshCw className={pending ? "size-4 animate-spin motion-reduce:animate-none" : "size-4"} aria-hidden />
      Recalculate ratings
    </Button>
  );
}
