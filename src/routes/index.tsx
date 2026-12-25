import { createFileRoute } from "@tanstack/react-router";

import { HomeView } from "@/components/sec/home";

const title = "AYRA Cyber Security | Software Vala";
const description =
  "One place to see your security posture, findings, incidents, assets and connectors across 28 modules.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeView,
});
