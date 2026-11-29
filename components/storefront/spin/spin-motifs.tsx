import { cn } from "@/lib/utils";

/** Flag colours in order — the campaign palette (`.spin-stage` tokens). */
const FLAGS = ["var(--spin-saffron, var(--saffron))", "var(--spin-teal)", "var(--spin-coral, var(--coral))", "var(--spin-gold, var(--gold))"];
const FLAG_W = 32;
const FLAG_COUNT = 60; // 1920 / 32: one viewBox covers the widest screen at 1:1

/**
 * A toran (festive bunting) strung across the top edge of a Spin & Win
 * surface: a thin cord with pennants in the campaign colours. Drawn at a fixed
 * pixel scale and cropped from the centre (`slice`), so flags never stretch.
 * Must sit inside a `.spin-stage`. Decorative.
 */
export function Toran({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${FLAG_W * FLAG_COUNT} 26`}
      preserveAspectRatio="xMidYMin slice"
      className={cn("pointer-events-none block h-[26px] w-full", className)}
    >
      <path d={`M0 3 H${FLAG_W * FLAG_COUNT}`} stroke="var(--spin-gold-deep)" strokeWidth={1.25} />
      {Array.from({ length: FLAG_COUNT }, (_, i) => {
        const x = i * FLAG_W + 3;
        return (
          <g key={i}>
            <path d={`M${x} 3 H${x + 26} L${x + 13} 21 Z`} fill={FLAGS[i % FLAGS.length]} />
            {/* A stitched line across each pennant — the hand-made detail. */}
            <path
              d={`M${x + 4} 6.5 H${x + 22}`}
              stroke="var(--spin-cream)"
              strokeOpacity={0.55}
              strokeWidth={0.9}
              strokeDasharray="1.6 1.8"
            />
            <circle cx={x + 13} cy={23.2} r={1.6} fill="var(--spin-gold-deep)" />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * A marigold (genda) flower — two scalloped petal rings around a seed centre,
 * the flower strung on every Indian festive doorway. Decorative. Uses the
 * Spin stage tokens inside `.spin-stage`, the storefront ones elsewhere.
 */
export function Marigold({ className }: { className?: string }) {
  const ring = (count: number, radius: number, r: number, fill: string, offset = 0) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((i * 360) / count + offset) * (Math.PI / 180);
      // Rounded: server and browser trig can differ in the last digit (hydration).
      const cx = Math.round((20 + radius * Math.cos(a)) * 1000) / 1000;
      const cy = Math.round((20 + radius * Math.sin(a)) * 1000) / 1000;
      return <circle key={`${radius}-${i}`} cx={cx} cy={cy} r={r} fill={fill} />;
    });
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={cn("pointer-events-none", className)}>
      {ring(14, 13.2, 5.6, "var(--spin-saffron-deep, var(--saffron-deep))")}
      {ring(14, 12.4, 4.9, "var(--spin-saffron, var(--saffron))", 360 / 28)}
      {ring(10, 7.4, 4.2, "var(--spin-saffron-deep, var(--saffron-deep))", 18)}
      {ring(10, 6.8, 3.5, "var(--spin-gold, var(--gold))")}
      <circle cx={20} cy={20} r={3.6} fill="var(--spin-coral, var(--coral))" />
      <circle cx={20} cy={20} r={1.4} fill="var(--spin-gold, var(--gold))" />
    </svg>
  );
}
