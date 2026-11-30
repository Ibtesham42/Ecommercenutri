"use client";

import { useId } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import type { AboutImage } from "@/lib/about-content";
import { cn } from "@/lib/utils";

/** A titled group of fields (one editor "card"). */
export function FieldGroup({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  max,
  placeholder,
  multiline,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  max?: number;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const id = useId();
  const over = max != null && value.length > max;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {max != null && (
          <span className={cn("text-[11px] tabular-nums text-muted-foreground", over && "font-semibold text-destructive")}>
            {value.length}/{max}
          </span>
        )}
      </div>
      {multiline ? (
        <Textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={over || undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
      ) : (
        <Input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={over || undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

/** One item per line ↔ string[] (promise words, do / don't lists). */
export function LinesField({
  label,
  value,
  onChange,
  hint,
  rows = 4,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  hint?: string;
  rows?: number;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        value={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n").map((l) => l.replace(/^\s+/, "")).filter((l, i, a) => l.trim() || i === a.length - 1))}
        onBlur={(e) => onChange(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean))}
      />
      <p className="text-xs text-muted-foreground">{hint ?? "One item per line."}</p>
    </div>
  );
}

/** Upload / replace / remove + alt text, through the existing direct-to-Cloudinary field. */
export function ImageField({
  label,
  value,
  onChange,
  cloudinaryReady,
  hint,
  altHint = "Describe the photo for people using screen readers, e.g. “Founder at the makhana pond in Darbhanga”.",
}: {
  label: string;
  value: AboutImage;
  onChange: (v: AboutImage) => void;
  cloudinaryReady: boolean;
  hint?: string;
  altHint?: string;
}) {
  const altId = useId();
  return (
    <div className="space-y-2 rounded-lg border border-dashed p-3">
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      <ImageUploadField
        value={value.url}
        onChange={(url) => onChange({ ...value, url })}
        cloudinaryReady={cloudinaryReady}
        folder="about"
        kind="image"
        successMessage="Photo uploaded — remember to save."
      />
      {value.url && (
        <div className="space-y-1">
          <Label htmlFor={altId} className="text-xs">
            Alt text
          </Label>
          <Input id={altId} value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} maxLength={160} />
          <p className="text-[11px] text-muted-foreground">{altHint}</p>
        </div>
      )}
    </div>
  );
}

/** Up / down / remove controls for list rows (keyboard + touch friendly, unlike drag-only). */
export function RowControls({
  index,
  count,
  onMove,
  onRemove,
  label,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove?: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button type="button" variant="ghost" size="icon" className="size-9" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Move ${label} up`}>
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown className="size-4" />
      </Button>
      {onRemove && (
        <Button type="button" variant="ghost" size="icon" className="size-9 text-muted-foreground hover:text-destructive" onClick={onRemove} aria-label={`Remove ${label}`}>
          <Trash2 className="size-4" />
        </Button>
      )}
    </div>
  );
}

export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
