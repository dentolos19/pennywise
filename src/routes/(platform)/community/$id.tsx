import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import NotFound from "#/components/not-found";
import FormStatus from "#/components/ui/form-status";
import MessageView from "#/components/views/message-view";
import { deletePostAction, getPostAction, updatePostAction } from "#/lib/functions/posts";
import type { Post } from "#/lib/posts";

export const Route = createFileRoute("/(platform)/community/$id")({
  component: Page,
});

function Page() {
  const { id } = Route.useParams();

  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [post, setPost] = useState<Post | undefined>();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    getPostAction({ data: id })
      .then((res) => {
        if (active) setPost(res);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loading />;
  if (loadError) return <MessageView title={"Unable to load post"} message={"Please try again later."} />;
  if (!post) return <NotFound />;

  const handleSave = async (data: FormData) => {
    if (!auth.user) return;

    try {
      const content = data.get("content");
      if (typeof content !== "string" || !content.trim()) throw new Error("Post content is required.");
      await updatePostAction({ data: { id, content } });
      toast.show({ message: "Your post has been updated!", severity: "success" });
      void navigate({ to: "/community" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Unable to update your post! Please try again later.", severity: "error" });
    }
  };

  const handleDelete = async () => {
    if (!auth.user) return;
    try {
      await deletePostAction({ data: id });
      toast.show({ message: "Your post has been deleted!", severity: "success" });
      void navigate({ to: "/community" });
    } catch (err) {
      console.error(err);
      toast.show({ message: "Unable to delete your post! Please try again later.", severity: "error" });
    }
  };

  const handleCancel = () => {
    void navigate({ to: "/community" });
  };

  return (
    <Box className={"grid h-full place-items-center"}>
      <Paper className={"w-96 p-8"} variant={"outlined"}>
        <Box component={"form"} className={"flex flex-col gap-4"} action={handleSave}>
          <Typography className={"text-center text-2xl font-bold"}>Edit Post</Typography>
          <Box className={"flex flex-col gap-2"}>
            <TextField
              type={"text"}
              name={"content"}
              placeholder={"Content"}
              defaultValue={post.content}
              hiddenLabel
              multiline
              required
            />
          </Box>
          <Box className={"flex flex-col gap-2"}>
            <FormStatus>
              <FormStatus.Active>
                <Button variant={"contained"} color={"primary"} type={"submit"}>
                  Save
                </Button>
              </FormStatus.Active>
              <FormStatus.Pending>
                <Button variant={"contained"} color={"primary"} disabled>
                  Saving...
                </Button>
              </FormStatus.Pending>
            </FormStatus>
            <Button variant={"contained"} color={"error"} onClick={handleDelete}>
              Delete
            </Button>
            <Button variant={"outlined"} color={"secondary"} onClick={handleCancel}>
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
