"use client";

import { useEffect, useRef } from "react";
import { cldUrl } from "@/lib/cld";
import { cn } from "@/lib/utils";
import { Marigold } from "@/components/storefront/spin/spin-motifs";

/** Segment palette (`.spin-stage` tokens in globals.css): saffron, teal,
 *  cream, coral, gold, forest. Each has its own ≥4.5:1 text colour. */
const SEGMENTS = [1, 2, 3, 4, 5, 6].map((i) => ({
  fill: `var(--spin-s${i})`,
  text: `var(--spin-s${i}-fg)`,
}));
/** Saffron and gold read alike side by side — treat them as one family. */
const FAMILY = [0, 1, 2, 3, 0, 5];

/** Tone index per segment, cycling the palette; the last segment (which also
 *  touches segment 0) takes the first tone that differs from both neighbours. */
function toneIndexes(n: number): number[] {
  const out = Array.from({ length: n }, (_, i) => i % SEGMENTS.length);
  if (n > 2) {
    const last = n - 1;
    const clash = (k: number) => FAMILY[k] === FAMILY[out[last - 1]] || FAMILY[k] === FAMILY[out[0]];
    if (clash(out[last])) out[last] = [1, 3, 2, 5].find((k) => !clash(k)) ?? out[last];
  }
  return out;
}

const EASE = "cubic-bezier(0.17, 0.67, 0.12, 0.99)";

/** SVG coordinates rounded to 3 places: server (Node) and browser trig can
 *  differ in the last digit, which would be a hydration mismatch. */
const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** Current rotation of an element (deg, 0–360) read from its live transform. */
function liveAngle(el: Element): number {
  const t = getComputedStyle(el).transform;
  if (!t || t === "none") return 0;
  const m = t.match(/matrix\(([^)]+)\)/);
  if (!m) return 0;
  const [a, b] = m[1].split(",").map(Number);
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}

/**
 * Presentational prize wheel: N equal segments, pointer at 12 o'clock. The
 * rotation is driven by the parent (it already holds the server-decided
 * result); this component never chooses anything. Decorative — results are
 * announced in text by the parent's live region, so it's aria-hidden.
 *
 * Details that make it read as a real game: prize labels counter-rotate so
 * they stay upright the whole spin, the pointer ticks as each segment passes
 * (reduced-motion: no tick, no spin), and once the wheel rests the winning
 * segment stays lit while the others recede. Must sit on a `.spin-stage`.
 */
export function SpinWheel({
  percents,
  rotation,
  durationMs,
  highlightIndex = null,
  logoUrl = null,
  showLabels = true,
  halo = false,
  className,
}: {
  percents: number[];
  rotation: number;
  durationMs: number;
  highlightIndex?: number | null;
  /** Uploaded brand logo for the hub; a marigold stands in without one. */
  logoUrl?: string | null;
  /** Off for decorative wheels (homepage entry, "not running" state). */
  showLabels?: boolean;
  /** The Mithila sun: a ring of fine gold rays behind the wheel. */
  halo?: boolean;
  /** Sizing lives with the parent layout (the wheel is a square of its width). */
  className?: string;
}) {
  const n = Math.max(percents.length, 1);
  const seg = 360 / n;
  const tones = toneIndexes(n);
  const c = 100; // centre
  const R = 84; // segment radius; the rim fills 84 → 100
  const big = n > 6 ? 15 : n > 4 ? 18 : 21;
  const beads = n * (n <= 4 ? 5 : n <= 6 ? 4 : 3);

  const point = (deg: number, radius: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [r3(c + radius * Math.cos(rad)), r3(c + radius * Math.sin(rad))] as const;
  };
  const arc = (from: number, to: number, radius: number) => {
    const [x1, y1] = point(from, radius);
    const [x2, y2] = point(to, radius);
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };

  // Pointer tick: while a spin runs, watch the live angle and flick the
  // pointer each time a seam crosses 12 o'clock (direct DOM, no re-renders).
  const discRef = useRef<SVGSVGElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const disc = discRef.current;
    const pointer = pointerRef.current;
    if (!disc || !pointer || durationMs <= 0 || n < 2) return;
    let frame = 0;
    let last = -1;
    let flip = false;
    const until = performance.now() + durationMs + 100;
    const step = () => {
      const under = Math.floor(((360 - liveAngle(disc)) % 360) / seg);
      if (last !== -1 && under !== last) {
        flip = !flip;
        pointer.dataset.tick = flip ? "a" : "b";
      }
      last = under;
      if (performance.now() < until) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [rotation, durationMs, n, seg]);

  const transition = durationMs > 0 ? `transform ${durationMs}ms ${EASE}` : "none";

  return (
    <div data-spin-wheel className={cn("relative mx-auto aspect-square", className)} aria-hidden>
      {/* The Mithila sun behind the wheel: fine rays + a dotted orbit. */}
      {halo && (
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute -top-[9%] -left-[9%] size-[118%] max-w-none">
          {Array.from({ length: 72 }, (_, i) => {
            const a = ((i * 5 - 90) * Math.PI) / 180;
            const r1 = 90.5;
            const r2 = i % 2 === 0 ? 99 : 95.5;
            return (
              <line
                key={i}
                x1={r3(100 + r1 * Math.cos(a))}
                y1={r3(100 + r1 * Math.sin(a))}
                x2={r3(100 + r2 * Math.cos(a))}
                y2={r3(100 + r2 * Math.sin(a))}
                stroke="var(--spin-gold-deep)"
                strokeOpacity={0.55}
                strokeWidth={0.7}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx={100} cy={100} r={87.5} fill="none" stroke="var(--spin-gold-deep)" strokeOpacity={0.5} strokeWidth={0.8} strokeDasharray="0 2.6" strokeLinecap="round" />
        </svg>
      )}

      {/* Pointer — a forest teardrop with a saffron jewel, pivoting from its top. */}
      <div
        ref={pointerRef}
        className="absolute top-0 left-1/2 z-10 w-[11%] -translate-x-1/2 -translate-y-[34%] origin-[50%_30%]"
      >
        <svg viewBox="0 0 30 36" className="block w-full drop-shadow-[0_3px_3px_oklch(0.3_0.06_60/0.35)]">
          <path
            d="M15 34.5 L3.6 12.2 A12.4 12.4 0 1 1 26.4 12.2 Z"
            fill="var(--spin-forest)"
            stroke="var(--spin-gold)"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <circle cx={15} cy={12.6} r={5.6} fill="var(--spin-saffron)" stroke="var(--spin-gold)" strokeWidth={1} />
          <circle cx={13.4} cy={11} r={1.5} fill="var(--spin-cream)" fillOpacity={0.85} />
        </svg>
      </div>

      {/* overflow-hidden: the rotating square SVG's box grows up to √2× mid-turn —
          clip it to the circle or it causes page overflow. */}
      <div data-wheel-disc className="size-full overflow-hidden rounded-full shadow-(--spin-wheel-shadow)">
        <svg
          ref={discRef}
          viewBox="0 0 200 200"
          className="size-full motion-reduce:!transition-none"
          style={{ transform: `rotate(${rotation}deg)`, transition }}
        >
          {/* Rim: forest band between two gold lines. */}
          <circle cx={c} cy={c} r={100} fill="var(--spin-gold-deep)" />
          <circle cx={c} cy={c} r={98.6} fill="var(--spin-forest)" />
          <circle cx={c} cy={c} r={R + 2.4} fill="var(--spin-gold)" />

          {percents.map((p, i) => {
            const start = i * seg;
            const end = start + seg;
            const tone = SEGMENTS[tones[i]];
            const dimmed = highlightIndex !== null && highlightIndex !== i;
            const d =
              n === 1
                ? `M ${c} ${c - R} A ${R} ${R} 0 1 1 ${c - 0.01} ${c - R} Z`
                : `M ${c} ${c} L ${point(start, R).join(" ")} ${arc(start, end, R).replace(/^M [^A]+/, "")} Z`;
            return (
              <g key={`${p}-${i}`}>
                <path d={d} fill={tone.fill} />
                {/* Mithila dot border along the segment's outer edge. */}
                <path
                  d={arc(start + 3, end - 3, R - 6.5)}
                  fill="none"
                  stroke={tone.text}
                  strokeOpacity={0.4}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeDasharray="0 4.2"
                />
                {/* Settled result: the other segments wash out toward the cream
                    ground (a dark veil muddied the warm tones). */}
                <path
                  d={d}
                  fill="var(--spin-ground)"
                  className="transition-opacity duration-500 motion-reduce:transition-none"
                  opacity={dimmed ? 0.62 : 0}
                />
              </g>
            );
          })}

          {/* Gold seams. */}
          {n > 1 &&
            percents.map((p, i) => {
              const [x, y] = point(i * seg, R);
              return <line key={`seam-${p}-${i}`} x1={c} y1={c} x2={x} y2={y} stroke="var(--spin-gold)" strokeWidth={1.3} />;
            })}

          {/* The winner, traced in gold once the wheel rests. */}
          {n > 1 &&
            percents.map((p, i) => (
              <path
                key={`win-${p}-${i}`}
                d={`M ${c} ${c} L ${point(i * seg, R - 1.8).join(" ")} ${arc(i * seg, (i + 1) * seg, R - 1.8).replace(/^M [^A]+/, "")} Z`}
                fill="none"
                stroke="var(--spin-gold)"
                strokeWidth={3}
                strokeLinejoin="round"
                className="transition-opacity duration-500 motion-reduce:transition-none"
                opacity={highlightIndex === i ? 1 : 0}
              />
            ))}

          {/* Gold beads on the rim; a larger one marks every seam. */}
          {Array.from({ length: beads }, (_, i) => {
            const [bx, by] = point((i * 360) / beads, 92.2);
            const seam = i % (beads / n) === 0;
            return <circle key={`bead-${i}`} cx={bx} cy={by} r={seam ? 2.5 : 1.55} fill="var(--spin-gold)" />;
          })}

          {/* Labels counter-rotate with the same timing, so they stay upright
              (and readable) through the whole spin and at rest. */}
          {showLabels &&
            percents.map((p, i) => {
              const [tx, ty] = point(i * seg + seg / 2, R * 0.6);
              const tone = SEGMENTS[tones[i]];
              const dimmed = highlightIndex !== null && highlightIndex !== i;
              return (
                <g
                  key={`label-${p}-${i}`}
                  className="motion-reduce:!transition-none"
                  opacity={dimmed ? 0.4 : 1}
                  style={{
                    transform: `rotate(${-rotation}deg)`,
                    transformOrigin: `${tx}px ${ty}px`,
                    transformBox: "view-box",
                    transition: durationMs > 0 ? `${transition}, opacity 500ms` : "opacity 500ms",
                  }}
                >
                  <text
                    x={tx}
                    y={ty - 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={tone.text}
                    className="font-heading"
                    style={{ fontSize: big, fontWeight: 600, letterSpacing: "-0.02em" }}
                  >
                    {p}%
                  </text>
                  <text
                    x={tx}
                    y={ty + big * 0.66}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={tone.text}
                    style={{ fontSize: 6.4, fontWeight: 700, letterSpacing: "0.22em" }}
                  >
                    OFF
                  </text>
                </g>
              );
            })}
        </svg>
      </div>

      {/* Hub — static and decorative (the spin control is the button below). */}
      <div className="absolute top-1/2 left-1/2 grid size-[24%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-(--spin-gold) bg-(--spin-cream) shadow-[0_0_0_3px_var(--spin-forest),0_6px_14px_-4px_oklch(0.3_0.06_60/0.45)]">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cldUrl(logoUrl, { h: 160 })} alt="" className="size-[70%] object-contain" />
        ) : (
          <Marigold className="size-[78%]" />
        )}
      </div>
    </div>
  );
}

/** Rotation (deg) that lands segment `index` under the top pointer, after `turns` full turns. */
export function rotationFor(index: number, count: number, from: number, turns = 5, jitter = 0): number {
  const seg = 360 / Math.max(count, 1);
  const target = 360 - (index * seg + seg / 2) + jitter * seg * 0.3;
  const base = Math.ceil(from / 360) * 360;
  return base + turns * 360 + target;
}
