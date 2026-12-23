import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { useToast } from "#/components/contexts/toast-context";
import { createPostAction } from "#/lib/functions/posts";

import PostForm from "./-components/post-form";

export const Route = createFileRoute("/(platform)/community/post")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const toast = useToast();

  const handlePost = async (content: string) => {
    try {
      await createPostAction({ data: { content } });
      toast.show({ message: "Your post has been created.", severity: "success" });
      void navigate({ to: "/community" });
    } catch {
      toast.show({ message: "Unable to create your post. Please try again.", severity: "error" });
    }
  };

  return <PostForm title={"Create Post"} submitLabel={"Post"} onSubmit={handlePost} />;
}
