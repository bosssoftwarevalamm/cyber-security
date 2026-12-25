import { kindOf, pageData } from "./data";
import { MODULES, findPage, pageOf } from "./modules";

const PAGES: [string, string][] = [
  ["command", "Critical Findings"],
  ["command", "Active Incidents"],
  ["command", "Connector Health"],
  ["incidents", "Containment Approval"],
  ["cases", "All Findings"],
];

function records(moduleId: string, pageId: string) {
  const found = findPage(moduleId, pageId);
  if (!found) return "";
  const kind = kindOf(found.sub.name);
  const rows = pageData(`${moduleId}/${pageId}`, kind).items.map((i) =>
    [i.tag && `[${i.tag}]`, i.title, i.detail, i.when].filter(Boolean).join(" | "),
  );
  return `## ${found.module.name} > ${found.sub.name}\n${rows.join("\n")}`;
}

/** Everything AYRA may use to answer: the same records the screens show, as plain text. */
export function appBrief(moduleId?: string, pageId?: string) {
  const open = moduleId && pageId ? records(moduleId, pageId) : "";
  return [
    "# Overview numbers\nSecurity posture 82 of 100, up 4 points since last week. Critical findings 3 (1 new today, 2 waiting for a fix). Active incidents 2 (1 waiting for the owner, 1 being contained). Assets watched 184 (42 servers, 31 domains). Connectors 9 (7 healthy, 2 need attention).",
    ...PAGES.map(([m, name]) => records(m, pageOf(m, name).pageId)),
    open && `# The page the person has open right now\n${open}`,
    `# Modules in the app\n${MODULES.map((m) => `${m.n} ${m.name}`).join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
