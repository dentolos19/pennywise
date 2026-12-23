import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Form from "#/components/ui/form";
import { ButtonLink } from "#/components/ui/links";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/(platform)/profile/settings")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const { user } = auth;
  if (!user) return null;

  const handleSave = async (data: FormData) => {
    try {
      const name = data.get("name");
      const description = data.get("description");
      if (typeof name !== "string" || typeof description !== "string") throw new Error("Invalid profile data.");
      const { error } = await authClient.updateUser({
        name,
        description,
      });
      if (error) throw error;
      await auth.refresh();
      toast.show({ message: "Your settings have been saved.", severity: "success" });
      void navigate({ to: "/profile" });
    } catch {
      toast.show({ message: "Unable to save your settings. Please try again.", severity: "error" });
    }
  };

  return (
    <Box className={"grid h-full place-items-center p-4"}>
      <Paper className={"w-full max-w-96 p-8"} variant={"elevation"}>
        <Form className={"flex flex-col gap-4"} onSubmit={handleSave}>
          {(pending) => (
            <>
              <Typography className={"text-center text-2xl font-bold"} component={"h1"}>
                Settings
              </Typography>
              <Box className={"flex flex-col gap-2"}>
                <TextField
                  variant={"filled"}
                  size={"small"}
                  type={"text"}
                  name={"name"}
                  label={"Name"}
                  autoComplete={"name"}
                  defaultValue={user.name}
                  required
                />
                <TextField
                  variant={"filled"}
                  size={"small"}
                  type={"text"}
                  name={"description"}
                  label={"Description"}
                  defaultValue={user.description}
                  multiline
                />
                <TextField
                  variant={"filled"}
                  size={"small"}
                  type={"email"}
                  name={"email"}
                  label={"Email"}
                  helperText={"Your email cannot be changed."}
                  value={user.email}
                  disabled
                />
              </Box>
              <Box className={"flex flex-col gap-2"}>
                <Button variant={"contained"} type={"submit"} loading={pending}>
                  Save Changes
                </Button>
                <ButtonLink variant={"outlined"} color={"secondary"} to={"/profile"}>
                  Cancel
                </ButtonLink>
              </Box>
            </>
          )}
        </Form>
      </Paper>
    </Box>
  );
}
