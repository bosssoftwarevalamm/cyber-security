import type { Tone } from "./kit";
import { cn } from "@/lib/utils";

export const TONE_COLOR: Record<Tone, string> = {
  red: "var(--destructive)",
  amber: "var(--amber)",
  lime: "var(--lime)",
  mint: "var(--mint)",
  iris: "var(--iris)",
  plain: "var(--offwhite)",
};

export type Part = { name: string; value: number; tone: Tone };

/** Count records by their tag, keeping each tag's colour. */
export function partsOf(items: { tag: string; tone: Tone }[]): Part[] {
  const parts: Part[] = [];
  for (const it of items) {
    if (!it.tag) continue;
    const at = parts.find((p) => p.name === it.tag);
    if (at) at.value += 1;
    else parts.push({ name: it.tag, value: 1, tone: it.tone });
  }
  return parts.sort((a, b) => b.value - a.value);
}

function Legend({ parts }: { parts: Part[] }) {
  return (
    <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
      {parts.map((p) => (
        <li key={p.name} className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: TONE_COLOR[p.tone] }}
          />
          <span className="min-w-0 flex-1 truncate text-muted-foreground">{p.name}</span>
          <b className="font-semibold">{p.value}</b>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ parts, label }: { parts: Part[]; label: string }) {
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  const R = 42;
  const C = 2 * Math.PI * R;
  let used = 0;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative size-36 shrink-0">
        <svg viewBox="0 0 100 100" role="img" aria-label={label} className="size-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth="11" stroke="oklch(0 0 0 / 30%)" />
          {parts.map((p) => {
            const len = (p.value / total) * C;
            const arc = (
              <circle
                key={p.name}
                cx="50"
                cy="50"
                r={R}
                fill="none"
                strokeWidth="11"
                stroke={TONE_COLOR[p.tone]}
                strokeDasharray={`${Math.max(len - 1.5, 0.5)} ${C}`}
                strokeDashoffset={-used}
              />
            );
            used += len;
            return arc;
          })}
        </svg>
        <p className="absolute inset-0 grid place-items-center">
          <span className="numeral text-4xl">{total}</span>
        </p>
      </div>
      <Legend parts={parts} />
    </div>
  );
}

/** A filled line for a value over time. */
export function Trend({ points, label }: { points: number[]; label: string }) {
  const max = Math.max(...points, 1);
  const step = 100 / Math.max(points.length - 1, 1);
  const xy = points.map((p, i) => `${(i * step).toFixed(2)},${(38 - (p / max) * 34).toFixed(2)}`);
  return (
    <div className="well rounded-xl p-3">
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
        className="h-40 w-full"
      >
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--mint)" stopOpacity="0.45" />
            <stop offset="1" stopColor="var(--mint)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[10, 20, 30].map((y) => (
          <line
            key={y}
            x1="0"
            x2="100"
            y1={y}
            y2={y}
            stroke="oklch(1 0 0 / 7%)"
            strokeWidth="0.3"
          />
        ))}
        <polygon points={`0,40 ${xy.join(" ")} 100,40`} fill="url(#trend-fill)" />
        <polyline
          points={xy.join(" ")}
          fill="none"
          stroke="var(--mint)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <p className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>12 weeks ago</span>
        <span>This week</span>
      </p>
    </div>
  );
}

export function HBars({ parts, label }: { parts: Part[]; label: string }) {
  const max = Math.max(...parts.map((p) => p.value), 1);
  return (
    <ul aria-label={label} className="space-y-3">
      {parts.map((p) => (
        <li key={p.name}>
          <p className="mb-1.5 flex justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-muted-foreground">{p.name}</span>
            <b className="font-semibold">{p.value}</b>
          </p>
          <div className="well h-3 overflow-hidden rounded-full">
            <span
              className="block h-full rounded-full"
              style={{ width: `${(p.value / max) * 100}%`, background: TONE_COLOR[p.tone] }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A half ring for one score out of 100. */
export function Gauge({ value, label, of = 100 }: { value: number; label: string; of?: number }) {
  const C = Math.PI * 42;
  const share = Math.min(value / of, 1);
  const tone = share > 0.8 ? "var(--mint)" : share > 0.55 ? "var(--lime)" : "var(--amber)";
  return (
    <div className="relative mx-auto w-full max-w-56">
      <svg viewBox="0 0 100 56" role="img" aria-label={`${label}: ${value} of ${of}`}>
        <path
          d="M8 50 A42 42 0 0 1 92 50"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke="oklch(0 0 0 / 30%)"
        />
        <path
          d="M8 50 A42 42 0 0 1 92 50"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke={tone}
          strokeDasharray={`${share * C} ${C}`}
        />
      </svg>
      <p className="absolute inset-x-0 bottom-0 text-center">
        <span className="numeral text-5xl">{value}</span>
        <span className="text-lg text-muted-foreground">/{of}</span>
      </p>
    </div>
  );
}

/** A small glass tile with one number, for rows of counts above a list. */
export function Tile({
  name,
  value,
  tone,
  className,
}: {
  name: string;
  value: number | string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={cn("glass flex min-w-0 flex-col justify-between gap-4 rounded-2xl p-4", className)}
    >
      <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {tone && (
          <span
            aria-hidden
            className="size-2.5 rounded-full"
            style={{ background: TONE_COLOR[tone] }}
          />
        )}
        <span className="truncate">{name}</span>
      </p>
      <p className="numeral text-5xl">{value}</p>
    </div>
  );
}
