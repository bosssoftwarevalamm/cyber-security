import { Link } from "@tanstack/react-router";
import { ArrowUp, Brain, KeyRound, ListChecks, Mic, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import eyesClosed from "@/assets/ayra-eyes-closed.webp.asset.json";
import portrait from "@/assets/ayra-portrait.webp.asset.json";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { pageOf } from "@/lib/sec/modules";
import { cn } from "@/lib/utils";

import { Empty } from "./kit";

export type ChatLine = {
  id: number;
  who: "you" | "ayra";
  text: string;
  open?: { name: string; moduleId: string; page: string };
};

export const FIRST_LINES: ChatLine[] = [
  {
    id: 1,
    who: "ayra",
    text: "Three critical findings need you today. The most urgent is an admin sign-in page open to the internet.",
    open: { name: "Critical Findings", moduleId: "command", page: "Critical Findings" },
  },
  {
    id: 2,
    who: "ayra",
    text: "One containment step is waiting for your approval. Nothing changes until you decide.",
    open: { name: "Containment Approval", moduleId: "incidents", page: "Containment Approval" },
  },
];

const LOG = [
  ["03:02", "Vulnerability Agent", "Finished the nightly scan"],
  ["02:47", "Cloud Agent", "Checked storage settings"],
  ["02:10", "AYRA", "Grouped 14 alerts into 2 cases"],
  ["01:36", "Incident Agent", "Asked for approval to isolate a server"],
  ["00:58", "AYRA", "Sent the weekly summary"],
] as const;

const TOOLS = [
  { id: "key", name: "Key", use: "Logins & Accounts", Icon: KeyRound },
  { id: "brain", name: "Brain", use: "Rules & AI Choice", Icon: Brain },
  { id: "task", name: "Task", use: "Schedule & Auto Work", Icon: ListChecks },
  { id: "mic", name: "Mic", use: "Voice Control", Icon: Mic },
] as const;

// Where her closed eyes sit on the portrait, as a share of its width and height.
const EYES = { left: "30.816%", top: "33.691%", width: "38.628%", height: "7.812%" };

function AyraFigure({ thinking }: { thinking: boolean }) {
  const [blink, setBlink] = useState(false);
  const figure = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const next = (delay: number) => {
      t = window.setTimeout(() => {
        setBlink(true);
        t = window.setTimeout(() => {
          setBlink(false);
          next(Math.random() < 0.18 ? 180 : 2200 + Math.random() * 3600);
        }, 130);
      }, delay);
    };
    next(1500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    // She leans a few pixels towards the pointer.
    const lean = (e: PointerEvent) => {
      const el = figure.current;
      if (!el || e.pointerType === "touch") return;
      el.style.setProperty("--px", `${((e.clientX / window.innerWidth - 0.5) * 9).toFixed(1)}px`);
      el.style.setProperty("--py", `${((e.clientY / window.innerHeight - 0.5) * 5).toFixed(1)}px`);
    };
    window.addEventListener("pointermove", lean, { passive: true });
    return () => window.removeEventListener("pointermove", lean);
  }, []);

  return (
    <div className="ayra-frame">
      <div ref={figure} className={cn("ayra-figure", thinking && "ayra-think")}>
        <div className="ayra-breath">
          <img
            src={portrait.url}
            alt="AYRA, the AI security chief"
            fetchPriority="high"
            className="inset-0 size-full"
            draggable={false}
          />
          <img
            src={eyesClosed.url}
            alt=""
            style={EYES}
            className={cn("transition-opacity duration-75", blink ? "opacity-100" : "opacity-0")}
          />
        </div>
      </div>
    </div>
  );
}

export function AyraFace({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative block overflow-hidden rounded-full bg-navy", className)}
    >
      <img
        src={portrait.url}
        alt=""
        className="absolute top-[-58%] left-[-40%] w-[180%] max-w-none"
      />
    </span>
  );
}

/** AYRA's zone, top to bottom: name, her picture, four tools, her output, and the message box. */
export function AyraPanel({
  lines,
  busy,
  onSend,
  onClose,
}: {
  lines: ChatLine[];
  busy: boolean;
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const [tool, setTool] = useState<string | null>(null);
  const [tab, setTab] = useState<"updates" | "log">("updates");
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const open = TOOLS.find((t) => t.id === tool);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [lines.length, busy]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    onSend(text.trim());
    setText("");
    setTool(null);
    setTab("updates");
  };

  return (
    <aside
      aria-label="AYRA"
      data-tool={tool ?? undefined}
      className="ayra-panel h-full w-full overflow-hidden bg-navy-deep"
    >
      <div className="flex h-11 items-center gap-2 border-b pr-2 pl-4">
        <h2 className="text-lg leading-none font-semibold tracking-tight">AYRA</h2>
        <span
          role="status"
          aria-label={busy ? "Working on it" : "Ready"}
          className={cn("size-2 rounded-full", busy ? "bg-amber" : "bg-mint")}
        />
        <Button
          size="icon-sm"
          variant="ghost"
          className="ml-auto rounded-lg"
          aria-label="Hide AYRA"
          onClick={onClose}
        >
          <X />
        </Button>
      </div>
      <AyraFigure thinking={busy} />
      <div
        role="group"
        aria-label="AYRA's tools"
        className="grid h-13 grid-cols-4 items-center gap-2 border-y px-2"
      >
        {TOOLS.map(({ id, name, use, Icon }) => (
          <Tooltip key={id}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={`${name}: ${use}`}
                aria-pressed={tool === id}
                onClick={() => setTool(tool === id ? null : id)}
                className="grid h-10 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/8 hover:text-foreground aria-pressed:bg-mint aria-pressed:text-ink"
              >
                <Icon className="size-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              {name}: {use}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      {open ? (
        <section aria-label={open.name} className="flex min-h-0 flex-col">
          <h3 className="shrink-0 truncate px-4 py-3 text-sm">
            <b className="font-semibold">{open.name}</b>{" "}
            <span className="text-muted-foreground">{open.use}</span>
          </h3>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            <Empty>{open.name} is part of the design preview. It is not set up yet.</Empty>
          </div>
        </section>
      ) : (
        <section aria-label="Output" className="flex min-h-0 flex-col">
          <div role="tablist" aria-label="Output" className="flex shrink-0 gap-4 border-b px-4">
            {(
              [
                ["updates", "AYRA Updates"],
                ["log", "Activity Log"],
              ] as const
            ).map(([id, name]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className="-mb-px h-10 cursor-pointer truncate border-b-2 border-transparent text-sm font-medium text-muted-foreground aria-selected:border-mint aria-selected:text-foreground"
              >
                {name}
              </button>
            ))}
          </div>
          <div ref={box} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-3">
            {tab === "updates" ? (
              <ol className="space-y-4">
                {lines.map((l) => (
                  <li
                    key={l.id}
                    className={cn("flex flex-col gap-2", l.who === "you" && "items-end")}
                  >
                    <p
                      className={cn(
                        "max-w-full text-sm leading-relaxed break-words whitespace-pre-wrap",
                        l.who === "you" && "max-w-[88%] rounded-lg bg-foreground/10 px-3 py-2",
                      )}
                    >
                      {l.text}
                    </p>
                    {l.open && (
                      <Link
                        to="/m/$moduleId/$pageId"
                        params={pageOf(l.open.moduleId, l.open.page)}
                        className="self-start text-sm font-medium text-mint underline-offset-4 hover:underline"
                      >
                        Open {l.open.name}
                      </Link>
                    )}
                  </li>
                ))}
                {busy && (
                  <li aria-label="AYRA is working" className="level flex h-4 items-center gap-1">
                    {[0, 140, 280].map((d) => (
                      <span
                        key={d}
                        className="h-full w-1 rounded-full bg-mint"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </li>
                )}
              </ol>
            ) : (
              <ol className="space-y-3 text-sm">
                {LOG.map(([at, who, what]) => (
                  <li key={at} className="flex gap-3">
                    <span className="shrink-0 text-muted-foreground">{at}</span>
                    <span className="min-w-0">
                      <b className="font-semibold">{who}</b> {what}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      )}
      <form onSubmit={send} className="ayra-foot flex items-end gap-2 border-t p-3">
        <label htmlFor="ayra-message" className="sr-only">
          Message AYRA
        </label>
        <textarea
          id="ayra-message"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) send(e);
          }}
          placeholder="Tell AYRA what to do"
          className="well min-w-0 flex-1 resize-none rounded-xl px-3 py-2 text-sm outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button
          type="submit"
          size="icon"
          variant="lime"
          aria-label="Send"
          disabled={busy}
          className="rounded-xl"
        >
          <ArrowUp />
        </Button>
      </form>
    </aside>
  );
}
