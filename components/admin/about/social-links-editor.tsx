"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SocialIcon } from "@/components/storefront/social-icons";
import { FieldGroup, RowControls, move } from "@/components/admin/about/about-fields";
import { saveSocialLinks } from "@/lib/actions/admin/about";
import {
  MAX_SOCIAL_LINKS,
  SOCIAL_PLATFORMS,
  SOCIAL_PLATFORM_KEYS,
  socialUrlProblem,
  type SocialLink,
  type SocialPlatform,
} from "@/lib/social-links";

function LinkRow({
  link,
  index,
  count,
  showErrors,
  onChange,
  onMove,
  onRemove,
}: {
  link: SocialLink;
  index: number;
  count: number;
  showErrors: boolean;
  onChange: (l: SocialLink) => void;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const problem = socialUrlProblem(link.platform, link.url);
  const name = link.label.trim() || SOCIAL_PLATFORMS[link.platform].label;
  const showProblem = problem && (showErrors || link.url.trim().length > 0);
  return (
    <li className="rounded-lg border bg-background p-3 sm:p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-wash text-primary">
          <SocialIcon platform={link.platform} className="size-4" />
        </span>
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</p>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <Switch checked={link.enabled} onCheckedChange={(v) => onChange({ ...link, enabled: v })} aria-label={`Show ${name} on the website`} />
          <span className="max-sm:sr-only">{link.enabled ? "Shown" : "Hidden"}</span>
        </label>
        <RowControls index={index} count={count} onMove={onMove} onRemove={onRemove} label={name} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[10rem_minmax(0,12rem)_minmax(0,1fr)]">
        <div className="space-y-1">
          <Label htmlFor={`${id}-p`} className="text-xs">
            Platform
          </Label>
          <select
            id={`${id}-p`}
            value={link.platform}
            onChange={(e) => onChange({ ...link, platform: e.target.value as SocialPlatform })}
            className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {SOCIAL_PLATFORM_KEYS.map((k) => (
              <option key={k} value={k}>
                {SOCIAL_PLATFORMS[k].label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={`${id}-l`} className="text-xs">
            Display name
          </Label>
          <Input
            id={`${id}-l`}
            value={link.label}
            maxLength={40}
            placeholder={SOCIAL_PLATFORMS[link.platform].label}
            onChange={(e) => onChange({ ...link, label: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`${id}-u`} className="text-xs">
            Link
          </Label>
          <Input
            id={`${id}-u`}
            value={link.url}
            inputMode="url"
            placeholder={SOCIAL_PLATFORMS[link.platform].example}
            onChange={(e) => onChange({ ...link, url: e.target.value })}
            aria-invalid={showProblem ? true : undefined}
            aria-describedby={showProblem ? `${id}-e` : undefined}
          />
          {showProblem && (
            <p id={`${id}-e`} className="text-xs text-destructive">
              {problem}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

/** Admin → About page → Social links. Saved separately and live immediately (footer, About page, structured data). */
export function SocialLinksEditor({ initial, saved }: { initial: SocialLink[]; saved: boolean }) {
  const router = useRouter();
  const [links, setLinks] = useState<SocialLink[]>(initial);
  const [baseline, setBaseline] = useState(JSON.stringify(initial));
  const [showErrors, setShowErrors] = useState(false);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(links) !== baseline;

  function add() {
    const used = new Set(links.map((l) => l.platform));
    const platform = (["instagram", "facebook", "youtube", "whatsapp", "linkedin", "x"] as SocialPlatform[]).find((p) => !used.has(p)) ?? "other";
    setLinks([...links, { id: `link-${Date.now().toString(36)}`, platform, label: "", url: "", enabled: true }]);
  }

  function save() {
    const bad = links.find((l) => socialUrlProblem(l.platform, l.url));
    if (bad) {
      setShowErrors(true);
      toast.error("Fix the highlighted link before saving.");
      return;
    }
    start(async () => {
      const res = await saveSocialLinks(links);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setBaseline(JSON.stringify(links));
      toast.success("Social links saved — live on the website now.");
      router.refresh();
    });
  }

  return (
    <FieldGroup
      title="Social links"
      description="Your official profiles. Only links that are switched on are shown — in the footer, on the About page and in search-engine data. Saved separately from the page content and live as soon as you save."
    >
      {!saved && links.length > 0 && (
        <p className="rounded-md bg-brand-wash px-3 py-2 text-xs text-foreground/80">
          These are the links already saved in your store settings. Check them, then save to manage them here from now on.
        </p>
      )}
      {links.length ? (
        <ul className="space-y-3">
          {links.map((l, i) => (
            <LinkRow
              key={l.id}
              link={l}
              index={i}
              count={links.length}
              showErrors={showErrors}
              onChange={(next) => setLinks(links.map((x) => (x.id === l.id ? next : x)))}
              onMove={(to) => setLinks(move(links, i, to))}
              onRemove={() => setLinks(links.filter((x) => x.id !== l.id))}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No social links yet. Add your official Instagram, Facebook, YouTube or WhatsApp link.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Button type="button" variant="outline" onClick={add} disabled={links.length >= MAX_SOCIAL_LINKS} className="gap-1.5">
          <Plus className="size-4" /> Add link
        </Button>
        <Button type="button" onClick={save} disabled={pending || (!dirty && saved)} className="gap-1.5">
          {pending && <Loader2 className="size-4 animate-spin" />}
          {dirty || !saved ? "Save social links" : "Saved"}
        </Button>
      </div>
    </FieldGroup>
  );
}
