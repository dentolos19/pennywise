import { Avatar, Box, Button, ButtonGroup, Paper, Typography } from "@mui/material";
import { blue } from "@mui/material/colors";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import MissingParametersView from "#/components/views/missing-parameters-view";

export const Route = createFileRoute("/(platform)/profile/")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  if (!auth.user) return <MissingParametersView />;

  const handleSettings = () => {
    void navigate({ to: "/profile/settings" });
  };

  const handleLogout = async () => {
    try {
      await auth.logout();
      void navigate({ to: "/" });
    } catch {
      toast.show({ message: "Unable to log out. Please try again.", severity: "error" });
    }
  };

  return (
    <Box className={"grid h-full place-items-center"}>
      <Paper className={"w-80 p-8"} variant={"elevation"}>
        <Box className={"flex flex-col gap-4"}>
          <Box className={"flex flex-col gap-2 text-center"}>
            <Avatar className={"mx-auto size-[80px] text-4xl"} sx={{ backgroundColor: blue[800] }}>
              {(auth.user.name ? auth.user.name[0] : auth.user.email[0]).toUpperCase()}
            </Avatar>
            <Typography className={"text-2xl font-bold"}>{auth.user.name}</Typography>
            <Typography color={"textSecondary"}>{auth.user?.description}</Typography>
          </Box>
          <ButtonGroup className={"[&>*]:flex-1"}>
            <Button variant={"contained"} color={"info"} onClick={handleSettings}>
              Settings
            </Button>
            <Button variant={"contained"} color={"error"} onClick={handleLogout}>
              Logout
            </Button>
          </ButtonGroup>
        </Box>
      </Paper>
    </Box>
  );
}
