"use client";

import { useState } from "react";
import { Eye, Loader2, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { previewCampaignEmail } from "@/lib/actions/admin/marketing";
import { cn } from "@/lib/utils";

/**
 * "Preview email" for Compose: renders the real campaign email (template, brand
 * header, footer with unsubscribe) in a sandboxed frame at phone or desktop
 * width. Nothing is sent.
 */
export function EmailPreview({
  content,
  disabled,
}: {
  content: { title: string; body: string; imageUrl: string; ctaText: string; ctaUrl: string };
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [html, setHtml] = useState("");
  const [subject, setSubject] = useState("");
  const [width, setWidth] = useState<375 | 600>(375);

  async function show() {
    if (!content.title.trim() || !content.body.trim()) {
      toast.error("Add a title and message to preview the email.");
      return;
    }
    setBusy(true);
    const res = await previewCampaignEmail(content);
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setHtml(res.data!.html);
    setSubject(res.data!.subject);
    setOpen(true);
  }

  return (
    <>
      <Button type="button" variant="outline" className="w-full gap-1.5" disabled={disabled || busy} onClick={show}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Eye className="size-4" />}
        Preview email
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] gap-3 overflow-y-auto sm:max-w-[680px]">
          <DialogHeader>
            <DialogTitle>Email preview</DialogTitle>
            <DialogDescription className="truncate">
              Subject: <span className="font-medium text-foreground">{subject}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-1.5" role="group" aria-label="Preview width">
            {([375, 600] as const).map((w) => (
              <Button
                key={w}
                type="button"
                size="sm"
                variant={width === w ? "default" : "outline"}
                className="gap-1.5"
                aria-pressed={width === w}
                onClick={() => setWidth(w)}
              >
                {w === 375 ? <Smartphone className="size-3.5" /> : <Monitor className="size-3.5" />}
                {w === 375 ? "Phone" : "Desktop"}
              </Button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border bg-muted/40 p-2">
            <iframe
              title="Email preview"
              srcDoc={html}
              sandbox=""
              className={cn("mx-auto block h-[70vh] rounded-md bg-white")}
              style={{ width }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Shows your first name as a sample greeting. Links are inactive in the preview.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
