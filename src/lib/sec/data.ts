import type { Tone } from "@/components/sec/kit";

export type Kind =
  | "overview"
  | "agent"
  | "connector"
  | "settings"
  | "timeline"
  | "reports"
  | "health"
  | "queue"
  | "findings"
  | "inventory";

const RULES: [Kind, RegExp][] = [
  ["agent", /^(?!Endpoint).*Agent$/],
  ["connector", /(Connectors?|Integrations?|Feeds)$/],
  ["overview", /Overview|Posture$|^Enterprise Risk$|Risk Trends/],
  ["reports", /Reports?$|Analytics$|Performance$/],
  [
    "settings",
    /Settings|Policies|Permissions$|Configuration$|Retention$|Availability|Detection Rules|YARA|Access Control|Role Management|Tenant/,
  ],
  ["timeline", /History$|Timeline$|Activity$|Audit|Logs$|Custody$/],
  [
    "health",
    /Health|Status$|Freshness|Diagnostics|Monitoring|Headers|SPF|DNS Security|Integrity|Authentication$|Authentication Security|Session Security|Domain Security|Storage Security/,
  ],
  [
    "queue",
    /Queue|Approval|Inbox|Tasks$|Assignment|Tracking|^Remediation$|Planning|^Recovery$|Verification|Closure|Case Management|Investigation$|Workspace|Builder|Dry-Run|Acceptance|Scheduled|Experiments/,
  ],
  [
    "findings",
    /Findings?|Vulnerabilit|Risk|Exposure|CVE|CVSS|EPSS|IOC|Leakage|Reputation|Correlation|Prioritization|Assessment|Review$|Analysis$|Gap|Recommendations|Incidents|Alert|Impact|Details$|Privileged|Prompt/,
  ],
];

/** Which layout a page uses, decided from its name. */
export function kindOf(name: string): Kind {
  return RULES.find(([, rule]) => rule.test(name))?.[0] ?? "inventory";
}

/** The same page always shows the same example records, on the server and in the browser. */
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ASSETS = [
  "vps-mum-01",
  "vps-blr-02",
  "web-fra-01",
  "db-primary",
  "db-replica-1",
  "api-gateway",
  "shop.example.com",
  "admin.example.com",
  "mail.example.com",
  "cdn.example.net",
  "billing-service",
  "auth-service",
  "nginx-edge-1",
  "docker-host-a",
  "k8s-node-3",
  "backup-store",
  "staging.example.com",
  "payments-api",
  "office-laptop-014",
  "build-runner-2",
];
const TYPES = [
  "VPS",
  "Server",
  "Domain",
  "Subdomain",
  "API",
  "Container",
  "Database",
  "Cloud storage",
  "Laptop",
  "Application",
];
const PEOPLE = [
  "Priya Nair",
  "Arjun Mehta",
  "Sana Qureshi",
  "Rohan Iyer",
  "Meera Pillai",
  "Kabir Shah",
];
const ACTORS = ["AYRA", "Vulnerability Agent", "Cloud Agent", "Incident Agent", ...PEOPLE];
const ISSUES = [
  "Admin sign-in page open to the internet",
  "Security certificate expires in 9 days",
  "Outdated encryption library on a public server",
  "Database port reachable from anywhere",
  "Missing content security header",
  "Weak password rule on staff accounts",
  "Container runs with full system rights",
  "Storage folder allows public listing",
  "Secret key found in a code repository",
  "Remote login allows passwords",
  "Two-step sign-in is off for an admin",
  "Unpatched system on a Docker host",
  "Email spoofing protection set to monitor only",
  "Old software package with a known flaw",
  "Unused account still has admin rights",
  "Error pages reveal software versions",
];
const SEVERITY: [string, Tone][] = [
  ["Critical", "red"],
  ["High", "amber"],
  ["Medium", "lime"],
  ["Low", "mint"],
  ["Info", "plain"],
];
const VERBS = [
  "Scan finished on",
  "Finding closed for",
  "Rule changed on",
  "Sign-in from a new place to",
  "Patch applied to",
  "Evidence added for",
  "Data synced from",
  "Report sent about",
  "Access removed from",
  "Playbook ran on",
];
const JOBS = [
  "Isolate {a} from the network",
  "Rotate the keys for {a}",
  "Patch {a}",
  "Block a suspicious address reaching {a}",
  "Close the finding on {a}",
  "Review who can access {a}",
  "Restore {a} from backup",
  "Check the fix on {a}",
];
const STATES: [string, Tone][] = [
  ["Waiting for you", "lime"],
  ["In progress", "iris"],
  ["Blocked", "red"],
  ["Done", "mint"],
];
const RULES_ON = [
  "Scan every night",
  "Alert me on critical findings",
  "Ask before any change is made",
  "Keep evidence for one year",
  "Two-step sign-in for admins",
  "Close findings once the fix is checked",
  "Send a weekly summary by email",
  "Lock an account after failed sign-ins",
  "Hide personal data in reports",
  "Agents may read but not change",
];
const RULE_NOTES = [
  "Applies to every asset",
  "Applies to this module only",
  "Needs your approval to turn off",
  "Recorded in the audit history",
];
const REPORTS = [
  "Weekly summary",
  "Monthly board report",
  "Open findings by owner",
  "Time to fix by severity",
  "Most at-risk assets",
  "What changed since last month",
  "Coverage by connector",
];
const CHECKS = [
  "Security certificate valid",
  "Only strong encryption allowed",
  "Browser protection headers set",
  "Sender record valid",
  "Email signing on",
  "Spoofing protection enforced",
  "Domain records signed",
  "Agent reporting in",
  "Disk encryption on",
  "Backups checked",
  "Clock in sync",
  "Latest patches installed",
];
const RESULTS: [string, Tone][] = [
  ["Pass", "mint"],
  ["Pass", "mint"],
  ["Warning", "amber"],
  ["Fail", "red"],
];
const WHEN = [
  "4 min ago",
  "18 min ago",
  "1 hour ago",
  "3 hours ago",
  "Today, 09:12",
  "Yesterday, 21:40",
  "Yesterday, 11:05",
  "2 days ago",
  "3 days ago",
  "Last week",
];

export type Item = {
  id: string;
  title: string;
  detail: string;
  tag: string;
  tone: Tone;
  when: string;
  who: string;
  value: number;
};

export type PageData = {
  stats: { name: string; value: number; facts: [string, number][] }[];
  bars: number[];
  score: number;
  items: Item[];
};

export function pageData(seed: string, kind: Kind, count = 9): PageData {
  const r = rng(seed);
  const int = (min: number, max: number) => Math.floor(min + r() * (max - min + 1));
  const pick = <T>(list: readonly T[]) => list[Math.floor(r() * list.length)] as T;
  const item = (i: number): Item => {
    const a = pick(ASSETS);
    const base = {
      id: `${seed}-${i}`,
      when: WHEN[Math.min(i, WHEN.length - 1)] ?? "",
      who: pick(PEOPLE),
      value: int(8, 98),
    };
    if (kind === "timeline") {
      return {
        ...base,
        title: `${pick(VERBS)} ${a}`,
        detail: "",
        tag: "",
        tone: "plain",
        who: pick(ACTORS),
      };
    }
    if (kind === "queue") {
      const [tag, tone] = pick(STATES);
      return {
        ...base,
        title: pick(JOBS).replace("{a}", a),
        detail: `Owner ${base.who}`,
        tag,
        tone,
      };
    }
    if (kind === "settings") {
      return {
        ...base,
        title: RULES_ON[i % RULES_ON.length] ?? "",
        detail: pick(RULE_NOTES),
        tag: "",
        tone: "plain",
      };
    }
    if (kind === "reports") {
      return {
        ...base,
        title: REPORTS[i % REPORTS.length] ?? "",
        detail: `${int(3, 24)} pages, made by ${pick(ACTORS)}`,
        tag: "Ready",
        tone: "mint",
      };
    }
    if (kind === "health") {
      const [tag, tone] = pick(RESULTS);
      return { ...base, title: CHECKS[i % CHECKS.length] ?? "", detail: a, tag, tone };
    }
    if (kind === "inventory") {
      const [tag, tone] = pick([
        ["Watched", "mint"],
        ["Watched", "mint"],
        ["Not scanned", "amber"],
        ["Offline", "red"],
      ] as [string, Tone][]);
      return { ...base, title: a, detail: `${pick(TYPES)}, owner ${base.who}`, tag, tone };
    }
    const [tag, tone] = pick(SEVERITY);
    return { ...base, title: pick(ISSUES), detail: `${a}, owner ${base.who}`, tag, tone };
  };
  return {
    stats: [
      {
        name: "Open findings",
        value: int(12, 96),
        facts: [
          ["Critical", int(0, 6)],
          ["High", int(3, 18)],
        ],
      },
      {
        name: "Waiting for you",
        value: int(1, 9),
        facts: [
          ["Approvals", int(0, 4)],
          ["Reviews", int(1, 5)],
        ],
      },
      {
        name: "Assets watched",
        value: int(40, 320),
        facts: [
          ["Online", int(30, 40)],
          ["Not scanned", int(0, 7)],
        ],
      },
      {
        name: "Fixed this week",
        value: int(4, 38),
        facts: [
          ["By agents", int(2, 12)],
          ["By people", int(2, 14)],
        ],
      },
    ],
    bars: Array.from({ length: 12 }, () => int(18, 100)),
    score: int(61, 94),
    items: Array.from({ length: count }, (_, i) => item(i)),
  };
}
