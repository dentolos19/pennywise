import { Button, TextField } from "@mui/material";
import { type ReactNode, useState } from "react";

import Form from "#/components/ui/form";
import { ButtonLink } from "#/components/ui/links";
import { Page, PageHeader } from "#/components/ui/page";

const MAX_LENGTH = 5000;

export default function PostForm(props: {
  title: string;
  submitLabel: string;
  content?: string;
  onSubmit: (content: string) => Promise<void>;
  children?: ReactNode;
}) {
  const [length, setLength] = useState(props.content?.length ?? 0);

  return (
    <Page className={"max-w-2xl"}>
      <PageHeader title={props.title} />
      <Form
        className={"flex flex-col gap-4"}
        onSubmit={(data) => props.onSubmit(String(data.get("content") ?? "").trim())}
      >
        {(pending) => (
          <>
            <TextField
              name={"content"}
              label={"What would you like to share?"}
              helperText={
                length > MAX_LENGTH * 0.9
                  ? `${(MAX_LENGTH - length).toLocaleString("en-US")} characters left.`
                  : "Everyone who is signed in can read your post, so leave out personal details."
              }
              defaultValue={props.content}
              slotProps={{ htmlInput: { maxLength: MAX_LENGTH } }}
              minRows={6}
              onChange={(event) => setLength(event.target.value.length)}
              autoFocus
              multiline
              required
            />
            <div className={"flex flex-wrap gap-2"}>
              <Button className={"max-sm:w-full"} variant={"contained"} type={"submit"} loading={pending}>
                {props.submitLabel}
              </Button>
              <ButtonLink className={"max-sm:w-full"} color={"inherit"} to={"/community"}>
                Cancel
              </ButtonLink>
              {props.children}
            </div>
          </>
        )}
      </Form>
    </Page>
  );
}
