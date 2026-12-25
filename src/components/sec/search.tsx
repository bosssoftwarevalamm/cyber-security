import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MODULES } from "@/lib/sec/modules";

import { ModIcon } from "./mod-icon";

const PAGES = MODULES.flatMap((m) => m.subs.map((s) => ({ m, s, key: `${m.id}/${s.id}` })));

/** Search across every page, and hand anything else to AYRA. */
export function Search({
  open,
  onOpenChange,
  tell,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tell: (text: string) => void;
}) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const done = (fn: () => void) => {
    onOpenChange(false);
    setQ("");
    fn();
  };
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = PAGES.filter((p) =>
    words.every((w) => `${p.s.name} ${p.m.name}`.toLowerCase().includes(w)),
  ).slice(0, 9);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-xl translate-y-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search or give an instruction</DialogTitle>
        <DialogDescription className="sr-only">
          Find a page, or tell AYRA what to do.
        </DialogDescription>
        <Command shouldFilter={false}>
          <CommandInput
            value={q}
            onValueChange={setQ}
            placeholder="Search or give an instruction"
            className="h-14 text-base"
          />
          <CommandList className="max-h-[60dvh] p-2">
            {found.length > 0 && (
              <CommandGroup heading="Pages">
                {found.map((p) => (
                  <CommandItem
                    key={p.key}
                    value={p.key}
                    onSelect={() =>
                      done(
                        () =>
                          void navigate({
                            to: "/m/$moduleId/$pageId",
                            params: { moduleId: p.m.id, pageId: p.s.id },
                          }),
                      )
                    }
                    className="gap-3 rounded-lg px-3 py-2.5"
                  >
                    <ModIcon m={p.m} className="size-7" />
                    <span className="min-w-0 truncate font-medium">{p.s.name}</span>
                    <span className="ml-auto shrink-0 text-sm text-muted-foreground">
                      {p.m.short}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {q.trim() && (
              <CommandGroup heading="AYRA">
                <CommandItem
                  value="ask-ayra"
                  onSelect={() => done(() => tell(q.trim()))}
                  className="rounded-lg px-3 py-2.5 font-medium"
                >
                  Tell AYRA: "{q.trim()}"
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
