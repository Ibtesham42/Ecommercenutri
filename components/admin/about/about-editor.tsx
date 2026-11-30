"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleDashed, ExternalLink, EyeOff, Loader2, Plus, RotateCcw, Send, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FieldGroup, ImageField, LinesField, RowControls, TextField, move } from "@/components/admin/about/about-fields";
import { SocialLinksEditor } from "@/components/admin/about/social-links-editor";
import { discardAboutDraft, publishAbout, saveAboutDraft } from "@/lib/actions/admin/about";
import {
  ABOUT_SECTIONS,
  MAX_GALLERY,
  MAX_TEAM,
  memberReady,
  sectionBlocker,
  type AboutContent,
  type TeamMember,
} from "@/lib/about-content";
import type { SocialLink } from "@/lib/social-links";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "layout", label: "Page layout" },
  { key: "hero", label: "Hero" },
  { key: "story", label: "Story & roots" },
  { key: "founder", label: "Founder" },
  { key: "team", label: "Team" },
  { key: "values", label: "Mission & values" },
  { key: "photos", label: "Behind the brand" },
  { key: "social", label: "Social" },
  { key: "closing", label: "Shop & closing" },
] as const;
type Tab = (typeof TABS)[number]["key"];

const fmt = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso)) : null;

export function AboutEditor({
  initial,
  publishedAt,
  draftSavedAt,
  hasUnpublished,
  socialLinks,
  socialSaved,
  cloudinaryReady,
}: {
  initial: AboutContent;
  publishedAt: string | null;
  draftSavedAt: string | null;
  hasUnpublished: boolean;
  socialLinks: SocialLink[];
  socialSaved: boolean;
  cloudinaryReady: boolean;
}) {
  const router = useRouter();
  const [c, setC] = useState<AboutContent>(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const [tab, setTab] = useState<Tab>("layout");
  const [status, setStatus] = useState({ publishedAt, draftSavedAt, hasUnpublished });
  const [busy, start] = useTransition();
  const [action, setAction] = useState<"draft" | "publish" | "preview" | "discard" | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const dirty = JSON.stringify(c) !== baseline;
  const enabledSocial = socialLinks.filter((l) => l.enabled).length;

  // Leaving with unsaved edits asks first.
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const set = <K extends keyof AboutContent>(key: K, value: AboutContent[K]) => setC((prev) => ({ ...prev, [key]: value }));
  const patch = <K extends Exclude<keyof AboutContent, "sections">>(key: K, value: Partial<AboutContent[K]>) =>
    setC((prev) => ({ ...prev, [key]: { ...prev[key], ...value } }));

  function run(kind: "draft" | "publish" | "preview") {
    // Preview opens synchronously (popup blockers), then loads once the draft is saved.
    const win = kind === "preview" ? window.open("about:blank", "_blank") : null;
    setAction(kind);
    start(async () => {
      const res = kind === "publish" ? await publishAbout(c) : await saveAboutDraft(c);
      setAction(null);
      if (!res.ok) {
        win?.close();
        toast.error(res.error);
        return;
      }
      setBaseline(JSON.stringify(c));
      if (kind === "publish") {
        const at = (res.data as { publishedAt: string } | undefined)?.publishedAt ?? new Date().toISOString();
        setStatus({ publishedAt: at, draftSavedAt: null, hasUnpublished: false });
        toast.success("Published — the About page is updated.");
      } else {
        const at = (res.data as { savedAt: string } | undefined)?.savedAt ?? new Date().toISOString();
        setStatus((s) => ({ ...s, draftSavedAt: at, hasUnpublished: true }));
        if (kind === "draft") toast.success("Draft saved. The live page is unchanged until you publish.");
        if (win) win.location.href = "/about/preview";
      }
      router.refresh();
    });
  }

  function discard() {
    setAction("discard");
    start(async () => {
      const res = await discardAboutDraft();
      setAction(null);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Unpublished changes discarded.");
      router.refresh();
      // Reload so the editor shows the published version again.
      window.location.reload();
    });
  }

  const statusLine = useMemo(() => {
    if (dirty) return { tone: "text-haldi-text", text: "You have unsaved edits." };
    if (status.hasUnpublished) return { tone: "text-haldi-text", text: `Draft saved ${fmt(status.draftSavedAt) ?? ""} · not yet published.` };
    if (status.publishedAt) return { tone: "text-leaf-text", text: `Published ${fmt(status.publishedAt)}.` };
    return { tone: "text-muted-foreground", text: "Showing the default content. Nothing has been published from here yet." };
  }, [dirty, status]);

  // ---------------------------------------------------------- tab bodies --
  const team = c.team.members;
  const setTeam = (members: TeamMember[]) => patch("team", { members });
  const setMember = (id: string, next: Partial<TeamMember>) => setTeam(team.map((m) => (m.id === id ? { ...m, ...next } : m)));

  const body: Record<Tab, React.ReactNode> = {
    layout: (
      <FieldGroup
        title="Sections on the page"
        description="Turn sections on or off and change their order. The hero always comes first. Sections waiting for content stay hidden on the live page and show as placeholders in Preview."
      >
        <ol className="divide-y rounded-lg border">
          {c.sections.map((s, i) => {
            const meta = ABOUT_SECTIONS[s.key];
            const blocker = sectionBlocker(c, s.key, enabledSocial);
            const live = s.enabled && !blocker;
            return (
              <li key={s.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:flex-nowrap">
                <span className="w-6 shrink-0 text-center text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{meta.label}</p>
                  <p className={cn("mt-0.5 flex items-center gap-1.5 text-xs", live ? "text-leaf-text" : "text-muted-foreground")}>
                    {live ? (
                      <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                    ) : s.enabled ? (
                      <CircleDashed className="size-3.5 shrink-0" aria-hidden />
                    ) : (
                      <EyeOff className="size-3.5 shrink-0" aria-hidden />
                    )}
                    {live ? "Shown on the live page" : s.enabled ? blocker : "Turned off"}
                  </p>
                </div>
                <Switch
                  checked={s.enabled}
                  onCheckedChange={(v) => set("sections", c.sections.map((x) => (x.key === s.key ? { ...x, enabled: v } : x)))}
                  aria-label={`Show ${meta.label}`}
                />
                <RowControls index={i} count={c.sections.length} onMove={(to) => set("sections", move(c.sections, i, to))} label={meta.label} />
              </li>
            );
          })}
        </ol>
      </FieldGroup>
    ),

    hero: (
      <FieldGroup title="Hero" description="The first thing visitors see.">
        <TextField label="Small heading above the title" value={c.hero.eyebrow} onChange={(v) => patch("hero", { eyebrow: v })} max={60} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Main heading" value={c.hero.title} onChange={(v) => patch("hero", { title: v })} max={120} />
          <TextField label="Second line (shown in italic indigo)" value={c.hero.titleAccent} onChange={(v) => patch("hero", { titleAccent: v })} max={120} />
        </div>
        <TextField label="Introduction" value={c.hero.intro} onChange={(v) => patch("hero", { intro: v })} max={900} multiline rows={4} />
        <ImageField
          label="Hero image"
          hint="Leave empty to use your makhana product photography automatically. A tall (portrait) photo works best."
          value={c.hero.image}
          onChange={(image) => patch("hero", { image })}
          cloudinaryReady={cloudinaryReady}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Main button text" value={c.hero.primaryLabel} onChange={(v) => patch("hero", { primaryLabel: v })} max={40} />
          <TextField
            label="Main button link"
            value={c.hero.primaryHref}
            onChange={(v) => patch("hero", { primaryHref: v })}
            placeholder="Automatic: the makhana category"
            hint="A page on the site like /products, or leave empty for the makhana category."
          />
          <TextField label="Second button text" value={c.hero.secondaryLabel} onChange={(v) => patch("hero", { secondaryLabel: v })} max={40} />
          <TextField
            label="Second button link"
            value={c.hero.secondaryHref}
            onChange={(v) => patch("hero", { secondaryHref: v })}
            hint="#roots jumps to the Mithila section. Hidden if that section is off."
          />
        </div>
      </FieldGroup>
    ),

    story: (
      <div className="space-y-5">
        <FieldGroup title="Why we exist" description="Separate paragraphs with a blank line.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.story.eyebrow} onChange={(v) => patch("story", { eyebrow: v })} max={60} />
            <TextField label="Heading" value={c.story.title} onChange={(v) => patch("story", { title: v })} max={140} />
          </div>
          <TextField label="Our story" value={c.story.body} onChange={(v) => patch("story", { body: v })} max={3000} multiline rows={6} />
          <TextField label="“Why we started” heading" value={c.story.whyTitle} onChange={(v) => patch("story", { whyTitle: v })} max={100} />
          <TextField label="Why we started" value={c.story.whyBody} onChange={(v) => patch("story", { whyBody: v })} max={2000} multiline rows={4} />
        </FieldGroup>
        <FieldGroup title="Our Mithila / Bihar connection">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.mithila.eyebrow} onChange={(v) => patch("mithila", { eyebrow: v })} max={60} />
            <TextField label="Heading" value={c.mithila.title} onChange={(v) => patch("mithila", { title: v })} max={140} />
          </div>
          <TextField label="Text" value={c.mithila.body} onChange={(v) => patch("mithila", { body: v })} max={3000} multiline rows={6} />
          <ImageField
            label="Section photo (optional)"
            hint="A real photo from Mithila — your kitchen, a market, makhana ponds. Leave empty for a text-only layout."
            value={c.mithila.image}
            onChange={(image) => patch("mithila", { image })}
            cloudinaryReady={cloudinaryReady}
          />
          <label className="flex items-start gap-3 rounded-lg border p-3">
            <Switch checked={c.mithila.showJourney} onCheckedChange={(v) => patch("mithila", { showJourney: v })} className="mt-0.5" />
            <span className="text-sm">
              <span className="font-medium">Show the “pond → pop → kitchen” makhana journey</span>
              <span className="block text-xs text-muted-foreground">Three steps illustrated with your journal and product photos.</span>
            </span>
          </label>
        </FieldGroup>
      </div>
    ),

    founder: (
      <FieldGroup title="Founder message" description="Hidden on the live page until a message is written. Write it in your own words — separate paragraphs with a blank line.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Small heading" value={c.founder.eyebrow} onChange={(v) => patch("founder", { eyebrow: v })} max={80} />
          <TextField label="Heading" value={c.founder.title} onChange={(v) => patch("founder", { title: v })} max={140} />
        </div>
        <TextField label="Message" value={c.founder.message} onChange={(v) => patch("founder", { message: v })} max={3000} multiline rows={7} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name (signature)" value={c.founder.name} onChange={(v) => patch("founder", { name: v })} max={80} />
          <TextField label="Designation" value={c.founder.role} onChange={(v) => patch("founder", { role: v })} max={80} />
        </div>
        <ImageField
          label="Founder photograph"
          hint="A real photograph of the founder only — never a stock image."
          value={c.founder.photo}
          onChange={(photo) => patch("founder", { photo })}
          cloudinaryReady={cloudinaryReady}
          altHint="Leave empty to use “Portrait of <name>”."
        />
      </FieldGroup>
    ),

    team: (
      <FieldGroup
        title="Team profiles"
        description="A profile appears on the live page once it has a name and is switched on. Empty slots are placeholders, visible only in Preview. Use real photographs only."
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={team.length >= MAX_TEAM}
            onClick={() => setTeam([...team, { id: `member-${Date.now().toString(36)}`, name: "", role: "", bio: "", photo: { url: "", alt: "" }, visible: true }])}
          >
            <Plus className="size-4" /> Add member
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Small heading" value={c.team.eyebrow} onChange={(v) => patch("team", { eyebrow: v })} max={80} />
          <TextField label="Heading" value={c.team.title} onChange={(v) => patch("team", { title: v })} max={120} />
        </div>
        <TextField label="Introduction (optional)" value={c.team.intro} onChange={(v) => patch("team", { intro: v })} max={600} multiline rows={2} />
        <ol className="space-y-4">
          {team.map((m, i) => {
            const label = m.name.trim() || `Team member ${i + 1}`;
            return (
              <li key={m.id} className="rounded-lg border bg-background p-3 sm:p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <p className="min-w-0 flex-1 text-sm font-semibold">
                    {label}
                    {!memberReady(m) && (
                      <span className="ml-2 rounded-full bg-haldi-wash px-2 py-0.5 text-[11px] font-semibold text-haldi-text">
                        {m.visible ? "Placeholder — add a name to publish" : "Hidden"}
                      </span>
                    )}
                  </p>
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Switch checked={m.visible} onCheckedChange={(v) => setMember(m.id, { visible: v })} aria-label={`Show ${label}`} />
                    <span className="max-sm:sr-only">{m.visible ? "Shown" : "Hidden"}</span>
                  </label>
                  <RowControls index={i} count={team.length} onMove={(to) => setTeam(move(team, i, to))} onRemove={() => setTeam(team.filter((x) => x.id !== m.id))} label={label} />
                </div>
                <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                  <ImageField
                    label="Photograph"
                    value={m.photo}
                    onChange={(photo) => setMember(m.id, { photo })}
                    cloudinaryReady={cloudinaryReady}
                    hint="Portrait (4:5) works best. No photo shows their initials."
                    altHint="Leave empty to use “Portrait of <name>”."
                  />
                  <div className="space-y-4">
                    <TextField label="Name" value={m.name} onChange={(v) => setMember(m.id, { name: v })} max={80} />
                    <TextField label="Designation" value={m.role} onChange={(v) => setMember(m.id, { role: v })} max={80} />
                    <TextField label="Short description" value={m.bio} onChange={(v) => setMember(m.id, { bio: v })} max={600} multiline rows={3} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </FieldGroup>
    ),

    values: (
      <div className="space-y-5">
        <FieldGroup title="Mission & vision" description="Hidden on the live page until at least one is written.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.mission.eyebrow} onChange={(v) => patch("mission", { eyebrow: v })} max={80} />
            <TextField label="Heading" value={c.mission.title} onChange={(v) => patch("mission", { title: v })} max={120} />
          </div>
          <TextField label="Our mission" value={c.mission.mission} onChange={(v) => patch("mission", { mission: v })} max={1200} multiline rows={4} />
          <TextField label="Our vision" value={c.mission.vision} onChange={(v) => patch("mission", { vision: v })} max={1200} multiline rows={4} />
          <TextField label="Values heading" value={c.mission.valuesTitle} onChange={(v) => patch("mission", { valuesTitle: v })} max={80} />
          <div className="space-y-3">
            <p className="text-sm font-medium">Values (up to 8)</p>
            {c.mission.values.map((s, i) => (
              <div key={i} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] sm:items-end">
                <TextField label={`Value ${i + 1}`} value={s.title} onChange={(v) => patch("mission", { values: c.mission.values.map((x, j) => (j === i ? { ...x, title: v } : x)) })} max={60} />
                <TextField label="Description" value={s.desc} onChange={(v) => patch("mission", { values: c.mission.values.map((x, j) => (j === i ? { ...x, desc: v } : x)) })} max={240} />
                <RowControls
                  index={i}
                  count={c.mission.values.length}
                  onMove={(to) => patch("mission", { values: move(c.mission.values, i, to) })}
                  onRemove={() => patch("mission", { values: c.mission.values.filter((_, j) => j !== i) })}
                  label={`value ${i + 1}`}
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={c.mission.values.length >= 8}
              onClick={() => patch("mission", { values: [...c.mission.values, { title: "", desc: "" }] })}
            >
              <Plus className="size-4" /> Add value
            </Button>
          </div>
        </FieldGroup>
        <FieldGroup title="Food philosophy">
          <TextField label="Small heading" value={c.philosophy.eyebrow} onChange={(v) => patch("philosophy", { eyebrow: v })} max={60} />
          <TextField label="Quote" value={c.philosophy.quote} onChange={(v) => patch("philosophy", { quote: v })} max={240} />
          <TextField label="Text" value={c.philosophy.body} onChange={(v) => patch("philosophy", { body: v })} max={1500} multiline rows={4} />
          <LinesField label="Our promise" value={c.philosophy.promise} onChange={(v) => patch("philosophy", { promise: v })} hint="One short phrase per line (up to 8)." rows={5} />
          <div className="grid gap-4 md:grid-cols-2">
            <LinesField label="What we don't do" value={c.philosophy.dont} onChange={(v) => patch("philosophy", { dont: v })} rows={5} />
            <LinesField label="What we believe in" value={c.philosophy.do} onChange={(v) => patch("philosophy", { do: v })} rows={5} />
          </div>
        </FieldGroup>
        <FieldGroup title="Quality & product selection">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.quality.eyebrow} onChange={(v) => patch("quality", { eyebrow: v })} max={60} />
            <TextField label="Heading" value={c.quality.title} onChange={(v) => patch("quality", { title: v })} max={140} />
          </div>
          <TextField label="Text" value={c.quality.body} onChange={(v) => patch("quality", { body: v })} max={1500} multiline rows={3} />
          <TextField label="Side note" value={c.quality.note} onChange={(v) => patch("quality", { note: v })} max={800} multiline rows={3} />
          <div className="space-y-3">
            <p className="text-sm font-medium">Steps</p>
            {c.quality.steps.map((s, i) => (
              <div key={i} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] sm:items-end">
                <TextField label={`Step ${i + 1}`} value={s.title} onChange={(v) => patch("quality", { steps: c.quality.steps.map((x, j) => (j === i ? { ...x, title: v } : x)) })} max={60} />
                <TextField label="Description" value={s.desc} onChange={(v) => patch("quality", { steps: c.quality.steps.map((x, j) => (j === i ? { ...x, desc: v } : x)) })} max={240} />
                <RowControls
                  index={i}
                  count={c.quality.steps.length}
                  onMove={(to) => patch("quality", { steps: move(c.quality.steps, i, to) })}
                  onRemove={() => patch("quality", { steps: c.quality.steps.filter((_, j) => j !== i) })}
                  label={`step ${i + 1}`}
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={c.quality.steps.length >= 8}
              onClick={() => patch("quality", { steps: [...c.quality.steps, { title: "", desc: "" }] })}
            >
              <Plus className="size-4" /> Add step
            </Button>
          </div>
        </FieldGroup>
      </div>
    ),

    photos: (
      <FieldGroup
        title="Behind the brand"
        description="Real photographs of your products, kitchen, packing and team. Hidden until a photo is added. The first photo is shown largest."
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={c.gallery.photos.length >= MAX_GALLERY}
            onClick={() => patch("gallery", { photos: [...c.gallery.photos, { id: `photo-${Date.now().toString(36)}`, url: "", alt: "", caption: "" }] })}
          >
            <Plus className="size-4" /> Add photo
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Small heading" value={c.gallery.eyebrow} onChange={(v) => patch("gallery", { eyebrow: v })} max={60} />
          <TextField label="Heading" value={c.gallery.title} onChange={(v) => patch("gallery", { title: v })} max={140} />
        </div>
        <TextField label="Introduction (optional)" value={c.gallery.intro} onChange={(v) => patch("gallery", { intro: v })} max={600} multiline rows={2} />
        {c.gallery.photos.length === 0 && (
          <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">No photos yet — use “Add photo”.</p>
        )}
        <ol className="grid gap-4 md:grid-cols-2">
          {c.gallery.photos.map((p, i) => (
            <li key={p.id} className="rounded-lg border bg-background p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">Photo {i + 1}{i === 0 ? " · shown largest" : ""}</p>
                <RowControls
                  index={i}
                  count={c.gallery.photos.length}
                  onMove={(to) => patch("gallery", { photos: move(c.gallery.photos, i, to) })}
                  onRemove={() => patch("gallery", { photos: c.gallery.photos.filter((x) => x.id !== p.id) })}
                  label={`photo ${i + 1}`}
                />
              </div>
              <ImageField
                label="Photo"
                value={{ url: p.url, alt: p.alt }}
                onChange={(img) => patch("gallery", { photos: c.gallery.photos.map((x) => (x.id === p.id ? { ...x, ...img } : x)) })}
                cloudinaryReady={cloudinaryReady}
              />
              <div className="mt-3">
                <TextField
                  label="Caption (optional)"
                  value={p.caption}
                  onChange={(v) => patch("gallery", { photos: c.gallery.photos.map((x) => (x.id === p.id ? { ...x, caption: v } : x)) })}
                  max={160}
                />
              </div>
            </li>
          ))}
        </ol>
      </FieldGroup>
    ),

    social: (
      <div className="space-y-5">
        <FieldGroup title="“Follow our journey” section" description="Part of the page content — saved with Save draft / Publish.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.social.eyebrow} onChange={(v) => patch("social", { eyebrow: v })} max={60} />
            <TextField label="Heading" value={c.social.title} onChange={(v) => patch("social", { title: v })} max={140} />
          </div>
          <TextField label="Text" value={c.social.intro} onChange={(v) => patch("social", { intro: v })} max={400} multiline rows={2} />
        </FieldGroup>
        <SocialLinksEditor initial={socialLinks} saved={socialSaved} />
      </div>
    ),

    closing: (
      <div className="space-y-5">
        <FieldGroup title="Closing call to action">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Heading" value={c.cta.title} onChange={(v) => patch("cta", { title: v })} max={120} />
            <TextField label="Second part (italic indigo)" value={c.cta.accent} onChange={(v) => patch("cta", { accent: v })} max={120} />
            <TextField label="Main button text" value={c.cta.primaryLabel} onChange={(v) => patch("cta", { primaryLabel: v })} max={40} />
            <TextField label="Main button link" value={c.cta.primaryHref} onChange={(v) => patch("cta", { primaryHref: v })} hint="e.g. /products" />
            <TextField label="Second button text" value={c.cta.secondaryLabel} onChange={(v) => patch("cta", { secondaryLabel: v })} max={40} />
            <TextField label="Second button link" value={c.cta.secondaryHref} onChange={(v) => patch("cta", { secondaryHref: v })} hint="e.g. /blog" />
          </div>
        </FieldGroup>
        <FieldGroup title="Makhana products section" description="Shows your in-stock makhana automatically.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.products.eyebrow} onChange={(v) => patch("products", { eyebrow: v })} max={60} />
            <TextField label="Heading" value={c.products.title} onChange={(v) => patch("products", { title: v })} max={140} />
          </div>
          <TextField label="Text" value={c.products.subtitle} onChange={(v) => patch("products", { subtitle: v })} max={300} />
        </FieldGroup>
        <FieldGroup title="Shop by category section" description="Shows your live categories automatically. Off by default.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Small heading" value={c.pantry.eyebrow} onChange={(v) => patch("pantry", { eyebrow: v })} max={60} />
            <TextField label="Heading" value={c.pantry.title} onChange={(v) => patch("pantry", { title: v })} max={140} />
          </div>
          <TextField label="Text" value={c.pantry.subtitle} onChange={(v) => patch("pantry", { subtitle: v })} max={300} />
        </FieldGroup>
      </div>
    ),
  };

  const working = (k: typeof action) => busy && action === k;

  return (
    <div className="space-y-5">
      {/* Action bar — sticky so Save / Publish are always in reach. */}
      <div className="sticky top-14 z-20 -mx-4 border-y bg-background/95 px-4 py-3 backdrop-blur lg:top-0 lg:mx-0 lg:rounded-xl lg:border">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className={cn("min-w-0 basis-full text-sm font-medium sm:basis-auto sm:flex-1", statusLine.tone)} role="status" aria-live="polite">
            {statusLine.text}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {status.hasUnpublished && !dirty && (
              <Button type="button" variant="ghost" size="sm" className="gap-1.5" disabled={busy} onClick={() => setConfirmDiscard(true)}>
                {working("discard") ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                Discard draft
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" className="gap-1.5" disabled={busy} onClick={() => run("preview")}>
              {working("preview") ? <Loader2 className="size-4 animate-spin" /> : <ExternalLink className="size-4" />}
              Preview
            </Button>
            <Button type="button" variant="outline" size="sm" className="gap-1.5" disabled={busy || !dirty} onClick={() => run("draft")}>
              {working("draft") ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save draft
            </Button>
            <Button type="button" size="sm" className="gap-1.5" disabled={busy || (!dirty && !status.hasUnpublished)} onClick={() => setConfirmPublish(true)}>
              {working("publish") ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              Publish
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="About page editor sections" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
          <ul className="flex gap-1.5 lg:sticky lg:top-24 lg:flex-col">
            {TABS.map((t) => (
              <li key={t.key} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setTab(t.key)}
                  aria-current={tab === t.key ? "page" : undefined}
                  className={cn(
                    "flex h-10 w-full items-center rounded-lg px-3 text-left text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    tab === t.key ? "bg-brand-wash font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">{body[tab]}</div>
      </div>

      <AlertDialog open={confirmPublish} onOpenChange={setConfirmPublish}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Publish the About page?</AlertDialogTitle>
            <AlertDialogDescription>
              Your changes go live on nutriyet.in/about straight away. Sections still waiting for content stay hidden. Use Preview first if you want to check.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction onClick={() => run("publish")}>Publish now</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard the saved draft?</AlertDialogTitle>
            <AlertDialogDescription>The editor goes back to what is live now. The live page isn&apos;t affected.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep draft</AlertDialogCancel>
            <AlertDialogAction onClick={discard}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
