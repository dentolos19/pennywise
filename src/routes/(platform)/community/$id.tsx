import { Button } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import Loading from "#/components/loading";
import MessageView from "#/components/message-view";
import NotFound from "#/components/not-found";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import { useLoad } from "#/hooks/use-load";
import { useToast } from "#/hooks/use-toast";
import { deletePostAction, getPostAction, updatePostAction } from "#/lib/functions/posts";
import { pageHead } from "#/lib/seo";

import { explainFailure } from "./-components/failure";
import PostForm from "./-components/post-form";

export const Route = createFileRoute("/(platform)/community/$id")({
  component: EditPostPage,
  head: () => pageHead("Edit Post"),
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
      toast.show({
        message: explainFailure(error, "Unable to update your post. Please try again."),
        severity: "error",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deletePostAction({ data: id });
      toast.show({ message: "Your post has been deleted.", severity: "success" });
      void navigate({ to: "/community" });
    } catch (error) {
      toast.show({
        message: explainFailure(error, "Unable to delete your post. Please try again."),
        severity: "error",
      });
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
