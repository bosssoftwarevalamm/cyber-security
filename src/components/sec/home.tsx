import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState, type CSSProperties, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { MODULES, firstPage, pageOf } from "@/lib/sec/modules";

import { AyraFace } from "./ayra";
import { Glass } from "./kit";
import { ModIcon } from "./mod-icon";
import { useAyraBusy, useTell } from "./shell";

const SLABS = [
  {
    name: "Critical findings",
    value: 3,
    facts: [
      ["New today", 1],
      ["Waiting for a fix", 2],
    ],
    to: pageOf("command", "Critical Findings"),
    slab: "var(--lime)",
    ink: "var(--navy)",
  },
  {
    name: "Active incidents",
    value: 2,
    facts: [
      ["Waiting for you", 1],
      ["Being contained", 1],
    ],
    to: pageOf("command", "Active Incidents"),
    slab: "var(--mint)",
    ink: "var(--ink)",
  },
  {
    name: "Assets watched",
    value: 184,
    facts: [
      ["Servers", 42],
      ["Domains", 31],
    ],
    to: pageOf("assets", "Asset Overview"),
    slab: "var(--offwhite)",
    ink: "var(--ink)",
  },
  {
    name: "Connectors",
    value: 9,
    facts: [
      ["Healthy", 7],
      ["Need attention", 2],
    ],
    to: pageOf("connectors", "Connection Status"),
    slab: "var(--royal)",
    ink: "var(--foreground)",
  },
] as const;

const QUESTIONS = [
  "Which finding should I fix first, and why?",
  "Explain the critical findings in plain words",
  "What is waiting for my approval?",
  "Which connectors need attention?",
];

/** Ask AYRA about the findings on screen. Her answer appears in her panel. */
function Helper() {
  const tell = useTell();
  const busy = useAyraBusy();
  const [text, setText] = useState("");
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    tell(text.trim());
    setText("");
  };
  return (
    <Glass
      title="Ask AYRA about your findings"
      note="She explains what a finding means, why it matters and what to do next, using only what this app shows."
      action={<AyraFace className="size-11" />}
    >
      <ul className="flex flex-wrap gap-2">
        {QUESTIONS.map((q) => (
          <li key={q}>
            <button
              type="button"
              disabled={busy}
              onClick={() => tell(q)}
              className="well cursor-pointer rounded-full px-3.5 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {q}
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <label htmlFor="helper-question" className="sr-only">
          Your question about a finding
        </label>
        <input
          id="helper-question"
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask about any finding, incident or connector"
          className="well h-11 min-w-0 flex-1 rounded-xl px-3.5 text-sm outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="submit" variant="lime" className="h-11 px-5" disabled={busy}>
          {busy ? "Answering" : "Ask AYRA"}
        </Button>
      </form>
    </Glass>
  );
}

export function HomeView() {
  const tell = useTell();
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 @xl:gap-4 @4xl:grid-cols-4 @4xl:grid-rows-2">
        <section className="glass col-span-2 flex min-h-72 min-w-0 flex-col justify-between gap-8 rounded-2xl p-5 @xl:p-6 @4xl:row-span-2">
          <div>
            <h1 className="text-4xl leading-[1.02] font-medium tracking-[-0.045em] text-pretty @6xl:text-5xl">
              Your security at a glance
            </h1>
            <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
              Three critical findings and one approval need you today. Everything else is being
              watched by AYRA and her agents.
            </p>
            <Button
              variant="lime"
              className="mt-5 h-11 px-5"
              onClick={() => tell("Brief me on what needs my attention today")}
            >
              Hear it from AYRA
            </Button>
          </div>
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="font-semibold">Security posture</p>
              <p className="text-sm text-muted-foreground">Up 4 points since last week</p>
            </div>
            <p className="numeral text-8xl @xl:text-9xl">
              82<span className="text-4xl text-muted-foreground">/100</span>
            </p>
          </div>
        </section>
        {SLABS.map((s) => (
          <Link
            key={s.name}
            to="/m/$moduleId/$pageId"
            params={s.to}
            style={{ "--slab": s.slab, "--slab-ink": s.ink } as CSSProperties}
            className="slab group flex min-h-44 min-w-0 flex-col justify-between gap-6 rounded-2xl p-4 transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 @xl:p-5"
          >
            <span className="block">
              <span className="flex items-start justify-between gap-2 text-xl leading-tight font-medium tracking-tight">
                {s.name}
                <ArrowUpRight
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </span>
              <span className="mt-2.5 block text-sm leading-snug">
                {s.facts.map(([k, v]) => (
                  <span key={k} className="block">
                    {k} <b className="font-semibold">{v}</b>
                  </span>
                ))}
              </span>
            </span>
            <span className="numeral block text-right text-6xl @3xl:text-7xl">{s.value}</span>
          </Link>
        ))}
      </div>
      <Helper />
      <section aria-labelledby="all-modules">
        <h2 id="all-modules" className="mt-8 mb-4 px-1 text-2xl font-medium tracking-tight">
          All 28 modules
        </h2>
        <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @5xl:grid-cols-4">
          {MODULES.map((m) => (
            <li key={m.id} className="min-w-0">
              <Link
                to="/m/$moduleId/$pageId"
                params={firstPage(m)}
                className="glass group flex h-full min-h-40 flex-col justify-between gap-4 rounded-2xl p-4 transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="numeral text-4xl text-foreground/85">{m.n}</span>
                  <ModIcon
                    m={m}
                    className="size-14 transition-transform duration-200 group-hover:scale-110"
                  />
                </span>
                <span>
                  <span className="block leading-tight font-semibold">{m.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {m.subs.length} pages
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
