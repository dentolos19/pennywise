import { Tab, Tabs } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { Page, PageHeader } from "#/components/ui/page";
import { pageHead } from "#/lib/seo";

import LessonsTab from "./-components/lessons-tab";
import ResourcesTab from "./-components/resources-tab";

export const Route = createFileRoute("/(platform)/learn/")({
  validateSearch: z.object({ tab: z.enum(["resources"]).optional().catch(undefined) }),
  component: LearnPage,
  head: () => pageHead("Learn"),
});

function LearnPage() {
  const { tab = "lessons" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const handleChange = (_event: unknown, value: "lessons" | "resources") => {
    void navigate({ replace: true, search: { tab: value === "resources" ? value : undefined } });
  };

  return (
    <Page>
      <PageHeader title={"Learn"} description={"Pass a lesson to earn its points. You can earn them again each day."} />
      <Tabs
        className={"mb-6 border-b border-divider"}
        value={tab}
        onChange={handleChange}
        aria-label="Learning Resources"
      >
        <Tab id="lessons-tab" aria-controls="lessons-panel" label={"Lessons"} value={"lessons"} />
        <Tab id="resources-tab" aria-controls="resources-panel" label={"Resources"} value={"resources"} />
      </Tabs>
      <div role="tabpanel" id="lessons-panel" aria-labelledby="lessons-tab" hidden={tab !== "lessons"}>
        {tab === "lessons" && <LessonsTab />}
      </div>
      <div role="tabpanel" id="resources-panel" aria-labelledby="resources-tab" hidden={tab !== "resources"}>
        {tab === "resources" && <ResourcesTab />}
      </div>
    </Page>
  );
}
