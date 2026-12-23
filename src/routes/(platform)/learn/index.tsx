import { Box, Tab, Tabs, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { type SyntheticEvent, useState } from "react";

import LessonsTab from "./-components/lessons-tab";
import ResourcesTab from "./-components/resources-tab";

export const Route = createFileRoute("/(platform)/learn/")({
  component: Page,
});

function Page() {
  const [tab, setTab] = useState<string>("lessons");

  const handleChange = (_event: SyntheticEvent, newValue: string) => {
    setTab(newValue);
  };

  return (
    <Box>
      <Typography className={"sr-only"} component={"h1"}>
        Learn
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs value={tab} variant={"fullWidth"} onChange={handleChange} aria-label="Learning Resources">
          <Tab id="lessons-tab" aria-controls="lessons-panel" label={"Lessons"} value={"lessons"} />
          <Tab id="resources-tab" aria-controls="resources-panel" label={"Resources"} value={"resources"} />
        </Tabs>
      </Box>
      <Box role="tabpanel" id="lessons-panel" aria-labelledby="lessons-tab" hidden={tab !== "lessons"} sx={{ p: 3 }}>
        {tab === "lessons" && <LessonsTab />}
      </Box>
      <Box
        role="tabpanel"
        id="resources-panel"
        aria-labelledby="resources-tab"
        hidden={tab !== "resources"}
        sx={{ p: 3 }}
      >
        {tab === "resources" && <ResourcesTab />}
      </Box>
    </Box>
  );
}
