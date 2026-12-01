"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { utmFromSearchParams } from "@/lib/utm";

const SOURCES = ["instagram", "facebook", "whatsapp", "youtube", "email", "google", "creator"] as const;
const MEDIUMS = ["social", "paid", "story", "reel", "bio", "message", "email", "creator"] as const;

/**
 * Campaign link builder: one tagged link per post/story/creator so the Admin
 * traffic-source report (and GA4) can tell which one brought each visit.
 * Values are normalised exactly as the storefront stores them (lib/utm.ts).
 */
export function UtmLinkBuilder({ siteUrl }: { siteUrl: string }) {
  const [page, setPage] = useState(siteUrl);
  const [source, setSource] = useState<string>("instagram");
  const [medium, setMedium] = useState<string>("social");
  const [campaign, setCampaign] = useState("");
  const [content, setContent] = useState("");

  const link = useMemo(() => {
    let url: URL;
    try {
      url = new URL(page.trim() || siteUrl);
    } catch {
      return null;
    }
    const raw = new URLSearchParams({
      utm_source: source,
      utm_medium: medium,
      ...(campaign ? { utm_campaign: campaign.replace(/\s+/g, "-") } : {}),
      ...(content ? { utm_content: content.replace(/\s+/g, "-") } : {}),
    });
    const utm = utmFromSearchParams(raw);
    if (!utm) return null;
    url.searchParams.set("utm_source", utm.source);
    if (utm.medium) url.searchParams.set("utm_medium", utm.medium);
    if (utm.campaign) url.searchParams.set("utm_campaign", utm.campaign);
    if (utm.content) url.searchParams.set("utm_content", utm.content);
    return url.toString();
  }, [page, source, medium, campaign, content, siteUrl]);

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div>
        <h3 className="text-sm font-semibold">Campaign link builder</h3>
        <p className="text-xs text-muted-foreground">
          Use a tagged link in every post, story, bio and creator brief to see which one brings visitors.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="utm-page">Page link</Label>
          <Input id="utm-page" value={page} onChange={(e) => setPage(e.target.value)} placeholder={siteUrl} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="utm-source">Where it is posted</Label>
          <select
            id="utm-source"
            className="h-9 w-full rounded-md border bg-transparent px-2 text-sm"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="utm-medium">Type</Label>
          <select
            id="utm-medium"
            className="h-9 w-full rounded-md border bg-transparent px-2 text-sm"
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
          >
            {MEDIUMS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="utm-campaign">Campaign</Label>
          <Input id="utm-campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="december-makhana" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="utm-content">Post or creator (optional)</Label>
          <Input id="utm-content" value={content} onChange={(e) => setContent(e.target.value)} placeholder="reel-01 or creator-name" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Input readOnly value={link ?? "Enter a valid page link"} aria-label="Tagged link" className="font-mono text-xs" />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!link}
          className="shrink-0 gap-1.5"
          onClick={() =>
            link &&
            navigator.clipboard?.writeText(link).then(
              () => toast.success("Link copied"),
              () => toast.error("Couldn't copy — select and copy the link."),
            )
          }
        >
          <Copy className="size-4" aria-hidden /> Copy
        </Button>
      </div>
    </div>
  );
}
