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
export const PEOPLE = [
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
const VERBS: [string, string][] = [
  ["Scan finished on", "Scan"],
  ["Finding closed for", "Fix"],
  ["Rule changed on", "Change"],
  ["Sign-in from a new place to", "Access"],
  ["Patch applied to", "Fix"],
  ["Evidence added for", "Evidence"],
  ["Data synced from", "Sync"],
  ["Report sent about", "Report"],
  ["Access removed from", "Access"],
  ["Playbook ran on", "Automation"],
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

const REF: Record<Kind, string> = {
  overview: "OV",
  agent: "AG",
  connector: "CN",
  settings: "RL",
  timeline: "EV",
  reports: "RP",
  health: "CK",
  queue: "TK",
  findings: "FN",
  inventory: "AS",
};

const MEANING: Record<string, [string, string]> = {
  "Admin sign-in page open to the internet": [
    "Anyone on the internet can reach the page where admins sign in, so attackers can keep guessing passwords.",
    "Limit the page to your office or a private network, and turn on two-step sign-in.",
  ],
  "Security certificate expires in 9 days": [
    "The certificate that proves the site is yours is about to run out. After that, visitors see a warning and may leave.",
    "Renew the certificate now and turn on automatic renewal.",
  ],
  "Outdated encryption library on a public server": [
    "The software that protects data in transit is old and has known weaknesses.",
    "Update the library to the current version and restart the service.",
  ],
  "Database port reachable from anywhere": [
    "The database accepts connections from the whole internet instead of only your own servers.",
    "Close the port to the public and allow only your application servers.",
  ],
  "Missing content security header": [
    "The site does not tell browsers which scripts are allowed, which makes injected scripts easier to run.",
    "Add the header in the web server settings and test the site.",
  ],
  "Weak password rule on staff accounts": [
    "Staff can choose short or common passwords that are easy to guess.",
    "Require longer passwords and two-step sign-in for everyone.",
  ],
  "Container runs with full system rights": [
    "If this container is broken into, the attacker controls the whole host, not only the container.",
    "Run it as a limited user and remove rights it does not need.",
  ],
  "Storage folder allows public listing": [
    "Anyone can see the list of files in this storage folder, and may be able to download them.",
    "Turn off public listing and review which files were exposed.",
  ],
  "Secret key found in a code repository": [
    "A key that gives access to a service is stored in code, where more people can read it than should.",
    "Replace the key with a new one, then remove the old one from the code history.",
  ],
  "Remote login allows passwords": [
    "The server lets people log in remotely with only a password, which can be guessed.",
    "Allow key-based login only and block password login.",
  ],
  "Two-step sign-in is off for an admin": [
    "One stolen password is enough to take over an account with full rights.",
    "Turn on two-step sign-in for this admin today.",
  ],
  "Unpatched system on a Docker host": [
    "The host is missing security updates that fix known flaws.",
    "Install the updates in the next maintenance window and restart.",
  ],
  "Email spoofing protection set to monitor only": [
    "Fake emails that pretend to come from your domain are reported but still delivered.",
    "Move the policy from monitor to reject once reports look clean.",
  ],
  "Old software package with a known flaw": [
    "The application uses a package with a published weakness that attackers know how to use.",
    "Update the package and run the tests before release.",
  ],
  "Unused account still has admin rights": [
    "An account nobody uses can still change everything, and nobody would notice if it was misused.",
    "Remove its admin rights or close the account.",
  ],
  "Error pages reveal software versions": [
    "Error pages tell visitors exactly which software you run, which helps attackers pick an attack.",
    "Switch to plain error pages that show no version details.",
  ],
};

/**
 * What a list holds when it is not findings or tasks: servers, documents, people, models and so on.
 * The first state is the good one; `fix` is the button that moves a record to it.
 */
export type Variant = {
  one: string;
  many: string;
  titles?: readonly string[];
  types: readonly string[];
  states: [string, Tone][];
  fix: string;
  means: string;
  next: string[];
};

const ASSET: Variant = {
  one: "record",
  many: "records",
  types: TYPES,
  states: [
    ["Watched", "mint"],
    ["Not scanned", "amber"],
    ["Offline", "red"],
  ],
  fix: "Start watching",
  means:
    "{a} is one of the things AYRA Cyber Security watches. Its risk score sums up its open findings.",
  next: ["Confirm the owner is right.", "Make sure it is scanned on the nightly run."],
};

const DOCS: Variant = {
  one: "document",
  many: "documents",
  titles: [
    "How to respond to a stolen password",
    "Patch schedule for public servers",
    "Rules for remote access",
    "What to do when a certificate expires",
    "Onboarding checklist for new staff",
    "How findings are scored",
    "Backup and restore procedure",
    "Reporting a suspicious email",
    "Supplier security questions",
    "Lessons from the March outage",
    "Safe handling of customer data",
    "How AYRA's agents ask for approval",
  ],
  types: ["Guide", "Procedure", "Policy", "Runbook", "Note"],
  states: [
    ["Published", "mint"],
    ["Draft", "amber"],
    ["Needs review", "red"],
  ],
  fix: "Publish",
  means:
    "This document is part of the shared security knowledge. AYRA's agents read it when they explain a finding.",
  next: ["Read it and check it is still correct.", "Publish it so everyone uses the same version."],
};

const VARIANTS: [RegExp, Variant][] = [
  [
    /Framework Library/,
    {
      one: "framework",
      many: "frameworks",
      titles: [
        "ISO 27001",
        "SOC 2",
        "PCI DSS",
        "GDPR",
        "HIPAA",
        "NIST Cybersecurity Framework",
        "CIS Controls",
        "DPDP Act",
      ],
      types: ["Standard", "Regulation", "Best practice"],
      states: [
        ["Tracked", "mint"],
        ["In progress", "amber"],
        ["Not started", "red"],
      ],
      fix: "Start tracking",
      means:
        "A set of security rules your organisation can be measured against. The score shows how many of its controls are covered.",
      next: [
        "Open Control Mapping to see what is covered.",
        "Close the gaps listed in Gap Analysis.",
      ],
    },
  ],
  [
    /Control Mapping/,
    {
      one: "control",
      many: "controls",
      titles: [
        "Access control",
        "Encryption",
        "Logging",
        "Backups",
        "Incident response",
        "Supplier review",
        "Staff training",
        "Change control",
        "Asset register",
        "Physical security",
      ],
      types: ["Technical", "Process", "People"],
      states: [
        ["Covered", "mint"],
        ["Partial", "amber"],
        ["Gap", "red"],
      ],
      fix: "Mark as covered",
      means:
        "A control is one thing a framework asks you to have in place. It is covered when there is evidence for it.",
      next: ["Attach the evidence that shows it is in place.", "Mark it as covered."],
    },
  ],
  [
    /Evidence/,
    {
      one: "evidence item",
      many: "evidence items",
      titles: [
        "Disk image of vps-mum-01",
        "Firewall log export, last 30 days",
        "Sign-in history for admin accounts",
        "Memory capture of api-gateway",
        "Screenshot of the storage settings",
        "Email headers of the phishing message",
        "Container image digest list",
        "Backup test report",
        "Access review sign-off",
        "Web server access log",
      ],
      types: ["Disk image", "Log file", "Screenshot", "Report", "Memory capture"],
      states: [
        ["Sealed", "mint"],
        ["In review", "amber"],
        ["Missing", "red"],
      ],
      fix: "Seal",
      means:
        "Evidence is a file kept unchanged so it can be trusted later. Sealing records its fingerprint and who handled it.",
      next: ["Check the fingerprint matches.", "Seal it and record who handled it."],
    },
  ],
  [
    /Playbook Library/,
    {
      one: "playbook",
      many: "playbooks",
      titles: [
        "Isolate a compromised server",
        "Rotate a leaked key",
        "Block a suspicious address",
        "Renew an expiring certificate",
        "Lock an account after odd sign-ins",
        "Patch a public server",
        "Quarantine a suspicious file",
        "Restore from the last good backup",
        "Remove unused admin rights",
      ],
      types: ["Containment", "Fix", "Recovery", "Prevention"],
      states: [
        ["Active", "mint"],
        ["Draft", "amber"],
        ["Paused", "red"],
      ],
      fix: "Turn on",
      means:
        "A playbook is a fixed list of steps AYRA follows for one kind of problem. It always asks before a step that changes something.",
      next: ["Open Playbook Builder to read the steps.", "Try a dry run, then turn it on."],
    },
  ],
  [
    /User Inventory/,
    {
      one: "user",
      many: "users",
      titles: [
        ...PEOPLE,
        "Anika Rao",
        "Dev Malhotra",
        "Farah Khan",
        "Nikhil Verma",
        "Tara Joshi",
        "Imran Sheikh",
      ],
      types: ["Owner", "Security lead", "Analyst", "Auditor", "Guest"],
      states: [
        ["Active", "mint"],
        ["Invited", "amber"],
        ["Locked", "red"],
      ],
      fix: "Make active",
      means:
        "A person who can sign in. The score shows how much risk their access carries: more rights and no two-step sign-in raise it.",
      next: ["Check their role still fits their job.", "Make sure two-step sign-in is on."],
    },
  ],
  [
    /Model Inventory/,
    {
      one: "model",
      many: "models",
      titles: [
        "Support chat assistant",
        "Code review helper",
        "Fraud scoring model",
        "Document summariser",
        "Sales email writer",
        "Log anomaly detector",
        "Search ranking model",
        "Voice transcription",
        "AYRA security chief",
      ],
      types: ["Chat", "Scoring", "Summary", "Detection", "Speech"],
      states: [
        ["Approved", "mint"],
        ["In review", "amber"],
        ["Blocked", "red"],
      ],
      fix: "Approve",
      means:
        "An AI model used somewhere in the business. The score shows how risky its data and access are.",
      next: ["Check which data it can read.", "Approve it once the review is done."],
    },
  ],
  [
    /Connector Directory/,
    {
      one: "connector",
      many: "connectors",
      titles: [
        "Hostinger / VPS",
        "Docker Engine",
        "Linux Server",
        "Nginx",
        "Cloudflare",
        "GitHub",
        "Cloud Platforms",
        "API Integrations",
        "Syslog",
        "Webhook",
        "Endpoint Agent",
        "Threat Intelligence Feeds",
      ],
      types: ["Hosting", "Server", "Code", "Network", "Feed"],
      states: [
        ["Connected", "mint"],
        ["Paused", "amber"],
        ["Error", "red"],
      ],
      fix: "Reconnect",
      means:
        "A connector brings records from one source into AYRA Cyber Security. It only reads; it never changes the other side.",
      next: ["Open the connector's own page to test it.", "Reconnect it if the last sync failed."],
    },
  ],
  [
    /Feed Sources/,
    {
      one: "feed",
      many: "feeds",
      titles: [
        "Known bad addresses",
        "New software flaws",
        "Phishing domains",
        "Leaked passwords",
        "Malware fingerprints",
        "Exploited-in-the-wild list",
        "Industry sharing group",
        "Vendor advisories",
      ],
      types: ["Free", "Paid", "Community", "Vendor"],
      states: [
        ["Connected", "mint"],
        ["Paused", "amber"],
        ["Error", "red"],
      ],
      fix: "Reconnect",
      means:
        "A feed is a list of known threats that is refreshed regularly and compared with your own records.",
      next: ["Check when it last refreshed.", "Reconnect it if it has stopped."],
    },
  ],
  [
    /Domain Intelligence/,
    {
      one: "domain",
      many: "domains",
      titles: [
        "examp1e-login.com",
        "example-support.net",
        "secure-example.co",
        "exarnple.com",
        "example-billing.info",
        "my-example-account.com",
        "example.com.verify-id.net",
        "examplepay.org",
        "login-example.app",
        "example-helpdesk.com",
      ],
      types: ["Lookalike", "Newly registered", "Parked", "Known bad"],
      states: [
        ["Clean", "mint"],
        ["Suspicious", "amber"],
        ["Blocked", "red"],
      ],
      fix: "Mark as clean",
      means:
        "A domain seen in threat feeds or that looks like one of yours. Lookalike domains are often used for fake sign-in pages.",
      next: [
        "Check who registered it and when.",
        "Block it in email and web filters if it is not yours.",
      ],
    },
  ],
  [
    /Research Projects/,
    {
      one: "project",
      many: "projects",
      titles: [
        "How fast are public flaws used against us?",
        "Safer defaults for new containers",
        "Measuring phishing awareness",
        "Reducing false alerts",
        "Review of AI prompt risks",
        "Password-free sign-in trial",
        "Supplier risk scoring",
      ],
      types: ["Study", "Trial", "Review"],
      states: [
        ["Active", "mint"],
        ["Paused", "amber"],
        ["Blocked", "red"],
      ],
      fix: "Resume",
      means: "A piece of security research with an owner and a question to answer.",
      next: ["Read the latest notes.", "Resume it or record why it stopped."],
    },
  ],
  [/Knowledge|Documentation|Best Practices|Procedures|Agent Memory/, DOCS],
];

/** What an inventory-style page holds, decided from its name. Asset lists by default. */
export function variantOf(name: string): Variant {
  return VARIANTS.find(([rule]) => rule.test(name))?.[1] ?? ASSET;
}

/** What a record means and what to do next, in plain words. */
export function explain(
  item: Item,
  kind: Kind,
  variant: Variant = ASSET,
): { means: string; next: string[] } {
  const known = MEANING[item.title];
  if (known)
    return {
      means: known[0],
      next: [
        known[1],
        `Check the fix on ${item.asset}.`,
        "Close the finding once the check passes.",
      ],
    };
  if (kind === "queue")
    return {
      means: `This task is about ${item.asset}. Nothing changes on it until the step is approved.`,
      next: [
        "Read what will change.",
        "Approve or decline the step.",
        "AYRA checks the result and records it.",
      ],
    };
  if (kind === "health")
    return {
      means: `This check looks at ${item.asset} and reports whether the setting is as it should be.`,
      next:
        item.tag === "Pass"
          ? ["Nothing to do. It is checked again on the next run."]
          : ["Open the asset and correct the setting.", "Run the check again."],
    };
  if (kind === "inventory")
    return {
      means: variant.means.replace("{a}", item.asset),
      next: variant.next,
    };
  if (kind === "reports")
    return {
      means:
        "This report gathers the latest records from this module into one document you can share.",
      next: ["Open the preview.", "Download it or send it to the people who need it."],
    };
  return {
    means: `This entry records something that happened on ${item.asset}, kept for the audit history.`,
    next: ["No action is needed unless it looks unexpected."],
  };
}

export type Item = {
  id: string;
  title: string;
  detail: string;
  tag: string;
  tone: Tone;
  when: string;
  who: string;
  /** A score from 0 to 100: risk for a finding or asset, progress for a task. */
  value: number;
  ref: string;
  asset: string;
  type: string;
};

export type PageData = {
  stats: { name: string; value: number; facts: [string, number][] }[];
  bars: number[];
  score: number;
  items: Item[];
};

export function pageData(seed: string, kind: Kind, count = 9, variant: Variant = ASSET): PageData {
  const r = rng(seed);
  const int = (min: number, max: number) => Math.floor(min + r() * (max - min + 1));
  const pick = <T>(list: readonly T[]) => list[Math.floor(r() * list.length)] as T;
  const item = (i: number): Item => {
    const a = pick(ASSETS);
    const base = {
      id: `${seed}-${i}`,
      ref: `${REF[kind]}-${1000 + int(1, 8999)}`,
      asset: a,
      type: pick(kind === "inventory" ? variant.types : TYPES),
      when: WHEN[Math.min(i, WHEN.length - 1)] ?? "",
      who: pick(PEOPLE),
      value: int(8, 98),
    };
    if (kind === "timeline") {
      const [verb, tag] = pick(VERBS);
      return {
        ...base,
        title: `${verb} ${a}`,
        detail: "",
        tag,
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
      const good = variant.states[0] ?? ["", "plain"];
      const [tag, tone] = pick<[string, Tone]>([good, ...variant.states]);
      const title = variant.titles ? (variant.titles[i % variant.titles.length] ?? a) : a;
      return { ...base, title, detail: `${base.type}, owner ${base.who}`, tag, tone };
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
    items: Array.from(
      { length: Math.min(count, kind === "inventory" ? (variant.titles?.length ?? count) : count) },
      (_, i) => item(i),
    ),
  };
}
