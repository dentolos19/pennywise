import { Button } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useToast } from "#/components/contexts/toast-context";
import Loading from "#/components/loading";
import NotFound from "#/components/not-found";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import MessageView from "#/components/views/message-view";
import { deletePostAction, getPostAction, updatePostAction } from "#/lib/functions/posts";
import { useLoad } from "#/lib/use-load";
import { pageHead } from "#/lib/utils";

import PostForm from "./-components/post-form";

export const Route = createFileRoute("/(platform)/community/$id")({
  head: pageHead("Edit Post"),
  component: EditPostPage,
});

function EditPostPage() {
  const { id } = Route.useParams();

  const navigate = useNavigate();
  const toast = useToast();

  const [deleting, setDeleting] = useState(false);
  const { data: post, failed, loading, retry } = useLoad(() => getPostAction({ data: id }), id);

  if (loading) return <Loading />;
  if (failed)
    return (
      <MessageView title={"Unable to Load Post"} message={"Check your connection and try again."} onRetry={retry} />
    );
  if (!post) return <NotFound />;

  const handleSave = async (content: string) => {
    if (!content) return toast.show({ message: "Write something before you save.", severity: "error" });
    try {
      await updatePostAction({ data: { id, content } });
      toast.show({ message: "Your post has been updated.", severity: "success" });
      void navigate({ to: "/community" });
    } catch (error) {
      const message =
        error instanceof Error && error.message.startsWith("Too many ")
          ? error.message
          : "Unable to update your post. Please try again.";
      toast.show({ message, severity: "error" });
    }
  };

  const handleDelete = async () => {
    try {
      await deletePostAction({ data: id });
      toast.show({ message: "Your post has been deleted.", severity: "success" });
      void navigate({ to: "/community" });
    } catch (error) {
      const message =
        error instanceof Error && error.message.startsWith("Too many ")
          ? error.message
          : "Unable to delete your post. Please try again.";
      toast.show({ message, severity: "error" });
    }
  };

  return (
    <>
      <PostForm
        key={post.id}
        title={"Edit Post"}
        submitLabel={"Save Changes"}
        content={post.content}
        onSubmit={handleSave}
      >
        <Button className={"max-sm:w-full sm:ml-auto"} color={"error"} onClick={() => setDeleting(true)}>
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
