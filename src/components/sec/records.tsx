import { Search as SearchIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { explain, PEOPLE, type Item, type Kind, type Variant } from "@/lib/sec/data";
import { cn } from "@/lib/utils";

import { Choice, Empty, FormDialog, Glass, Monogram, Pill, type Tone } from "./kit";
import { useTell } from "./shell";

/** Words for each kind of list: what a record is called and what the main button says. */
const WORDS: Record<Kind, { one: string; many: string; add?: string; tags: [string, Tone][] }> = {
  findings: {
    one: "finding",
    many: "findings",
    add: "Add finding",
    tags: [
      ["Critical", "red"],
      ["High", "amber"],
      ["Medium", "lime"],
      ["Low", "mint"],
      ["Info", "plain"],
    ],
  },
  queue: {
    one: "task",
    many: "tasks",
    add: "Add task",
    tags: [
      ["Waiting for you", "lime"],
      ["In progress", "iris"],
      ["Blocked", "red"],
      ["Done", "mint"],
    ],
  },
  inventory: {
    one: "record",
    many: "records",
    add: "Add record",
    tags: [
      ["Watched", "mint"],
      ["Not scanned", "amber"],
      ["Offline", "red"],
    ],
  },
  health: { one: "check", many: "checks", tags: [] },
  reports: { one: "report", many: "reports", add: "New report", tags: [["Ready", "mint"]] },
  timeline: { one: "event", many: "events", tags: [] },
  overview: { one: "record", many: "records", tags: [] },
  agent: { one: "task", many: "tasks", tags: [] },
  connector: { one: "check", many: "checks", tags: [] },
  settings: { one: "rule", many: "rules", tags: [] },
};

function download(name: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const csv = (items: Item[]) =>
  [
    ["Ref", "Title", "Asset", "Type", "Owner", "Status", "Score", "Updated"],
    ...items.map((i) => [i.ref, i.title, i.asset, i.type, i.who, i.tag, String(i.value), i.when]),
  ]
    .map((row) => row.map((c) => `"${c.replaceAll('"', '""')}"`).join(","))
    .join("\n");

function Score({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="well block h-2 w-14 overflow-hidden rounded-full">
        <span
          className={cn(
            "block h-full rounded-full",
            value > 74 ? "bg-destructive" : value > 49 ? "bg-amber" : "bg-mint",
          )}
          style={{ width: `${value}%` }}
        />
      </span>
      <span className="w-6 text-right tabular-nums">{value}</span>
    </span>
  );
}

/** Everything about one record: facts, what it means, next steps, history and actions. */
export function RecordBody({
  item,
  kind,
  onChange,
  onAsk,
  variant,
}: {
  item: Item;
  kind: Kind;
  onChange: (patch: Partial<Item>) => void;
  onAsk?: () => void;
  variant?: Variant | undefined;
}) {
  const tell = useTell();
  const [done, setDone] = useState<number[]>([]);
  const { means, next } = explain(item, kind, variant);
  // A document or a person is not tied to one server, so its record names no asset.
  const named = kind === "inventory" && !!variant?.titles;
  const good = variant?.states[0];
  const one = kind === "inventory" && variant ? variant.one : WORDS[kind].one;
  const set = (tag: string, tone: Tone, say: string) => {
    onChange({ tag, tone, when: "Just now" });
    toast.success(say);
  };
  const facts: [string, ReactNode][] = [
    ["Reference", item.ref],
    ...(named ? [] : ([["Asset", item.asset]] as [string, ReactNode][])),
    ["Type", item.type],
    ["Updated", item.when],
  ];
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
        {facts.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="mt-0.5 font-medium break-words">{v}</dd>
          </div>
        ))}
        <div className="min-w-0">
          <dt className="text-muted-foreground">Score</dt>
          <dd className="mt-1.5 font-medium">
            <Score value={item.value} />
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-muted-foreground" id={`${item.id}-owner`}>
            Owner
          </dt>
          <dd className="mt-1">
            <Select value={item.who} onValueChange={(who) => onChange({ who })}>
              <SelectTrigger aria-labelledby={`${item.id}-owner`} className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[...new Set([item.who, ...PEOPLE])].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </dd>
        </div>
      </dl>
      <section>
        <h3 className="font-semibold">What this means</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{means}</p>
      </section>
      <section>
        <h3 className="font-semibold">Next steps</h3>
        <ul className="mt-2 space-y-2.5">
          {next.map((step, i) => (
            <li key={step} className="flex items-start gap-3 text-sm">
              <Checkbox
                id={`${item.id}-step-${i}`}
                className="mt-0.5"
                checked={done.includes(i)}
                onCheckedChange={(on) =>
                  setDone(on === true ? [...done, i] : done.filter((x) => x !== i))
                }
              />
              <label
                htmlFor={`${item.id}-step-${i}`}
                className={cn(
                  "cursor-pointer leading-snug",
                  done.includes(i) && "text-muted-foreground line-through",
                )}
              >
                {step}
              </label>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="font-semibold">History</h3>
        <ol className="mt-2 space-y-3 border-l pl-4 text-sm">
          {[
            [item.when, `Last change, by ${item.who}`],
            ["Earlier", "AYRA explained it and proposed the next steps"],
            ["First seen", `Recorded for ${named ? item.title : item.asset}`],
          ].map(([at, what]) => (
            <li key={what} className="relative">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[1.31rem] size-2 rounded-full bg-mint"
              />
              <span className="block text-muted-foreground">{at}</span>
              {what}
            </li>
          ))}
        </ol>
      </section>
      <div className="flex flex-wrap gap-2">
        {kind === "findings" && item.tag !== "Fixed" && (
          <Button onClick={() => set("Fixed", "mint", "Marked as fixed")}>Mark as fixed</Button>
        )}
        {kind === "queue" && item.tag === "Waiting for you" && (
          <>
            <Button onClick={() => set("In progress", "iris", "Approved")}>Approve</Button>
            <Button variant="destructive" onClick={() => set("Declined", "plain", "Declined")}>
              Decline
            </Button>
          </>
        )}
        {kind === "queue" && (item.tag === "In progress" || item.tag === "Blocked") && (
          <Button onClick={() => set("Done", "mint", "Marked as done")}>Mark as done</Button>
        )}
        {kind === "inventory" && good && item.tag !== good[0] && (
          <Button onClick={() => set(good[0], good[1], `Now ${good[0].toLowerCase()}`)}>
            {variant.fix}
          </Button>
        )}
        {kind === "health" && item.tag !== "Pass" && (
          <Button onClick={() => set("Pass", "mint", "Checked again: it passes now")}>
            Check again
          </Button>
        )}
        {kind === "reports" && (
          <Button
            onClick={() =>
              download(
                `${item.title}.txt`,
                `${item.title}\n${item.detail}\n\n${means}`,
                "text/plain",
              )
            }
          >
            Download
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            onAsk?.();
            tell(
              `Explain this ${one} in plain words and tell me what to do: ${item.tag ? `[${item.tag}] ` : ""}${item.title}${named ? "" : `, on ${item.asset}`} (${item.ref})`,
            );
          }}
        >
          Ask AYRA to explain
        </Button>
      </div>
    </div>
  );
}

type Column = { name: string; cell: (i: Item) => ReactNode; className?: string };

const tag = (i: Item) => (i.tag ? <Pill tone={i.tone}>{i.tag}</Pill> : null);
const COLUMNS: Record<Kind, Column[]> = {
  findings: [
    { name: "Asset", cell: (i) => i.asset },
    { name: "Owner", cell: (i) => i.who },
    { name: "Severity", cell: tag },
    { name: "Score", cell: (i) => <Score value={i.value} /> },
  ],
  queue: [
    { name: "Asset", cell: (i) => i.asset },
    { name: "Owner", cell: (i) => i.who },
    { name: "Status", cell: tag },
  ],
  inventory: [
    { name: "Type", cell: (i) => i.type },
    { name: "Owner", cell: (i) => i.who },
    { name: "Status", cell: tag },
    { name: "Risk", cell: (i) => <Score value={i.value} /> },
  ],
  health: [
    { name: "Asset", cell: (i) => i.asset },
    { name: "Result", cell: tag },
  ],
  reports: [
    { name: "Contents", cell: (i) => i.detail },
    { name: "Status", cell: tag },
  ],
  timeline: [
    { name: "Type", cell: tag },
    { name: "By", cell: (i) => i.who },
  ],
  overview: [{ name: "Status", cell: tag }],
  agent: [{ name: "Status", cell: tag }],
  connector: [{ name: "Result", cell: tag }],
  settings: [],
};

/** A searchable, filterable list of records. A row opens the record's detail view. */
export function RecordList({
  kind,
  items: first,
  onItems,
  title,
  plain = false,
  variant,
}: {
  /** For inventory lists: what the records are (servers, documents, people) and their states. */
  variant?: Variant | undefined;
  kind: Kind;
  items: Item[];
  /** Pass this to keep the records in the page, so charts beside the list follow changes. */
  onItems?: (next: Item[]) => void;
  title?: string;
  /** Leave out search, filters and adding, for short lists inside a dashboard. */
  plain?: boolean;
}) {
  const [inner, setInner] = useState(first);
  const items = onItems ? first : inner;
  const setItems = (fn: (list: Item[]) => Item[]) => (onItems ? onItems(fn(first)) : setInner(fn));
  const [q, setQ] = useState("");
  const [only, setOnly] = useState("all");
  const [sort, setSort] = useState("newest");
  const [openId, setOpenId] = useState<string | null>(null);
  const words =
    kind === "inventory" && variant
      ? {
          one: variant.one,
          many: variant.many,
          add: `Add ${variant.one}`,
          tags: variant.states,
        }
      : WORDS[kind];
  const named = kind === "inventory" && !!variant?.titles;
  const tags = [...new Set(items.map((i) => i.tag).filter(Boolean))];
  const needle = q.trim().toLowerCase();
  const shown = items
    .filter((i) => only === "all" || i.tag === only)
    .filter(
      (i) =>
        !needle ||
        `${i.title} ${i.asset} ${i.who} ${i.ref} ${i.tag}`.toLowerCase().includes(needle),
    )
    .sort((a, b) =>
      sort === "name" ? a.title.localeCompare(b.title) : sort === "score" ? b.value - a.value : 0,
    );
  const open = items.find((i) => i.id === openId);
  const change = (id: string, patch: Partial<Item>) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const columns = COLUMNS[kind].map((c) =>
    named && c.name === "Risk" ? { ...c, name: "Score" } : c,
  );
  const first_name = kind === "inventory" ? "Name" : kind === "timeline" ? "Event" : words.one;

  return (
    <Glass
      title={title ?? `${shown.length} ${shown.length === 1 ? words.one : words.many}`}
      action={
        !plain && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => download(`${words.many}.csv`, csv(shown))}>
              Download
            </Button>
            {words.add && (
              <FormDialog
                trigger={<Button variant="lime">{words.add}</Button>}
                title={words.add}
                description="It is added to this list for this visit."
                submit="Add"
                fields={[
                  { name: "title", label: "Title", required: true },
                  ...(named
                    ? []
                    : [
                        {
                          name: "asset",
                          label: "Asset",
                          required: true,
                          placeholder: "vps-mum-01",
                        },
                      ]),
                  {
                    name: "who",
                    label: "Owner",
                    type: "select",
                    options: PEOPLE.map((p) => ({ value: p, label: p })),
                  },
                  {
                    name: "tag",
                    label: "Status",
                    type: "select",
                    options: words.tags.map(([t]) => ({ value: t, label: t })),
                  },
                ]}
                onSubmit={(v) => {
                  const [t, tone] = words.tags.find(([name]) => name === v["tag"]) ??
                    words.tags[0] ?? ["", "plain"];
                  setItems((list) => [
                    {
                      id: `new-${list.length}-${v["title"] ?? ""}`,
                      ref: `NEW-${list.length + 1}`,
                      title: v["title"] ?? "",
                      asset: v["asset"] ?? "",
                      type: "Added by you",
                      who: v["who"] ?? "",
                      detail: [v["asset"], v["who"] && `owner ${v["who"]}`]
                        .filter(Boolean)
                        .join(", "),
                      tag: t,
                      tone,
                      when: "Just now",
                      value: 50,
                    },
                    ...list,
                  ]);
                  toast.success(`Added to ${words.many}`);
                }}
              />
            )}
          </div>
        )
      }
    >
      {!plain && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <label className="well flex h-9 min-w-40 flex-1 items-center gap-2 rounded-xl px-3 focus-within:ring-2 focus-within:ring-ring">
            <SearchIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="sr-only">Search {words.many}</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${words.many}`}
              className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </label>
          {tags.length > 1 && (
            <Choice
              small
              label="Filter"
              value={only}
              onChange={setOnly}
              options={[{ id: "all", name: "All" }, ...tags.map((t) => ({ id: t, name: t }))]}
            />
          )}
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger aria-label="Sort" className="h-9 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="name">Name, A to Z</SelectItem>
              <SelectItem value="score">Highest score</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      {shown.length === 0 ? (
        <Empty
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQ("");
                setOnly("all");
              }}
            >
              Clear search
            </Button>
          }
        >
          No {words.many} match your search.
        </Empty>
      ) : (
        <>
          <table className="hidden w-full text-left text-sm @3xl:table">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2.5 pr-4 font-medium capitalize">{first_name}</th>
                {columns.map((c) => (
                  <th key={c.name} className="py-2.5 pr-4 font-medium">
                    {c.name}
                  </th>
                ))}
                <th className="py-2.5 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr
                  key={i.id}
                  onClick={() => setOpenId(i.id)}
                  className="cursor-pointer border-b transition-colors last:border-0 hover:bg-foreground/5"
                >
                  <td className="max-w-80 py-3 pr-4">
                    <button
                      type="button"
                      className="cursor-pointer text-left font-medium underline-offset-4 hover:underline"
                    >
                      {i.title}
                    </button>
                    <span className="block text-xs text-muted-foreground">{i.ref}</span>
                  </td>
                  {columns.map((c) => (
                    <td key={c.name} className="py-3 pr-4 text-muted-foreground">
                      {c.cell(i)}
                    </td>
                  ))}
                  <td className="py-3 whitespace-nowrap text-muted-foreground">{i.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="@3xl:hidden">
            {shown.map((i) => (
              <li key={i.id} className="border-b last:border-0">
                <button
                  type="button"
                  onClick={() => setOpenId(i.id)}
                  className="flex w-full cursor-pointer items-start gap-3 py-3.5 text-left"
                >
                  {kind === "timeline" && <Monogram name={i.who} />}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-medium">
                      <span className="min-w-0 break-words">{i.title}</span>
                      {tag(i)}
                    </span>
                    <span className="mt-0.5 block text-sm break-words text-muted-foreground">
                      {kind === "timeline" ? i.who : i.detail || i.asset}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground">{i.when}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <Sheet open={!!open} onOpenChange={(on) => !on && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto border-l bg-navy-deep sm:max-w-md">
          {open && (
            <>
              <SheetHeader className="mb-6 pr-6 text-left">
                <SheetDescription className="flex flex-wrap items-center gap-2">
                  <span className="capitalize">{words.one}</span> {open.ref} {tag(open)}
                </SheetDescription>
                <SheetTitle className="text-2xl leading-tight font-medium tracking-tight">
                  {open.title}
                </SheetTitle>
              </SheetHeader>
              <RecordBody
                key={open.id}
                item={open}
                kind={kind}
                onChange={(patch) => change(open.id, patch)}
                onAsk={() => setOpenId(null)}
                variant={variant}
              />
            </>
          )}
        </SheetContent>
      </Sheet>
    </Glass>
  );
}
