import { useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Home, Search as SearchIcon, X } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import wordmark from "@/assets/software-vala-wordmark.png.asset.json";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { askAyraFn } from "@/lib/ayra.functions";
import { MODULES, firstPage, moduleById, type SecModule } from "@/lib/sec/modules";
import { cn } from "@/lib/utils";

import { AyraFace, AyraPanel, FIRST_LINES, type ChatLine } from "./ayra";
import { ModIcon } from "./mod-icon";
import { Search } from "./search";

type Question = {
  question: string;
  history: { who: ChatLine["who"]; text: string }[];
  moduleId?: string;
  pageId?: string;
};

const ShellContext = createContext<{ tell: (text: string) => void; busy: boolean }>({
  tell: () => undefined,
  busy: false,
});
/** True while AYRA is working on an answer; she takes one question at a time. */
export const useAyraBusy = () => useContext(ShellContext).busy;
/** Gives AYRA an instruction from anywhere, and brings her into view. */
export const useTell = () => useContext(ShellContext).tell;

function ModuleKey({ m, active, onPress }: { m: SecModule; active: boolean; onPress: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to="/m/$moduleId/$pageId"
          params={firstPage(m)}
          onClick={onPress}
          aria-label={m.name}
          aria-current={active ? "true" : undefined}
          className={cn(
            "group relative grid size-12 shrink-0 place-items-center rounded-xl transition-colors",
            active
              ? "bg-linear-to-b from-foreground/22 to-foreground/8 shadow-[inset_0_1px_0_oklch(1_0_0/35%),0_6px_12px_-6px_oklch(0_0_0/70%)]"
              : "hover:bg-foreground/8",
          )}
        >
          {active && (
            <span aria-hidden className="absolute inset-y-3 -left-1.5 w-1 rounded-full bg-lime" />
          )}
          <ModIcon
            m={m}
            className={cn(
              "size-9 transition-[transform,filter] duration-200 group-hover:scale-110 group-hover:saturate-100",
              !active && "saturate-[0.6]",
            )}
          />
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">
        {m.n} {m.name}
      </TooltipContent>
    </Tooltip>
  );
}

function SidePanel({ m, pageId, close }: { m: SecModule; pageId: string; close: () => void }) {
  return (
    <div className="glass flex h-full flex-col rounded-2xl p-4">
      <div className="flex items-start justify-between">
        <span className="numeral text-6xl text-foreground/90">{m.n}</span>
        <Button size="icon-sm" variant="ghost" aria-label="Close side panel" onClick={close}>
          <X />
        </Button>
      </div>
      <h2 className="mt-5 text-xl leading-tight font-semibold">{m.name}</h2>
      <ul className="mt-5 min-h-0 flex-1 space-y-1 overflow-y-auto">
        {m.subs.map((s) => (
          <li key={s.id}>
            <Link
              to="/m/$moduleId/$pageId"
              params={{ moduleId: m.id, pageId: s.id }}
              aria-current={pageId === s.id ? "page" : undefined}
              className={cn(
                "block rounded-lg px-3 py-2 font-medium transition-colors",
                pageId === s.id
                  ? "bg-mint text-ink"
                  : "text-muted-foreground hover:bg-foreground/8 hover:text-foreground",
              )}
            >
              {s.name}
            </Link>
          </li>
        ))}
      </ul>
      <ModIcon
        m={m}
        className="mt-4 size-24 self-end opacity-90 drop-shadow-[0_18px_14px_oklch(0.08_0.03_264/70%)]"
      />
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = useLocation({ select: (l) => l.pathname });
  // Read from the address itself, so the rail and side panel follow every page change.
  const [, area, moduleId, pageId = ""] = path.split("/");
  const current = area === "m" ? moduleById(moduleId) : undefined;
  const [panel, setPanel] = useState(false);
  // null leaves it to the screen: AYRA sits beside the work on wide screens, and is tucked away on small ones.
  const [ayra, setAyra] = useState<boolean | null>(null);
  const [searching, setSearching] = useState(false);
  const [lines, setLines] = useState<ChatLine[]>(FIRST_LINES);
  const main = useRef<HTMLElement>(null);

  const ask = useServerFn(askAyraFn);
  const answer = useMutation({ mutationFn: (data: Question) => ask({ data }) });
  const nextId = useRef(FIRST_LINES.length + 1);
  const say = (who: ChatLine["who"], text: string) => {
    const id = nextId.current++;
    setLines((l) => [...l, { id, who, text }]);
  };
  const busy = answer.isPending;

  const tell = (text: string) => {
    setAyra(true);
    if (busy) return;
    const history = lines.slice(-6).map(({ who, text: t }) => ({ who, text: t.slice(0, 1500) }));
    say("you", text);
    answer.mutate(
      {
        question: text.slice(0, 500),
        history,
        ...(current && pageId ? { moduleId: current.id, pageId } : {}),
      },
      {
        onSuccess: (r) => say("ayra", r.text || r.error || "I have no answer for that."),
        onError: () => say("ayra", "I could not be reached. Your question was not answered."),
      },
    );
  };

  useEffect(() => {
    main.current?.scrollTo({ top: 0 });
  }, [path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching((o) => !o);
      }
    };
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--lx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--ly", `${e.clientY}px`);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <ShellContext.Provider value={{ tell, busy }}>
      <TooltipProvider delayDuration={250}>
        <div className="relative isolate flex h-dvh flex-col overflow-hidden bg-linear-to-br from-navy to-background">
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
            <div className="lamp" />
          </div>
          <p className="shrink-0 bg-iris px-4 py-1.5 text-center text-sm font-medium text-ink">
            Design preview: every record here is an example, and nothing is connected yet.
          </p>
          <div className="flex min-h-0 flex-1">
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex h-16 shrink-0 items-center gap-3 px-3">
                <Link
                  to="/"
                  aria-label="Software Vala, go to the overview"
                  className="key shrink-0 rounded-lg px-2 py-1 [--face:white]"
                >
                  <img src={wordmark.url} alt="" className="h-9 w-auto" />
                </Link>
                <span className="hidden min-w-0 truncate text-lg font-semibold tracking-tight sm:block">
                  AYRA Cyber Security
                </span>
                <span className="flex-1" />
                <button
                  type="button"
                  onClick={() => setSearching(true)}
                  aria-label="Search"
                  className="well flex h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:text-foreground md:w-64"
                >
                  <SearchIcon aria-hidden className="size-4" />
                  <span className="hidden md:inline">Search or give an instruction</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAyra(true)}
                  className={cn(
                    "h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-mint pr-4 pl-1 font-semibold text-ink",
                    ayra === null ? "flex xl:hidden" : ayra ? "hidden" : "flex",
                  )}
                >
                  <AyraFace className="size-8" />
                  AYRA
                </button>
              </header>
              <div className="flex min-h-0 flex-1 gap-3 px-3 pb-3">
                <nav
                  aria-label="Security modules"
                  className="glass hidden w-16 shrink-0 flex-col items-center gap-1 overflow-y-auto rounded-2xl py-2 lg:flex"
                >
                  {MODULES.map((m) => (
                    <ModuleKey
                      key={m.id}
                      m={m}
                      active={current?.id === m.id}
                      onPress={() => setPanel(current?.id === m.id ? !panel : true)}
                    />
                  ))}
                </nav>
                {panel && current && (
                  <div className="hidden w-60 shrink-0 lg:block">
                    <SidePanel m={current} pageId={pageId} close={() => setPanel(false)} />
                  </div>
                )}
                <main
                  ref={main}
                  className="@container min-w-0 flex-1 overflow-y-auto rounded-2xl px-1 pb-6"
                >
                  {children}
                </main>
              </div>
              <nav
                aria-label="Security modules"
                className="glass flex shrink-0 gap-1 overflow-x-auto px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
              >
                <Link
                  to="/"
                  aria-current={path === "/" ? "page" : undefined}
                  className="flex w-18 shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-medium aria-[current]:bg-foreground/14"
                >
                  <Home className="size-8 p-1" /> Overview
                </Link>
                {MODULES.map((m) => (
                  <Link
                    key={m.id}
                    to="/m/$moduleId/$pageId"
                    params={firstPage(m)}
                    aria-current={current?.id === m.id ? "true" : undefined}
                    className="flex w-18 shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 text-center text-xs leading-tight font-medium aria-[current]:bg-foreground/14"
                  >
                    <ModIcon m={m} className="size-8" />
                    <span className="w-full truncate px-1">{m.short}</span>
                  </Link>
                ))}
              </nav>
            </div>
            <div
              className={cn(
                "shrink-0 max-lg:fixed max-lg:inset-0 max-lg:z-40 lg:w-88 lg:py-3 lg:pr-3",
                ayra === null ? "hidden xl:block" : ayra ? "block" : "hidden",
              )}
            >
              <div className="h-full overflow-hidden lg:rounded-xl lg:border">
                <AyraPanel lines={lines} busy={busy} onSend={tell} onClose={() => setAyra(false)} />
              </div>
            </div>
          </div>
          <Search open={searching} onOpenChange={setSearching} tell={tell} />
        </div>
      </TooltipProvider>
    </ShellContext.Provider>
  );
}
