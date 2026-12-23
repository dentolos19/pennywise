import { Button } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import NotFound from "#/components/not-found";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import MessageView from "#/components/views/message-view";
import { deletePostAction, getPostAction, updatePostAction } from "#/lib/functions/posts";
import type { Post } from "#/lib/posts";

import PostForm from "./-components/post-form";

export const Route = createFileRoute("/(platform)/community/$id")({
  component: Page,
});

function Page() {
  const { id } = Route.useParams();

  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [attempt, setAttempt] = useState(0);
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
  }, [id, attempt]);

  if (loading) return <Loading />;
  if (loadError)
    return (
      <MessageView
        title={"Unable to Load Post"}
        message={"Check your connection and try again."}
        onRetry={() => setAttempt((current) => current + 1)}
      />
    );
  if (!post) return <NotFound />;

  const handleSave = async (content: string) => {
    try {
      await updatePostAction({ data: { id, content } });
      toast.show({ message: "Your post has been updated.", severity: "success" });
      void navigate({ to: "/community" });
    } catch {
      toast.show({ message: "Unable to update your post. Please try again.", severity: "error" });
    }
  };

  const handleDelete = async () => {
    try {
      await deletePostAction({ data: id });
      toast.show({ message: "Your post has been deleted.", severity: "success" });
      void navigate({ to: "/community" });
    } catch {
      toast.show({ message: "Unable to delete your post. Please try again.", severity: "error" });
    }
  };

  return (
    <>
      <PostForm title={"Edit Post"} submitLabel={"Save Changes"} content={post.content} onSubmit={handleSave}>
        <Button variant={"outlined"} color={"error"} onClick={() => setDeleting(true)}>
          Delete
        </Button>
      </PostForm>
      <ConfirmDialog
        open={deleting}
        title={"Delete Post?"}
        message={"Your post will be removed from the community. This cannot be undone."}
        onConfirm={handleDelete}
        onClose={() => setDeleting(false)}
      />
    </>
  );
}
