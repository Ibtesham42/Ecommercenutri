import { cn } from "@/lib/utils";

/**
 * A Madhubani-style border strip — the double rule with a zigzag of small
 * triangles and dots that frames Mithila paintings — drawn as a repeating SVG
 * pattern in `currentColor`. Purely decorative. `id` must be unique per page.
 */
export function MithilaBorder({ id, className }: { id: string; className?: string }) {
  return (
    <svg aria-hidden focusable="false" className={cn("block h-3.5 w-full", className)}>
      <defs>
        <pattern id={id} width="20" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 1.5H20M0 12.5H20" stroke="currentColor" strokeWidth="1" />
          <path d="M0 10.5 5 4l5 6.5L15 4l5 6.5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
          <circle cx="5" cy="8.4" r="0.95" fill="currentColor" />
          <circle cx="15" cy="8.4" r="0.95" fill="currentColor" />
          <circle cx="10" cy="5" r="0.75" fill="currentColor" />
          <circle cx="0" cy="5" r="0.75" fill="currentColor" />
          <circle cx="20" cy="5" r="0.75" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="14" fill={`url(#${id})`} />
    </svg>
  );
}
