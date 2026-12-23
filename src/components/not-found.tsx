import { ButtonLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";

export default function NotFound() {
  return (
    <>
      <meta name={"robots"} content={"noindex"} />
      <MessageView title={"Page Not Found"} message={"The page that you are looking for does not exist."}>
        <ButtonLink className={"mt-4"} variant={"contained"} to={"/"}>
          Home
        </ButtonLink>
      </MessageView>
    </>
  );
}
