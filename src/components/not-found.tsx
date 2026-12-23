import { ButtonLink } from "#/components/ui/links";
import MessageView from "#/components/views/message-view";

export default function NotFound() {
  return (
    <>
      <title>Page Not Found | Pennywise</title>
      <meta name={"robots"} content={"noindex"} />
      <MessageView title={"Page Not Found"} message={"This page does not exist, or you cannot open it."}>
        <ButtonLink variant={"contained"} to={"/"}>
          Home
        </ButtonLink>
      </MessageView>
    </>
  );
}
