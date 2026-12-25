import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { kindOf, pageData, type Item, type PageData } from "@/lib/sec/data";
import type { SecModule, SecPage } from "@/lib/sec/modules";
import { cn } from "@/lib/utils";

import { Choice, Glass, Monogram, Pill, Row, SwitchRow } from "./kit";
import { ModIcon } from "./mod-icon";
import { useTell } from "./shell";

const preview = () => toast("This is a design preview. Nothing is connected yet.");

const SLABS = [
  ["var(--lime)", "var(--navy)"],
  ["var(--mint)", "var(--ink)"],
  ["var(--offwhite)", "var(--ink)"],
  ["var(--royal)", "var(--foreground)"],
] as const;

export function Slabs({ stats }: { stats: PageData["stats"] }) {
  return (
    <div className="grid grid-cols-2 gap-3 @xl:gap-4 @4xl:grid-cols-4">
      {stats.map((s, i) => (
        <div
          key={s.name}
          style={{ "--slab": SLABS[i]?.[0], "--slab-ink": SLABS[i]?.[1] } as CSSProperties}
          className="slab flex min-h-40 min-w-0 flex-col justify-between gap-5 rounded-2xl p-4 @xl:p-5"
        >
          <div>
            <p className="text-lg leading-tight font-medium tracking-tight @xl:text-xl">{s.name}</p>
            <p className="mt-2 text-sm leading-snug">
              {s.facts.map(([k, v]) => (
                <span key={k} className="block">
                  {k} <b className="font-semibold">{v}</b>
                </span>
              ))}
            </p>
          </div>
          <p className="numeral text-right text-6xl @3xl:text-7xl">{s.value}</p>
        </div>
      ))}
    </div>
  );
}

export function Bars({ bars, label }: { bars: number[]; label: string }) {
  return (
    <div role="img" aria-label={label} className="well flex h-44 items-end gap-1.5 rounded-xl p-3">
      {bars.map((b, i) => (
        <span
          key={i}
          style={{ height: `${b}%` }}
          className={cn(
            "flex-1 rounded-md bg-linear-to-b",
            i === bars.length - 1 ? "from-lime to-lime/60" : "from-mint to-mint/45",
          )}
        />
      ))}
    </div>
  );
}

function ItemRows({ items, action }: { items: Item[]; action?: string }) {
  return (
    <ul>
      {items.map((it) => (
        <Row
          key={it.id}
          title={it.title}
          detail={it.detail}
          tag={it.tag ? <Pill tone={it.tone}>{it.tag}</Pill> : undefined}
        >
          <span className="text-sm text-muted-foreground">{it.when}</span>
          {action && (
            <Button size="sm" variant="secondary" onClick={preview}>
              {action}
            </Button>
          )}
        </Row>
      ))}
    </ul>
  );
}

function Timeline({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((it) => (
        <Row key={it.id} lead={<Monogram name={it.who} />} title={it.title} detail={it.who}>
          <span className="text-sm text-muted-foreground">{it.when}</span>
        </Row>
      ))}
    </ul>
  );
}

function Switches({ items }: { items: Item[] }) {
  const [off, setOff] = useState<string[]>(() =>
    items.filter((i) => i.value < 30).map((i) => i.id),
  );
  return (
    <ul>
      {items.map((it) => (
        <SwitchRow
          key={it.id}
          title={it.title}
          detail={it.detail}
          on={!off.includes(it.id)}
          onChange={(on) => setOff(on ? off.filter((x) => x !== it.id) : [...off, it.id])}
        />
      ))}
    </ul>
  );
}

function Filtered({ items, action }: { items: Item[]; action: string }) {
  const [tag, setTag] = useState("all");
  const tags = [...new Set(items.map((i) => i.tag))];
  return (
    <Glass
      title={`${tag === "all" ? items.length : items.filter((i) => i.tag === tag).length} records`}
      action={
        <Choice
          small
          label="Filter"
          value={tag}
          onChange={setTag}
          options={[{ id: "all", name: "All" }, ...tags.map((t) => ({ id: t, name: t }))]}
        />
      }
    >
      <ItemRows
        items={tag === "all" ? items : items.filter((i) => i.tag === tag)}
        action={action}
      />
    </Glass>
  );
}

function Body({ m, sub }: { m: SecModule; sub: SecPage }) {
  const kind = kindOf(sub.name);
  const seed = `${m.id}/${sub.id}`;
  const d = pageData(seed, kind);
  const tell = useTell();

  if (kind === "overview") {
    const findings = pageData(`${seed}/f`, "findings", 5);
    const activity = pageData(`${seed}/t`, "timeline", 5);
    return (
      <div className="space-y-4">
        <Slabs stats={d.stats} />
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="Open findings, last 12 weeks" note="The lime bar is this week.">
            <Bars bars={d.bars} label="Open findings for each of the last 12 weeks" />
          </Glass>
          <Glass title="Needs attention">
            <ItemRows items={findings.items} />
          </Glass>
        </div>
        <Glass title="Recent activity">
          <Timeline items={activity.items} />
        </Glass>
      </div>
    );
  }

  if (kind === "agent") {
    const work = pageData(`${seed}/w`, "queue", 5);
    const rules = pageData(`${seed}/r`, "settings", 4);
    return (
      <div className="space-y-4">
        <Glass>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="min-w-48 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-medium tracking-tight">{sub.name}</h2>
                <Pill tone="mint">Working</Pill>
              </div>
              <p className="mt-2 max-w-[52ch] text-muted-foreground">
                Looks at new records for {m.short.toLowerCase()}, explains them in plain words and
                proposes what to do. It asks you before anything is changed.
              </p>
              <Button className="mt-4" onClick={() => tell(`Ask the ${sub.name} for a summary`)}>
                Ask for a summary
              </Button>
            </div>
            <p className="text-right">
              <span className="block text-sm text-muted-foreground">Tasks finished this week</span>
              <span className="numeral mt-3 block text-8xl">{d.stats[3]?.value}</span>
            </p>
          </div>
        </Glass>
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="Current work">
            <ItemRows items={work.items} />
          </Glass>
          <Glass title="What it may do">
            <Switches items={rules.items} />
          </Glass>
        </div>
      </div>
    );
  }

  if (kind === "connector") {
    const sync = pageData(`${seed}/s`, "timeline", 5);
    const checks = pageData(`${seed}/h`, "health", 4);
    return (
      <div className="space-y-4">
        <Glass>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="min-w-48 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-medium tracking-tight">{sub.name}</h2>
                <Pill tone="amber">Not connected</Pill>
              </div>
              <p className="mt-2 max-w-[52ch] text-muted-foreground">
                Brings records from this source into AYRA Cyber Security. It only reads; it never
                changes anything on the other side.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={preview}>Connect</Button>
              <Button variant="secondary" onClick={preview}>
                Test connection
              </Button>
            </div>
          </div>
        </Glass>
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="Checks">
            <ItemRows items={checks.items} />
          </Glass>
          <Glass title="Sync history">
            <Timeline items={sync.items} />
          </Glass>
        </div>
      </div>
    );
  }

  if (kind === "settings") {
    return (
      <Glass
        title={sub.name}
        note="Changes here are for looking only until the system is connected."
        action={<Button onClick={preview}>Save changes</Button>}
      >
        <Switches items={d.items} />
      </Glass>
    );
  }

  if (kind === "timeline") {
    return (
      <Glass
        title="Latest first"
        action={
          <Button variant="secondary" onClick={preview}>
            Download
          </Button>
        }
      >
        <Timeline items={pageData(seed, kind, 10).items} />
      </Glass>
    );
  }

  if (kind === "reports") {
    return (
      <div className="space-y-4">
        <Glass title="Trend, last 12 weeks" note="The lime bar is this week.">
          <Bars bars={d.bars} label="Trend for each of the last 12 weeks" />
        </Glass>
        <Glass
          title="Reports"
          action={
            <Button variant="lime" onClick={preview}>
              New report
            </Button>
          }
        >
          <ItemRows items={d.items.slice(0, 7)} action="Open" />
        </Glass>
      </div>
    );
  }

  if (kind === "health") {
    const pass = d.items.filter((i) => i.tag === "Pass").length;
    return (
      <div className="grid gap-4 @4xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Glass className="flex flex-col justify-between gap-8">
          <div>
            <h2 className="text-lg font-semibold">Checks passing</h2>
            <p className="mt-1 text-sm text-muted-foreground">Last checked 4 min ago</p>
          </div>
          <p className="numeral text-right text-8xl">
            {pass}
            <span className="text-4xl text-muted-foreground">/{d.items.length}</span>
          </p>
        </Glass>
        <Glass
          title="Checks"
          action={
            <Button variant="secondary" onClick={preview}>
              Check again
            </Button>
          }
        >
          <ItemRows items={d.items} />
        </Glass>
      </div>
    );
  }

  if (kind === "queue") return <Filtered items={d.items} action="Open" />;
  if (kind === "findings") return <Filtered items={d.items} action="Review" />;

  return (
    <Glass
      title={`${d.items.length} records`}
      action={
        <Button variant="lime" onClick={preview}>
          Add
        </Button>
      }
    >
      <ItemRows items={d.items} action="Open" />
    </Glass>
  );
}

export function PageView({ m, sub }: { m: SecModule; sub: SecPage }) {
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    // Keep the open page's tab in view when the row of tabs is wider than the screen.
    const row = tabs.current;
    const on = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 });
  }, [sub.id]);
  return (
    <div>
      <header className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-4">
        <ModIcon m={m} className="size-16 drop-shadow-[0_12px_10px_oklch(0.08_0.03_264/70%)]" />
        <div className="min-w-0 flex-1 basis-52">
          <p className="text-sm font-medium text-muted-foreground">
            {m.n} {m.name}
          </p>
          <h1 className="mt-1 text-3xl leading-none font-medium tracking-[-0.04em] @2xl:text-4xl">
            {sub.name}
          </h1>
        </div>
      </header>
      <nav
        ref={tabs}
        aria-label={`${m.short} pages`}
        className="well relative mb-5 flex max-w-full gap-1 overflow-x-auto rounded-xl p-1"
      >
        {m.subs.map((s) => (
          <Link
            key={s.id}
            to="/m/$moduleId/$pageId"
            params={{ moduleId: m.id, pageId: s.id }}
            aria-current={s.id === sub.id ? "page" : undefined}
            className={cn(
              "flex h-8 shrink-0 items-center rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors pointer-coarse:h-10",
              s.id === sub.id
                ? "bg-linear-to-b from-foreground/25 to-foreground/12 text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/30%),0_2px_4px_oklch(0_0_0/40%)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {s.name}
          </Link>
        ))}
      </nav>
      <div key={sub.id} className="view-in">
        <Body m={m} sub={sub} />
      </div>
    </div>
  );
}
