import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import FormStatus from "#/components/ui/form-status";
import { createPostAction } from "#/lib/functions/posts";

export const Route = createFileRoute("/(platform)/community/post")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const handlePost = async (data: FormData) => {
    if (!auth.user) return;

    try {
      const content = data.get("content");
      if (typeof content !== "string" || !content.trim()) throw new Error("Post content is required.");
      await createPostAction({ data: { content } });
      toast.show({ message: "Your post has been created!", severity: "success" });
      void navigate({ to: "/community" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Unable to create your post! Please try again later.", severity: "error" });
    }
  };

  const handleCancel = () => {
    void navigate({ to: "/community" });
  };

  return (
    <Box className={"grid h-full place-items-center"}>
      <Paper className={"w-96 p-8"} variant={"outlined"}>
        <Box component={"form"} className={"flex flex-col gap-4"} action={handlePost}>
          <Typography className={"text-center text-2xl font-bold"}>Create Post</Typography>
          <Box className={"flex flex-col gap-2"}>
            <TextField type={"text"} name={"content"} placeholder={"Content"} hiddenLabel multiline required />
          </Box>
          <Box className={"flex flex-col gap-2"}>
            <FormStatus>
              <FormStatus.Active>
                <Button variant={"contained"} color={"primary"} type={"submit"}>
                  Post
                </Button>
              </FormStatus.Active>
              <FormStatus.Pending>
                <Button variant={"contained"} color={"primary"} disabled>
                  Posting...
                </Button>
              </FormStatus.Pending>
            </FormStatus>
            <Button variant={"outlined"} color={"secondary"} onClick={handleCancel}>
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
