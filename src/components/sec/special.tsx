import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Item, Kind } from "@/lib/sec/data";
import { cn } from "@/lib/utils";

import { HBars, type Part } from "./charts";
import { Glass, Pill, type Tone } from "./kit";
import { RecordBody } from "./records";

const likelihood = (i: Item) => 1 + (i.value % 5);
const impact = (i: Item) => 1 + Math.min(4, Math.floor(i.value / 20));
export const cellOf = (i: Item) => `${likelihood(i)}-${impact(i)}`;

/** Likelihood against impact. Pressing a square narrows the list under it. */
export function RiskMatrix({
  items,
  picked,
  onPick,
}: {
  items: Item[];
  picked: string | null;
  onPick: (cell: string | null) => void;
}) {
  const levels = [5, 4, 3, 2, 1];
  return (
    <Glass
      title="Risk matrix"
      note="How likely something is, against how much harm it would do. Press a square to see its records."
      action={
        picked && (
          <Button variant="secondary" size="sm" onClick={() => onPick(null)}>
            Show all
          </Button>
        )
      }
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
        <p className="self-center text-xs font-medium text-muted-foreground [writing-mode:vertical-rl] rotate-180">
          Impact
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {levels.map((im) =>
            [1, 2, 3, 4, 5].map((li) => {
              const id = `${li}-${im}`;
              const n = items.filter((i) => cellOf(i) === id).length;
              const level = li * im;
              const tone =
                level >= 15
                  ? "bg-destructive"
                  : level >= 8
                    ? "bg-amber"
                    : level >= 4
                      ? "bg-lime"
                      : "bg-mint";
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={picked === id}
                  aria-label={`Likelihood ${li}, impact ${im}: ${n} records`}
                  onClick={() => onPick(picked === id ? null : id)}
                  className={cn(
                    "relative grid h-12 cursor-pointer place-items-center overflow-hidden rounded-lg text-sm font-semibold transition-transform hover:scale-[1.04] aria-pressed:ring-2 aria-pressed:ring-foreground @2xl:h-14",
                    n ? "text-ink" : "text-transparent",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("absolute inset-0", tone, n ? "opacity-90" : "opacity-20")}
                  />
                  <span className="relative">{n}</span>
                </button>
              );
            }),
          )}
        </div>
        <span />
        <p className="text-center text-xs font-medium text-muted-foreground">Likelihood</p>
      </div>
    </Glass>
  );
}

/** Who may do what: rows of roles, columns of abilities, each square a switch. */
export function AccessMatrix({
  rows,
  cols,
  title,
}: {
  rows: string[];
  cols: string[];
  title: string;
}) {
  const [on, setOn] = useState<string[]>(() =>
    rows.flatMap((_, r) =>
      cols.flatMap((_, c) => (c === 0 || c < cols.length - r ? [`${r}-${c}`] : [])),
    ),
  );
  return (
    <Glass
      title={title}
      note="Tick a square to allow it. Changes are kept for this visit."
      action={<Button onClick={() => toast.success("Saved for this visit")}>Save changes</Button>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="py-2.5 pr-4 text-left font-medium">Role</th>
              {cols.map((c) => (
                <th key={c} className="px-2 py-2.5 text-center font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={r} className="border-b last:border-0">
                <th className="py-3 pr-4 text-left font-medium">{r}</th>
                {cols.map((c, ci) => {
                  const id = `${ri}-${ci}`;
                  const yes = on.includes(id);
                  return (
                    <td key={c} className="px-2 py-2 text-center">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={yes}
                        aria-label={`${r}: ${c}`}
                        onClick={() => setOn(yes ? on.filter((x) => x !== id) : [...on, id])}
                        className={cn(
                          "size-7 cursor-pointer rounded-lg text-sm font-bold transition-colors",
                          yes
                            ? "bg-mint text-ink"
                            : "well text-transparent hover:text-muted-foreground",
                        )}
                      >
                        ✓
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Glass>
  );
}

/** Rows against columns where each square has one of a few states; pressing moves to the next. */
export function MapMatrix({
  title,
  rows,
  cols,
  states,
}: {
  title: string;
  rows: string[];
  cols: string[];
  states: [string, Tone][];
}) {
  const [at, setAt] = useState<Record<string, number>>({});
  const stateOf = (r: number, c: number) =>
    at[`${r}-${c}`] ?? ((r * 3 + c * 5) % 7 < 4 ? 0 : (r + c) % states.length);
  const counts: Part[] = states.map(([name, tone], s) => ({
    name,
    tone,
    value: rows.reduce((n, _, r) => n + cols.filter((_, c) => stateOf(r, c) === s).length, 0),
  }));
  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_18rem]">
      <Glass title={title} note="Press a square to change it.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2.5 pr-4 text-left font-medium" />
                {cols.map((c) => (
                  <th key={c} className="px-2 py-2.5 text-left font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={r} className="border-b last:border-0">
                  <th className="py-3 pr-4 text-left font-medium">{r}</th>
                  {cols.map((c, ci) => {
                    const s = stateOf(ri, ci);
                    const [name, tone] = states[s] ?? ["", "plain"];
                    return (
                      <td key={c} className="px-2 py-2">
                        <button
                          type="button"
                          aria-label={`${r}, ${c}: ${name}. Press to change`}
                          onClick={() => setAt({ ...at, [`${ri}-${ci}`]: (s + 1) % states.length })}
                          className="cursor-pointer rounded-full transition-transform hover:scale-105"
                        >
                          <Pill tone={tone}>{name}</Pill>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Glass>
      <Glass title="Totals">
        <HBars parts={counts} label="Squares in each state" />
      </Glass>
    </div>
  );
}

/** How records connect: one thing in the middle, the things it touches around it. */
export function Relations({ items }: { items: Item[] }) {
  const nodes = [...new Map(items.map((i) => [i.asset, i])).values()].slice(0, 8);
  const [picked, setPicked] = useState(0);
  const hub = nodes[0];
  if (!hub) return null;
  const at = (n: number) => {
    if (n === 0) return [200, 130] as const;
    const a = ((n - 1) / (nodes.length - 1)) * Math.PI * 2 - Math.PI / 2;
    return [200 + Math.cos(a) * 150, 130 + Math.sin(a) * 92] as const;
  };
  const chosen = nodes[picked] ?? hub;
  const linked =
    picked === 0 ? nodes.slice(1) : [hub, nodes[(picked % (nodes.length - 1)) + 1] ?? hub];
  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_18rem]">
      <Glass title="Relationship map" note="Press a point to see what it is linked to.">
        <svg viewBox="0 0 400 260" className="w-full" role="group" aria-label="Relationship map">
          {nodes.slice(1).map((n, i) => {
            const [x, y] = at(i + 1);
            const [nx, ny] = at(((i + 1) % (nodes.length - 1)) + 1);
            return (
              <g key={n.asset} stroke="oklch(1 0 0 / 18%)" strokeWidth="1.2">
                <line x1="200" y1="130" x2={x} y2={y} />
                {i % 2 === 0 && <line x1={x} y1={y} x2={nx} y2={ny} strokeDasharray="3 4" />}
              </g>
            );
          })}
          {nodes.map((n, i) => {
            const [x, y] = at(i);
            const on = picked === i;
            return (
              <g
                key={n.asset}
                role="button"
                tabIndex={0}
                aria-label={n.asset}
                aria-pressed={on}
                onClick={() => setPicked(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPicked(i)}
                className="cursor-pointer outline-hidden"
              >
                <circle
                  cx={x}
                  cy={y}
                  r={i === 0 ? 17 : 12}
                  fill={on ? "var(--lime)" : i === 0 ? "var(--mint)" : "var(--navy-lift)"}
                  stroke="oklch(0.8 0.012 262)"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y + (i === 0 ? 31 : 25)}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--foreground)"
                >
                  {n.asset}
                </text>
              </g>
            );
          })}
        </svg>
      </Glass>
      <Glass title={chosen.asset} note={`${chosen.type}, owner ${chosen.who}`}>
        <h4 className="text-sm font-medium text-muted-foreground">Linked to</h4>
        <ul className="mt-2 space-y-2 text-sm">
          {linked.map((l) => (
            <li key={l.asset} className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate font-medium">{l.asset}</span>
              <span className="shrink-0 text-muted-foreground">{l.type}</span>
            </li>
          ))}
        </ul>
      </Glass>
    </div>
  );
}

const STEP_KINDS = ["Check", "Ask for approval", "Act", "Verify", "Notify"];
type Step = { id: number; kind: string; text: string };

/** Build a playbook as an ordered list of steps, then try it without changing anything. */
export function PlaybookBuilder() {
  const [steps, setSteps] = useState<Step[]>([
    { id: 1, kind: "Check", text: "Confirm the alert is real" },
    { id: 2, kind: "Ask for approval", text: "Ask the owner before isolating the server" },
    { id: 3, kind: "Act", text: "Isolate the server from the network" },
    { id: 4, kind: "Verify", text: "Check the server no longer accepts outside traffic" },
    { id: 5, kind: "Notify", text: "Tell the security lead what was done" },
  ]);
  const [ran, setRan] = useState(false);
  const edit = (id: number, patch: Partial<Step>) => {
    setRan(false);
    setSteps(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };
  const move = (at: number, by: number) => {
    const next = [...steps];
    const [s] = next.splice(at, 1);
    if (!s) return;
    next.splice(at + by, 0, s);
    setRan(false);
    setSteps(next);
  };
  return (
    <Glass
      title="Isolate a compromised server"
      note="Steps run from top to bottom. A dry run shows what would happen without changing anything."
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setRan(true)}>
            Dry run
          </Button>
          <Button onClick={() => toast.success("Playbook saved for this visit")}>
            Save playbook
          </Button>
        </div>
      }
    >
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={s.id} className="well flex flex-wrap items-center gap-2 rounded-xl p-2">
            <span className="numeral w-8 text-center text-2xl text-muted-foreground">{i + 1}</span>
            <Select value={s.kind} onValueChange={(kind) => edit(s.id, { kind })}>
              <SelectTrigger aria-label={`Step ${i + 1} type`} className="h-9 w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STEP_KINDS.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input
              aria-label={`Step ${i + 1} description`}
              value={s.text}
              onChange={(e) => edit(s.id, { text: e.target.value })}
              className="h-9 min-w-40 flex-1 rounded-lg bg-foreground/6 px-3 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            />
            {ran && (
              <Pill tone={s.kind === "Ask for approval" ? "lime" : "mint"}>
                {s.kind === "Ask for approval" ? "Would wait for you" : "Would pass"}
              </Pill>
            )}
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Move step ${i + 1} up`}
              disabled={i === 0}
              onClick={() => move(i, -1)}
            >
              <ArrowUp />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Move step ${i + 1} down`}
              disabled={i === steps.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove step ${i + 1}`}
              disabled={steps.length === 1}
              onClick={() => {
                setRan(false);
                setSteps(steps.filter((x) => x.id !== s.id));
              }}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ol>
      <Button
        variant="secondary"
        className="mt-3"
        onClick={() => {
          setRan(false);
          setSteps([
            ...steps,
            { id: Math.max(...steps.map((s) => s.id)) + 1, kind: "Check", text: "New step" },
          ]);
        }}
      >
        <Plus /> Add step
      </Button>
    </Glass>
  );
}

/** One record shown in full on the page, with a picker to move between records. */
export function DetailPage({ items: first, kind }: { items: Item[]; kind: Kind }) {
  const [items, setItems] = useState(first);
  const [id, setId] = useState(first[0]?.id ?? "");
  const item = items.find((i) => i.id === id);
  if (!item) return null;
  return (
    <Glass
      title={item.title}
      note={`${item.ref}, on ${item.asset}`}
      action={
        <Select value={id} onValueChange={setId}>
          <SelectTrigger aria-label="Choose a record" className="h-9 w-56 max-w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((i) => (
              <SelectItem key={i.id} value={i.id}>
                {i.ref} {i.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    >
      {item.tag && (
        <p className="mb-5">
          <Pill tone={item.tone}>{item.tag}</Pill>
        </p>
      )}
      <RecordBody
        key={item.id}
        item={item}
        kind={kind}
        onChange={(patch) => setItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))}
      />
    </Glass>
  );
}

/** Records grouped into score bands, lowest to highest. */
export function scoreBands(items: Item[]): Part[] {
  const bands: [string, number, Tone][] = [
    ["Critical, 90 to 100", 90, "red"],
    ["High, 70 to 89", 70, "amber"],
    ["Medium, 40 to 69", 40, "lime"],
    ["Low, under 40", 0, "mint"],
  ];
  return bands.map(([name, min, tone], b) => ({
    name,
    tone,
    value: items.filter((i) => i.value >= min && i.value < (bands[b - 1]?.[1] ?? 101)).length,
  }));
}
