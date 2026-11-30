"use client";

import type { SegmentType } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Optional narrowing of the broad segments, stored in the segment's JSON
 *  config (no schema change). Shared by Compose and Segments. */
export type Refine = {
  buyerType: "any" | "first" | "repeat" | "high";
  /** Rupees in the UI; converted to paise in the config. */
  minSpendRupees: number;
  joinedWithinDays: number | null;
  neverOrdered: boolean;
};

export const REFINE_DEFAULT: Refine = { buyerType: "any", minSpendRupees: 1000, joinedWithinDays: null, neverOrdered: false };

type RefineConfig = {
  buyerType?: Refine["buyerType"] | null;
  minSpend?: number | null;
  joinedWithinDays?: number | null;
  neverOrdered?: boolean | null;
};

export function refineFromConfig(c: RefineConfig | null | undefined): Refine {
  return {
    buyerType: c?.buyerType ?? "any",
    minSpendRupees: c?.minSpend ? Math.round(c.minSpend / 100) : REFINE_DEFAULT.minSpendRupees,
    joinedWithinDays: c?.joinedWithinDays ?? null,
    neverOrdered: Boolean(c?.neverOrdered),
  };
}

/** The config keys for a segment type (others are nulled so nothing leaks). */
export function refineToConfig(type: SegmentType, r: Refine): RefineConfig {
  return {
    buyerType: type === "CUSTOMERS" ? r.buyerType : null,
    minSpend: type === "CUSTOMERS" && r.buyerType === "high" ? Math.max(0, Math.round(r.minSpendRupees * 100)) : null,
    joinedWithinDays: type === "ALL_USERS" ? r.joinedWithinDays : null,
    neverOrdered: type === "ALL_USERS" ? r.neverOrdered : null,
  };
}

const BUYER_OPTIONS: { value: Refine["buyerType"]; label: string; hint: string }[] = [
  { value: "any", label: "Everyone who has ordered", hint: "" },
  { value: "first", label: "First-time buyers", hint: "Exactly one order — ripe for a second-order nudge." },
  { value: "repeat", label: "Repeat customers", hint: "Two or more orders." },
  { value: "high", label: "High-value customers", hint: "Lifetime spend at or above the amount below." },
];

const field =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Controls for the refinements that apply to `type` (renders nothing otherwise).
 *  Cancelled, refunded and returned orders never count as purchases. */
export function SegmentRefinements({
  type,
  value,
  onChange,
}: {
  type: SegmentType;
  value: Refine;
  onChange: (next: Refine) => void;
}) {
  if (type === "CUSTOMERS") {
    const hint = BUYER_OPTIONS.find((o) => o.value === value.buyerType)?.hint;
    return (
      <div className="space-y-2">
        <div className="space-y-1">
          <Label className="text-xs">Which customers</Label>
          <select
            className={field}
            value={value.buyerType}
            onChange={(e) => onChange({ ...value, buyerType: e.target.value as Refine["buyerType"] })}
          >
            {BUYER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        {value.buyerType === "high" && (
          <div className="space-y-1">
            <Label className="text-xs">Lifetime spend at least (₹)</Label>
            <Input
              type="number"
              min={0}
              value={value.minSpendRupees}
              onChange={(e) => onChange({ ...value, minSpendRupees: Number(e.target.value) || 0 })}
            />
          </div>
        )}
      </div>
    );
  }
  if (type === "ALL_USERS") {
    return (
      <div className="space-y-2">
        <div className="space-y-1">
          <Label className="text-xs">Signed up within (days) — optional</Label>
          <Input
            type="number"
            min={1}
            placeholder="Any time"
            value={value.joinedWithinDays ?? ""}
            onChange={(e) => onChange({ ...value, joinedWithinDays: e.target.value ? Number(e.target.value) : null })}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={value.neverOrdered}
            onChange={(e) => onChange({ ...value, neverOrdered: e.target.checked })}
          />
          Only people who haven&apos;t ordered yet
        </label>
      </div>
    );
  }
  return null;
}
