import { useChat } from "@ai-sdk/react";
import SendIcon from "@mui/icons-material/Send";
import StopIcon from "@mui/icons-material/Stop";
import { Avatar, Box, Button, IconButton, Paper, Stack, TextField, Toolbar, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport } from "ai";
import { type FormEvent, useState } from "react";
import Markdown from "react-markdown";

import { useAuth } from "#/components/contexts/auth-context";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/(platform)/chat")({
  component: Page,
});

function Page() {
  const auth = useAuth();
  const chat = useChat({ transport: new DefaultChatTransport({ api: "/api/chat" }) });
  const [input, setInput] = useState("");
  const isLoading = chat.status === "submitted" || chat.status === "streaming";
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!input.trim() || isLoading) return;
    void chat.sendMessage({ text: input });
    setInput("");
  };

  if (!auth.user) return null;

  return (
    <Box className={"grid size-full grid-rows-[1fr_auto] overflow-hidden"}>
      <Typography className={"sr-only"} component={"h1"}>
        Assistance
      </Typography>
      <Box className={"overflow-y-auto"}>
        <Stack className={"mx-auto w-[90%] py-4"} aria-live={"polite"} spacing={1}>
          {chat.messages.length === 0 && (
            <Typography className={"mt-16 text-center"}>Ask a question about money to get started.</Typography>
          )}
          {chat.messages.map((message) => {
            const own = message.role === "user";
            return (
              <Paper
                key={message.id}
                className={cn("flex w-fit max-w-full gap-4 p-4", own && "flex-row-reverse self-end text-end")}
              >
                <Avatar
                  className={"size-[35px]"}
                  sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}
                  aria-hidden
                >
                  {own ? (auth.user?.name[0] ?? "Y").toUpperCase() : "P"}
                </Avatar>
                <Box className={"min-w-0 flex-1"}>
                  <Typography className={"text-lg font-bold"} component={"h2"}>
                    {own ? "You" : "Pennywise"}
                  </Typography>
                  <Box className={"prose wrap-anywhere prose-invert"}>
                    <Markdown>
                      {message.parts
                        .filter((part) => part.type === "text")
                        .map((part) => part.text)
                        .join("")}
                    </Markdown>
                  </Box>
                </Box>
              </Paper>
            );
          })}
          {chat.error && (
            <Box className={"flex flex-wrap items-center gap-2"} role={"alert"}>
              <Typography color={"error"}>Unable to get a response.</Typography>
              <Button onClick={() => void chat.regenerate()}>Try Again</Button>
            </Box>
          )}
        </Stack>
      </Box>
      <Paper>
        <Toolbar className={"gap-2"} component={"form"} onSubmit={handleSubmit}>
          <TextField
            className={"flex-1"}
            variant={"filled"}
            size={"small"}
            placeholder={isLoading ? "Generating response..." : "Ask a question"}
            value={input}
            slotProps={{ htmlInput: { "aria-label": "Message", maxLength: 10000 } }}
            autoComplete={"off"}
            hiddenLabel
            onChange={(event) => setInput(event.target.value)}
          />
          {isLoading ? (
            <Tooltip title={"Stop"}>
              <IconButton aria-label={"Stop response"} onClick={() => void chat.stop()}>
                <StopIcon />
              </IconButton>
            </Tooltip>
          ) : (
            <Tooltip title={"Send"}>
              <IconButton aria-label={"Send message"} type={"submit"}>
                <SendIcon />
              </IconButton>
            </Tooltip>
          )}
        </Toolbar>
      </Paper>
    </Box>
  );
}
