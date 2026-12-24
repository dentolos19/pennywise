import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useToast } from "#/hooks/use-toast";
import { createPostAction } from "#/lib/functions/posts";
import { pageHead } from "#/lib/seo";

import { explainFailure } from "./-components/failure";
import PostForm from "./-components/post-form";

export const Route = createFileRoute("/(platform)/community/post")({
  component: CreatePostPage,
  head: () => pageHead("Create Post"),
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
      toast.show({
        message: explainFailure(error, "Unable to create your post. Please try again."),
        severity: "error",
      });
    }
  };

  return <PostForm title={"Create Post"} submitLabel={"Create Post"} onSubmit={handlePost} />;
}
