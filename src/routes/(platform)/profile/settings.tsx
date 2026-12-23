import { Box, Button, ButtonGroup, Paper, TextField, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Form from "#/components/ui/form";
import MissingParametersView from "#/components/views/missing-parameters-view";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/(platform)/profile/settings")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const { user } = auth;
  if (!user) return <MissingParametersView />;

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
      toast.show({ message: "Your settings has been saved!", severity: "success" });
      void navigate({ to: "/profile" });
    } catch {
      toast.show({ message: "Failed to save settings! Please try again later.", severity: "error" });
    }
  };

  const handleCancel = () => {
    void navigate({ to: "/profile" });
  };

  return (
    <Box className={"grid h-full place-items-center"}>
      <Paper className={"w-96 p-8"} variant={"elevation"}>
        <Form className={"flex flex-col gap-4"} onSubmit={handleSave}>
          {(pending) => (
            <>
              <Typography className={"text-center text-2xl font-bold"}>Settings</Typography>
              <Box className={"flex flex-col gap-2"}>
                <TextField
                  variant={"filled"}
                  size={"small"}
                  type={"text"}
                  name={"name"}
                  label={"Name"}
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
                  value={user.email}
                  required
                  disabled
                />
              </Box>
              <ButtonGroup className={"[&>*]:flex-1"}>
                <Button variant={"contained"} color={"info"} type={"submit"} loading={pending}>
                  Save
                </Button>
                <Button variant={"contained"} color={"error"} type={"button"} onClick={handleCancel}>
                  Cancel
                </Button>
              </ButtonGroup>
            </>
          )}
        </Form>
      </Paper>
    </Box>
  );
}
