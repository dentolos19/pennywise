import { AppBar, Box, Toolbar } from "@mui/material";
import { createFileRoute, Outlet } from "@tanstack/react-router";

import { ButtonLink } from "#/components/ui/links";

export const Route = createFileRoute("/(public)")({
  component: Layout,
});

function Layout() {
  return (
    <Box className={"flex h-full flex-col"}>
      <AppBar>
        <Toolbar>
          <Box>
            <img className={"h-[40px]"} src={"/title.png"} alt={"Pennywise"} />
          </Box>
          <Box className={"flex-1"} />
          <Box>
            <ButtonLink color={"inherit"} to={"/app"}>
              Start
            </ButtonLink>
          </Box>
        </Toolbar>
      </AppBar>
      <Toolbar />
      <Box className={"flex-1"} component={"main"}>
        <Outlet />
      </Box>
    </Box>
  );
}
