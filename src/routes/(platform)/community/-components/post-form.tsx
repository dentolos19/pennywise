import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import type { ReactNode } from "react";

import Form from "#/components/ui/form";
import { ButtonLink } from "#/components/ui/links";

export default function PostForm(props: {
  title: string;
  submitLabel: string;
  content?: string;
  onSubmit: (content: string) => Promise<void>;
  children?: ReactNode;
}) {
  return (
    <Box className={"grid h-full place-items-center p-4"}>
      <Paper className={"w-full max-w-96 p-8"} variant={"outlined"}>
        <Form
          className={"flex flex-col gap-4"}
          onSubmit={(data) => props.onSubmit(String(data.get("content") ?? "").trim())}
        >
          {(pending) => (
            <>
              <Typography className={"text-center text-2xl font-bold"} component={"h1"}>
                {props.title}
              </Typography>
              <TextField
                name={"content"}
                label={"Content"}
                defaultValue={props.content}
                slotProps={{ htmlInput: { maxLength: 5000 } }}
                minRows={3}
                multiline
                required
              />
              <Box className={"flex flex-col gap-2"}>
                <Button variant={"contained"} type={"submit"} loading={pending}>
                  {props.submitLabel}
                </Button>
                {props.children}
                <ButtonLink variant={"outlined"} color={"secondary"} to={"/community"}>
                  Cancel
                </ButtonLink>
              </Box>
            </>
          )}
        </Form>
      </Paper>
    </Box>
  );
}
