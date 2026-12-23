import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useToast } from "#/components/contexts/toast-context";
import { createPostAction } from "#/lib/functions/posts";
import { pageHead } from "#/lib/utils";

import PostForm from "./-components/post-form";

export const Route = createFileRoute("/(platform)/community/post")({
  head: pageHead("Create Post"),
  component: CreatePostPage,
});

function CreatePostPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const handlePost = async (content: string) => {
    if (!content) return toast.show({ message: "Write something before you post.", severity: "error" });
    try {
      await createPostAction({ data: { content } });
      toast.show({ message: "Your post has been created.", severity: "success" });
      void navigate({ to: "/community" });
    } catch (error) {
      const message =
        error instanceof Error && error.message.startsWith("Too many ")
          ? error.message
          : "Unable to create your post. Please try again.";
      toast.show({ message, severity: "error" });
    }
  };

  return <PostForm title={"Create Post"} submitLabel={"Create Post"} onSubmit={handlePost} />;
}
