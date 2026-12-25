import { ICONS } from "@/lib/sec/icons";
import type { SecModule } from "@/lib/sec/modules";
import { cn } from "@/lib/utils";

export function ModIcon({ m, className }: { m: SecModule; className?: string }) {
  const src = ICONS[m.id];
  if (src) return <img src={src} alt="" className={cn("shrink-0 object-contain", className)} />;
  return (
    <span aria-hidden className={cn("chip shrink-0", className)}>
      <m.Icon />
    </span>
  );
}
