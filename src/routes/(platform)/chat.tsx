import { useChat } from "@ai-sdk/react";
import SendIcon from "@mui/icons-material/Send";
import StopIcon from "@mui/icons-material/Stop";
import { Avatar, Box, IconButton, Paper, Stack, TextField, Toolbar, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport } from "ai";
import clsx from "clsx";
import { useState } from "react";
import Markdown from "react-markdown";

import { useAuth } from "#/components/contexts/auth-context";
import MessageView from "#/components/views/message-view";
import { onKeyCallback } from "#/lib/utils";

function humanizeRole(role: string) {
  switch (role) {
    case "system":
      return "System";
    case "data":
      return "Data";
    case "user":
      return "You";
    case "assistant":
      return "Pennywise";
    default:
      return role;
  }
}

export const Route = createFileRoute("/(platform)/chat")({
  component: Page,
});

function Page() {
  const auth = useAuth();
  const chat = useChat({ transport: new DefaultChatTransport({ api: "/api/chat" }) });
  const [input, setInput] = useState("");
  const isLoading = chat.status === "submitted" || chat.status === "streaming";
  function submit() {
    if (!input.trim() || isLoading) return;
    void chat.sendMessage({ text: input });
    setInput("");
  }

  if (!auth.user) return <MessageView title={"Missing Parameters"} message={"Please log in to use the chat."} />;

  return (
    <Box className={"grid size-full grid-rows-[1fr,auto] overflow-hidden"}>
      <Box className={"overflow-y-auto"}>
        <Stack className={"mx-auto w-[90%] py-4"} spacing={1}>
          {chat.messages.length === 0 && (
            <Typography className={"mt-16 text-center"}>Get started by sending a prompt!</Typography>
          )}
          {chat.messages.map((message) => (
            <Paper
              key={message.id}
              className={clsx("flex w-fit gap-4 p-4", message.role === "user" && "flex-row-reverse self-end text-end")}
            >
              <Box>
                <Avatar className={"size-[35px]"}>X</Avatar>
              </Box>
              <Box className={"flex-1"}>
                <Typography className={"text-lg font-bold"}>{humanizeRole(message.role)}</Typography>
                <Box className="prose prose-invert">
                  <Markdown>
                    {message.parts
                      .filter((part) => part.type === "text")
                      .map((part) => part.text)
                      .join("")}
                  </Markdown>
                </Box>
              </Box>
            </Paper>
          ))}
          {chat.error && <Typography color={"error"}>Unable to get a response. Please try again.</Typography>}
        </Stack>
      </Box>
      <Paper>
        <Toolbar>
          {isLoading ? (
            <>
              <Typography className={"flex-1"}>Generating response...</Typography>
              <Tooltip title={"Stop"}>
                <IconButton aria-label={"Stop response"} className={"ml-2"} type={"button"} onClick={chat.stop}>
                  <StopIcon />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <>
              <TextField
                className={"flex-1"}
                variant={"filled"}
                size={"small"}
                type={"text"}
                placeholder={"Prompt"}
                value={input}
                hiddenLabel
                disabled={isLoading}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyCallback("Enter", submit)}
              />
              <Tooltip title={"Send"}>
                <IconButton aria-label={"Send message"} className={"ml-2"} onClick={submit}>
                  <SendIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Toolbar>
      </Paper>
    </Box>
  );
}
