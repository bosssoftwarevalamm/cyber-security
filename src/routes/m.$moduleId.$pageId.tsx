import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { Empty } from "@/components/sec/kit";
import { PageView } from "@/components/sec/pages";
import { Button } from "@/components/ui/button";
import { findPage } from "@/lib/sec/modules";

export const Route = createFileRoute("/m/$moduleId/$pageId")({
  loader: ({ params }) => {
    const found = findPage(params.moduleId, params.pageId);
    if (!found) throw notFound();
    return { page: found.sub.name, module: found.module.name };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "AYRA Cyber Security" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.page} | ${loaderData.module} | AYRA Cyber Security`;
    const description = `${loaderData.page} in ${loaderData.module}, part of AYRA Cyber Security by Software Vala.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Page,
  notFoundComponent: Missing,
  errorComponent: Failed,
});

function Page() {
  const { moduleId, pageId } = Route.useParams();
  const found = findPage(moduleId, pageId);
  if (!found) return <Missing />;
  return <PageView m={found.module} sub={found.sub} />;
}

function Missing() {
  return (
    <Empty
      action={
        <Button asChild>
          <Link to="/">Go to the overview</Link>
        </Button>
      }
    >
      That page is not part of AYRA Cyber Security.
    </Empty>
  );
}

function Failed({ error }: ErrorComponentProps) {
  return (
    <Empty>
      This page did not load. {error instanceof Error ? error.message : "Try again in a moment."}
    </Empty>
  );
}
