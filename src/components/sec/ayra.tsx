import { Link } from "@tanstack/react-router";
import { ArrowUp, Brain, KeyRound, ListChecks, Mic, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import eyesClosed from "@/assets/ayra-eyes-closed.webp.asset.json";
import portrait from "@/assets/ayra-portrait.webp.asset.json";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { pageOf } from "@/lib/sec/modules";
import { cn } from "@/lib/utils";

import { SwitchRow } from "./kit";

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

type ToolId = (typeof TOOLS)[number]["id"];

/** What each tool lists. Each row is a switch; the choices are kept for this visit. */
const TOOL_ROWS: Record<Exclude<ToolId, "mic">, { note: string; rows: [string, string][] }> = {
  key: {
    note: "The read-only logins AYRA may use to look at your systems. Turn one off and she stops using it.",
    rows: [
      ["Hostinger / VPS", "Read-only key, last used 4 min ago"],
      ["Cloudflare", "Read-only token, last used 1 hour ago"],
      ["GitHub", "Read-only app, last used today"],
      ["Email reports", "Sends the weekly summary"],
    ],
  },
  brain: {
    note: "How AYRA thinks and answers.",
    rows: [
      ["Ask before any change", "Nothing is changed until you approve it"],
      ["Use only this app's information", "She never guesses about things she cannot see"],
      ["Explain in plain words", "Answers avoid technical terms"],
      ["Suggest the next step", "Each finding comes with what to do"],
    ],
  },
  task: {
    note: "Work AYRA does on her own, on a schedule.",
    rows: [
      ["Nightly scan", "Every night at 02:00"],
      ["Connector check", "Every hour"],
      ["Certificate watch", "Every morning at 07:00"],
      ["Weekly summary", "Mondays at 08:00"],
    ],
  },
};

type Recognizer = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

/** Speak a message instead of typing it, and have answers read aloud. */
function Voice({
  onHeard,
  aloud,
  onAloud,
}: {
  onHeard: (text: string) => void;
  aloud: boolean;
  onAloud: (on: boolean) => void;
}) {
  const [can, setCan] = useState<{ hear: boolean; speak: boolean } | null>(null);
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognizer | null>(null);

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    setCan({
      hear: !!(w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]),
      speak: "speechSynthesis" in window,
    });
    return () => rec.current?.stop();
  }, []);

  const listen = () => {
    if (listening) {
      rec.current?.stop();
      return;
    }
    const w = window as unknown as Record<string, unknown>;
    const Make = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as
      (new () => Recognizer) | undefined;
    if (!Make) return;
    const r = new Make();
    r.lang = navigator.language || "en-US";
    r.interimResults = true;
    r.onresult = (e) =>
      onHeard(
        Array.from(e.results)
          .map((res) => res[0]?.transcript ?? "")
          .join(" ")
          .trim(),
      );
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Speak your message and it appears in the message box, ready to send.
      </p>
      <Button
        variant={listening ? "destructive" : "lime"}
        className="w-full"
        disabled={!can?.hear}
        onClick={listen}
      >
        <Mic /> {listening ? "Stop listening" : "Start listening"}
      </Button>
      {can && !can.hear && (
        <p role="status" className="text-sm text-muted-foreground">
          This browser cannot listen. Voice input works in Chrome, Edge and Safari.
        </p>
      )}
      <ul>
        <SwitchRow
          title="Read answers aloud"
          detail={can && !can.speak ? "This browser cannot speak" : "AYRA speaks each new answer"}
          on={aloud}
          onChange={onAloud}
          disabled={!can?.speak}
        />
      </ul>
    </div>
  );
}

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
  const [tool, setTool] = useState<ToolId | null>(null);
  const [off, setOff] = useState<string[]>([]);
  const [aloud, setAloud] = useState(false);
  const spoken = useRef(lines.at(-1)?.id ?? 0);
  const [tab, setTab] = useState<"updates" | "log">("updates");
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const open = TOOLS.find((t) => t.id === tool);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [lines.length, busy]);

  useEffect(() => {
    // Read a new answer aloud once, when the person asked for that.
    const last = lines.at(-1);
    if (!last || last.id === spoken.current) return;
    spoken.current = last.id;
    if (!aloud || last.who !== "ayra" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(last.text));
  }, [lines, aloud]);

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
            {open.id === "mic" ? (
              <Voice
                onHeard={setText}
                aloud={aloud}
                onAloud={(on) => {
                  setAloud(on);
                  if (!on && "speechSynthesis" in window) window.speechSynthesis.cancel();
                }}
              />
            ) : (
              <>
                <p className="mb-4 text-sm text-muted-foreground">
                  {TOOL_ROWS[open.id].note} Your choices are kept for this visit.
                </p>
                <ul>
                  {TOOL_ROWS[open.id].rows.map(([title, detail]) => (
                    <SwitchRow
                      key={title}
                      title={title}
                      detail={detail}
                      on={!off.includes(title)}
                      onChange={(on) =>
                        setOff(on ? off.filter((x) => x !== title) : [...off, title])
                      }
                    />
                  ))}
                </ul>
              </>
            )}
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
