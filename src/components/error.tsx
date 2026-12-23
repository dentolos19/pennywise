import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

import { ButtonLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";

export default function ErrorOccurred({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  const handleRetry = () => {
    void router.invalidate();
    reset();
  };

  return (
    <MessageView
      title={"Something Went Wrong"}
      message={
        import.meta.env.DEV && error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again."
      }
      onRetry={handleRetry}
    >
      <ButtonLink variant={"outlined"} to={"/"}>
        Home
      </ButtonLink>
    </MessageView>
  );
}
