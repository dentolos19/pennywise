import { Button, TextField } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import Form from "#/components/ui/form";
import { ButtonLink } from "#/components/ui/links";
import { Page, PageHeader } from "#/components/ui/page";
import { useAuth } from "#/hooks/use-auth";
import { useToast } from "#/hooks/use-toast";
import { authClient } from "#/lib/auth-client";
import { pageHead } from "#/lib/seo";

export const Route = createFileRoute("/(platform)/profile/settings")({
  component: SettingsPage,
  head: () => pageHead("Settings"),
});

function SettingsPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const { user } = auth;
  if (!user) return null;

  const handleSave = async (data: FormData) => {
    try {
      const { error } = await authClient.updateUser({
        name: String(data.get("name")),
        description: String(data.get("description")),
      });
      if (error) throw error;
    } catch {
      toast.show({ message: "Unable to save your settings. Please try again.", severity: "error" });
      return;
    }
    void auth.refresh();
    toast.show({ message: "Your settings have been saved.", severity: "success" });
    void navigate({ to: "/profile" });
  };

  return (
    <Page className={"max-w-2xl"}>
      <PageHeader title={"Settings"} />
      <Form className={"flex flex-col gap-5"} onSubmit={handleSave}>
        {(pending) => (
          <>
            <TextField
              name={"name"}
              label={"Name"}
              helperText={"Other people see this on your posts."}
              autoComplete={"name"}
              defaultValue={user.name}
              slotProps={{ htmlInput: { maxLength: 100, pattern: ".*\\S.*", title: "Enter a name." } }}
              required
            />
            <TextField
              name={"description"}
              label={"Description"}
              helperText={"Only you see this, on your profile."}
              defaultValue={user.description}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
              minRows={2}
              multiline
            />
            <TextField
              type={"email"}
              label={"Email"}
              helperText={"Your email cannot be changed."}
              value={user.email}
              disabled
            />
            <div className={"flex flex-wrap gap-2"}>
              <Button className={"max-sm:w-full"} variant={"contained"} type={"submit"} loading={pending}>
                Save Changes
              </Button>
              <ButtonLink className={"max-sm:w-full"} color={"inherit"} to={"/profile"}>
                Cancel
              </ButtonLink>
            </div>
          </>
        )}
      </Form>
    </Page>
  );
}
