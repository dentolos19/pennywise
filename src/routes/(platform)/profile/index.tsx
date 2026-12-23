import { Avatar, Box, Button, Paper, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import { ButtonLink } from "#/components/ui/links";

export const Route = createFileRoute("/(platform)/profile/")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  if (!auth.user) return null;

  const handleSignOut = async () => {
    setPending(true);
    try {
      await auth.logout();
      void navigate({ to: "/" });
    } catch {
      setPending(false);
      toast.show({ message: "Unable to sign out. Please try again.", severity: "error" });
    }
  };

  return (
    <Box className={"grid h-full place-items-center p-4"}>
      <Paper className={"w-full max-w-80 p-8"} variant={"elevation"}>
        <Box className={"flex flex-col gap-4"}>
          <Box className={"flex flex-col gap-2 text-center"}>
            <Avatar
              className={"mx-auto size-[80px] text-4xl"}
              sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}
            >
              {(auth.user.name ? auth.user.name[0] : auth.user.email[0]).toUpperCase()}
            </Avatar>
            <Typography className={"text-2xl font-bold wrap-anywhere"} component={"h1"}>
              {auth.user.name}
            </Typography>
            <Typography className={"wrap-anywhere"} color={"textSecondary"}>
              {auth.user.description}
            </Typography>
          </Box>
          <Box className={"flex flex-col gap-2"}>
            <ButtonLink variant={"contained"} to={"/profile/settings"}>
              Settings
            </ButtonLink>
            <Button variant={"outlined"} color={"secondary"} loading={pending} onClick={handleSignOut}>
              Sign Out
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
