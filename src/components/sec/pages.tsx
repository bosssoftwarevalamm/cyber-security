import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { kindOf, pageData, variantOf, type Item, type PageData } from "@/lib/sec/data";
import type { SecModule, SecPage } from "@/lib/sec/modules";
import { cn } from "@/lib/utils";

import { Donut, Gauge, HBars, partsOf, Tile, Trend, type Part } from "./charts";
import { Choice, FormDialog, Glass, Monogram, Pill, Row, SwitchRow, type Tone } from "./kit";
import { RecordList } from "./records";
import {
  AccessMatrix,
  cellOf,
  DetailPage,
  MapMatrix,
  PlaybookBuilder,
  Relations,
  RiskMatrix,
  scoreBands,
} from "./special";
import { ModIcon } from "./mod-icon";
import { useTell } from "./shell";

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

const byOwner = (items: Item[]): Part[] =>
  [...new Set(items.map((i) => i.who))]
    .map((name) => ({
      name,
      value: items.filter((i) => i.who === name).length,
      tone: "iris" as Tone,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

const startOff = (items: Item[]) => items.filter((i) => i.value < 30).map((i) => i.id);

function Switches({
  items,
  group,
  state,
}: {
  items: Item[];
  group?: string;
  /** Pass the list of switched-off ids and its setter when the page also counts them. */
  state?: [string[], (off: string[]) => void];
}) {
  const own = useState<string[]>(() => startOff(items));
  const [off, setOff] = state ?? own;
  return (
    <ul aria-label={group}>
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

const RISK =
  /Risk Register|Prioritization|^Enterprise Risk$|Technical Risk|Business Impact|Asset Risk|Access Risk|Model Risk/;
const ACCESS =
  /Role Management|Agent Permissions|Identity Permissions|Permission Review|AI Access Control|Privileged Access/;
const RELATE = /Relationships|Correlation/;
const DETAIL = /Details$|Incident Investigation|Investigation Workspace/;
const SCORES = /CVSS|EPSS/;

const ROLES = ["Owner", "Security lead", "Analyst", "Auditor", "AI agents", "Guest"];
const ABILITIES = [
  "View",
  "Run scans",
  "Export data",
  "Approve fixes",
  "Change settings",
  "Manage people",
];
const AGENT_ROWS = [
  "Security Analyst",
  "Vulnerability Analyst",
  "Cloud Security",
  "Container Security",
  "Incident Response",
  "Compliance Analyst",
];
const AGENT_ABILITIES = [
  "Read records",
  "Explain findings",
  "Propose fixes",
  "Run scans",
  "Change settings",
  "Act without asking",
];
const CONTROLS = [
  "Access control",
  "Encryption",
  "Logging",
  "Backups",
  "Incident response",
  "Supplier review",
  "Staff training",
  "Change control",
];
const COVER: [string, Tone][] = [
  ["Covered", "mint"],
  ["Partial", "amber"],
  ["Gap", "red"],
];

const topAssets = (items: Item[]): Part[] =>
  [...new Set(items.map((i) => i.asset))]
    .map((name) => ({
      name,
      value: items.filter((i) => i.asset === name).length,
      tone: "iris" as Tone,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

const byType = (items: Item[]): Part[] =>
  [...new Set(items.map((i) => i.type))]
    .map((name) => ({
      name,
      value: items.filter((i) => i.type === name).length,
      tone: "mint" as Tone,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

function Body({ m, sub }: { m: SecModule; sub: SecPage }) {
  const kind = kindOf(sub.name);
  const seed = `${m.id}/${sub.id}`;
  const variant = kind === "inventory" ? variantOf(sub.name) : undefined;
  const d = pageData(seed, kind, 14, variant);
  const tell = useTell();
  const [paused, setPaused] = useState(false);
  const [resets, setResets] = useState(0);
  const [items, setItems] = useState(d.items);
  const [cell, setCell] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [off, setOff] = useState(() => startOff(d.items.slice(0, 10)));

  if (kind === "overview") {
    const findings = pageData(`${seed}/f`, "findings", 12);
    const activity = pageData(`${seed}/t`, "timeline", 5);
    return (
      <div className="space-y-4">
        <Slabs stats={d.stats} />
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="Open findings, last 12 weeks" note="The lime bar is this week.">
            <Bars bars={d.bars} label="Open findings for each of the last 12 weeks" />
          </Glass>
          <Glass title="Findings by severity">
            <Donut parts={partsOf(findings.items)} label="Findings by severity" />
          </Glass>
        </div>
        <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_18rem]">
          <Glass title="Fixed each week" note="Findings closed over the last 12 weeks.">
            <Trend points={activity.bars} label="Findings fixed in each of the last 12 weeks" />
          </Glass>
          <Glass title="Health score" className="flex flex-col justify-between">
            <Gauge value={d.score} label="Health score" />
          </Glass>
        </div>
        <RecordList
          kind="findings"
          items={findings.items.slice(0, 5)}
          title="Needs attention"
          plain
        />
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
                <Pill tone={paused ? "amber" : "mint"}>{paused ? "Paused" : "Working"}</Pill>
              </div>
              <p className="mt-2 max-w-[52ch] text-muted-foreground">
                Looks at new records for {m.short.toLowerCase()}, explains them in plain words and
                proposes what to do. It asks you before anything is changed.
              </p>
              <Button
                className="mt-4"
                onClick={() => tell(`As the ${sub.name}, summarise what needs attention`)}
              >
                Ask for a summary
              </Button>
              <Button
                variant="secondary"
                className="mt-4 ml-2"
                onClick={() => {
                  setPaused(!paused);
                  toast.success(paused ? `${sub.name} is working again` : `${sub.name} is paused`);
                }}
              >
                {paused ? "Resume agent" : "Pause agent"}
              </Button>
            </div>
            <p className="text-right">
              <span className="block text-sm text-muted-foreground">Tasks finished this week</span>
              <span className="numeral mt-3 block text-8xl">{d.stats[3]?.value}</span>
            </p>
          </div>
        </Glass>
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="Tasks finished each week">
            <Trend points={d.bars} label="Tasks finished in each of the last 12 weeks" />
          </Glass>
          <Glass title="What it may do">
            <Switches items={rules.items} />
          </Glass>
        </div>
        <RecordList kind="queue" items={work.items} title="Current work" plain />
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
                <Pill tone={connected ? "mint" : "amber"}>
                  {connected ? "Connected for this visit" : "Not connected"}
                </Pill>
              </div>
              <p className="mt-2 max-w-[52ch] text-muted-foreground">
                Brings records from this source into AYRA Cyber Security. It only reads; it never
                changes anything on the other side.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {connected ? (
                <Button variant="destructive" onClick={() => setConnected(false)}>
                  Disconnect
                </Button>
              ) : (
                <FormDialog
                  trigger={<Button>Connect</Button>}
                  title={`Connect ${sub.name}`}
                  description="This is a design preview: the details are not sent or saved anywhere."
                  submit="Connect"
                  fields={[
                    { name: "address", label: "Address", required: true, placeholder: "https://" },
                    { name: "name", label: "Name for this connection", value: sub.name },
                    {
                      name: "every",
                      label: "Sync",
                      type: "select",
                      options: ["Every hour", "Every night", "Every week"].map((v) => ({
                        value: v,
                        label: v,
                      })),
                    },
                  ]}
                  onSubmit={() => {
                    setConnected(true);
                    toast.success("Connected for this visit");
                  }}
                />
              )}
              <Button
                variant="secondary"
                onClick={() =>
                  connected
                    ? toast.success("The test passed")
                    : toast("Connect first, then test the connection.")
                }
              >
                Test connection
              </Button>
            </div>
          </div>
        </Glass>
        <div className="grid gap-4 @4xl:grid-cols-2">
          <RecordList kind="health" items={checks.items} title="Checks" plain />
          <Glass title="Records brought in each week">
            <Trend points={d.bars} label="Records brought in for each of the last 12 weeks" />
          </Glass>
        </div>
        <Glass title="Sync history">
          <Timeline items={sync.items} />
        </Glass>
      </div>
    );
  }

  if (kind === "settings") {
    if (ACCESS.test(sub.name) || /Role/.test(sub.name)) {
      const agents = /Agent|AI Access/.test(sub.name);
      return (
        <div className="space-y-4">
          <AccessMatrix
            title={sub.name}
            rows={agents ? AGENT_ROWS : ROLES}
            cols={agents ? AGENT_ABILITIES : ABILITIES}
          />
          <Glass title="Rules">
            <Switches items={d.items.slice(0, 5)} />
          </Glass>
        </div>
      );
    }
    return (
      <div className="space-y-4">
        <Glass
          title={sub.name}
          note="Changes are kept for this visit only until the system is connected."
          action={
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setResets(resets + 1);
                  setOff(startOff(d.items.slice(0, 10)));
                  toast("Back to the starting values");
                }}
              >
                Reset
              </Button>
              <Button onClick={() => toast.success("Saved for this visit")}>Save changes</Button>
            </div>
          }
        >
          <Switches items={d.items.slice(0, 6)} state={[off, setOff]} />
        </Glass>
        <div className="grid gap-4 @4xl:grid-cols-[18rem_minmax(0,1fr)]">
          <Glass title="Switched on" note="Out of all the rules on this page.">
            <Gauge value={10 - off.length} of={10} label="Rules switched on" />
          </Glass>
          <Glass title="More rules">
            <Switches items={d.items.slice(6, 10)} state={[off, setOff]} />
          </Glass>
        </div>
        <Glass title="How often">
          <Frequency key={resets} />
        </Glass>
      </div>
    );
  }

  if (kind === "timeline") {
    return (
      <div className="space-y-4">
        <Glass title="Events each week">
          <Trend points={d.bars} label="Events in each of the last 12 weeks" />
        </Glass>
        <RecordList kind="timeline" items={items} onItems={setItems} />
      </div>
    );
  }

  if (kind === "reports") {
    const findings = pageData(`${seed}/f`, "findings", 14);
    return (
      <div className="space-y-4">
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="Trend, last 12 weeks">
            <Trend points={d.bars} label="Trend for each of the last 12 weeks" />
          </Glass>
          <Glass title="What the reports cover">
            <Donut parts={partsOf(findings.items)} label="Findings covered, by severity" />
          </Glass>
        </div>
        <RecordList kind="reports" items={items.slice(0, 7)} onItems={setItems} />
      </div>
    );
  }

  if (kind === "health") {
    const pass = items.filter((i) => i.tag === "Pass").length;
    return (
      <div className="space-y-4">
        <div className="grid gap-4 @4xl:grid-cols-[18rem_minmax(0,1fr)]">
          <Glass title="Checks passing" note="Last checked 4 min ago">
            <Gauge value={pass} of={items.length} label="Checks passing" />
          </Glass>
          <Glass title="Results">
            <HBars parts={partsOf(items)} label="Checks by result" />
          </Glass>
        </div>
        <RecordList kind="health" items={items} onItems={setItems} />
      </div>
    );
  }

  if (kind === "queue") {
    if (sub.name === "Playbook Builder") return <PlaybookBuilder />;
    if (DETAIL.test(sub.name)) return <DetailPage items={items} kind="queue" />;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
          {(
            [
              ["Waiting for you", "lime"],
              ["In progress", "iris"],
              ["Blocked", "red"],
              ["Done", "mint"],
            ] as [string, Tone][]
          ).map(([name, tone]) => (
            <Tile
              key={name}
              name={name}
              tone={tone}
              value={items.filter((i) => i.tag === name).length}
            />
          ))}
        </div>
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="By status">
            <Donut parts={partsOf(items)} label="Tasks by status" />
          </Glass>
          <Glass title="Work for each owner">
            <HBars parts={byOwner(items)} label="Tasks for each owner" />
          </Glass>
        </div>
        <RecordList kind="queue" items={items} onItems={setItems} />
      </div>
    );
  }

  if (kind === "findings") {
    if (DETAIL.test(sub.name)) return <DetailPage items={items} kind="findings" />;
    const shown = cell ? items.filter((i) => cellOf(i) === cell) : items;
    return (
      <div className="space-y-4">
        {RELATE.test(sub.name) && <Relations items={items} />}
        {RISK.test(sub.name) && <RiskMatrix items={items} picked={cell} onPick={setCell} />}
        <div className="grid gap-4 @4xl:grid-cols-2">
          <Glass title="By severity">
            <Donut parts={partsOf(items)} label="Records by severity" />
          </Glass>
          {SCORES.test(sub.name) ? (
            <Glass title="By score">
              <HBars parts={scoreBands(items)} label="Records by score band" />
            </Glass>
          ) : (
            <Glass title="Most affected assets">
              <HBars
                parts={topAssets(items)}
                label="Records for each of the most affected assets"
              />
            </Glass>
          )}
        </div>
        <RecordList
          key={cell ?? "all"}
          kind="findings"
          items={shown}
          onItems={(next) =>
            setItems(cell ? [...next, ...items.filter((i) => cellOf(i) !== cell)] : next)
          }
        />
      </div>
    );
  }

  if (/Mapping|Classification/.test(sub.name)) {
    const classify = sub.name === "Data Classification";
    return (
      <div className="space-y-4">
        <MapMatrix
          title={sub.name}
          rows={classify ? [...new Set(items.map((i) => i.asset))].slice(0, 8) : CONTROLS}
          cols={
            classify
              ? ["Personal data", "Payment data", "Sign-in data", "Business data"]
              : ["ISO 27001", "SOC 2", "PCI DSS", "GDPR"]
          }
          states={
            classify
              ? [
                  ["None", "plain"],
                  ["Some", "amber"],
                  ["Yes", "red"],
                ]
              : COVER
          }
        />
        <RecordList kind="inventory" items={items} onItems={setItems} variant={variant} />
      </div>
    );
  }

  const states = variant?.states ?? [];
  return (
    <div className="space-y-4">
      {RELATE.test(sub.name) && <Relations items={items} />}
      <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
        <Tile name="Total" value={items.length} />
        {states.map(([name, tone]) => (
          <Tile
            key={name}
            name={name}
            tone={tone}
            value={items.filter((i) => i.tag === name).length}
          />
        ))}
      </div>
      <div className="grid gap-4 @4xl:grid-cols-2">
        <Glass title="By status">
          <Donut parts={partsOf(items)} label="Records by status" />
        </Glass>
        <Glass title="By type">
          <HBars parts={byType(items)} label="Records by type" />
        </Glass>
      </div>
      <RecordList kind="inventory" items={items} onItems={setItems} variant={variant} />
    </div>
  );
}

function Frequency() {
  const [scan, setScan] = useState("night");
  const [keep, setKeep] = useState("1y");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-medium">Scan</span>
        <Choice
          small
          label="Scan frequency"
          value={scan}
          onChange={setScan}
          options={[
            { id: "hour", name: "Hourly" },
            { id: "night", name: "Nightly" },
            { id: "week", name: "Weekly" },
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-medium">Keep records for</span>
        <Choice
          small
          label="How long records are kept"
          value={keep}
          onChange={setKeep}
          options={[
            { id: "90d", name: "90 days" },
            { id: "1y", name: "1 year" },
            { id: "3y", name: "3 years" },
          ]}
        />
      </div>
    </div>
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
      <div key={`${m.id}/${sub.id}`} className="view-in">
        <Body m={m} sub={sub} />
      </div>
    </div>
  );
}
