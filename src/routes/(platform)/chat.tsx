import { useChat } from "@ai-sdk/react";
import SendIcon from "@mui/icons-material/Send";
import StopIcon from "@mui/icons-material/Stop";
import { Alert, Button, IconButton, TextField, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport } from "ai";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import Markdown, { type Components } from "react-markdown";

import { pageHead } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/(platform)/chat")({
  component: ChatPage,
  head: () => pageHead("Assistance"),
});

const suggestions = [
  "What is compound interest?",
  "How does a monthly budget work?",
  "How is a debit card different from a credit card?",
];

// A reply never loads an image, since its address could carry the conversation to another site.
const components: Components = {
  a: ({ children, href }) => (
    <a href={href} rel={"noreferrer nofollow"} target={"_blank"}>
      {children}
    </a>
  ),
  img: ({ alt }) => <>{alt}</>,
};

/** The transport throws the response's body as the message, which the chat route writes as JSON. */
function explain(error: Error) {
  try {
    const { error: message } = JSON.parse(error.message) as { error?: unknown };
    if (typeof message === "string") return message;
  } catch {
    // A dropped connection or a failed stream has no such body.
  }
  return "Unable to get a response. Check your connection and try again.";
}

function ChatPage() {
  const chat = useChat({ transport: new DefaultChatTransport({ api: "/api/chat" }) });
  const [input, setInput] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const loading = chat.status === "submitted" || chat.status === "streaming";
  const empty = chat.messages.length === 0;

  // Follows the reply as it grows, unless the reader scrolled up.
  useEffect(() => {
    if (following.current) list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [chat.messages, chat.status]);

  const handleScroll = () => {
    const element = list.current;
    if (element) following.current = element.scrollHeight - element.scrollTop - element.clientHeight < 80;
  };

  const send = (text: string) => {
    if (!text.trim() || loading) return;
    following.current = true;
    void chat.sendMessage({ text: text.trim() });
    setInput("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send(input);
  };

  const handleReset = () => {
    chat.setMessages([]);
    chat.clearError();
  };

  return (
    <div className={"flex h-[calc(100dvh-var(--header-height)-var(--bottom-height))] flex-col"}>
      <div ref={list} className={"min-h-0 flex-1 overflow-y-auto"} onScroll={handleScroll}>
        <div className={"mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-6 md:px-8 md:py-10"}>
          <div className={"mb-6 flex items-start justify-between gap-4"}>
            <div>
              <Typography className={"text-3xl font-bold tracking-tight"} component={"h1"}>
                Assistance
              </Typography>
              <Typography className={"mt-1"} color={"textSecondary"}>
                Answers come from an AI and can be wrong.
              </Typography>
            </div>
            {!empty && (
              <Button className={"shrink-0"} disabled={loading} onClick={handleReset}>
                New Chat
              </Button>
            )}
          </div>
          {empty && (
            <div className={"my-auto flex flex-col items-center py-6 text-center"}>
              <img className={"size-24"} src={"/icon-192.png"} width={96} height={96} alt={""} />
              <Typography className={"mt-4 text-xl font-semibold"} component={"h2"}>
                What would you like to understand?
              </Typography>
              <ul className={"mt-5 flex w-full max-w-md flex-col gap-2"}>
                {suggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <Button
                      className={"w-full justify-start px-4 py-2.5 text-left font-medium"}
                      color={"inherit"}
                      variant={"outlined"}
                      onClick={() => send(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className={"flex flex-col gap-6"} aria-live={"polite"}>
            {chat.messages.map((message) => {
              const own = message.role === "user";
              const text = message.parts
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join("");
              if (!text) return null;
              return (
                <article
                  key={message.id}
                  className={cn("max-w-full", own && "max-w-[85%] self-end rounded-2xl bg-track px-4 py-3")}
                >
                  <h2 className={cn("sr-only", !own && "not-sr-only mb-1 font-bold")}>{own ? "You" : "Pennywise"}</h2>
                  {own ? (
                    <p className={"wrap-anywhere whitespace-pre-line"}>{text}</p>
                  ) : (
                    <div className={"prose max-w-none wrap-anywhere prose-invert prose-a:text-primary"}>
                      <Markdown components={components}>{text}</Markdown>
                    </div>
                  )}
                </article>
              );
            })}
            {chat.status === "submitted" && <p className={"animate-pulse text-muted"}>Thinking...</p>}
          </div>
          {chat.error && (
            <Alert
              className={"mt-6"}
              severity={"error"}
              variant={"outlined"}
              action={
                <Button color={"inherit"} onClick={() => void chat.regenerate()}>
                  Try Again
                </Button>
              }
            >
              {explain(chat.error)}
            </Alert>
          )}
        </div>
      </div>
      <form className={"border-t border-divider bg-surface"} onSubmit={handleSubmit}>
        <div className={"mx-auto flex w-full max-w-3xl items-end gap-2 px-4 py-3 md:px-8"}>
          <TextField
            className={"flex-1"}
            size={"small"}
            placeholder={"Ask about money"}
            value={input}
            slotProps={{ htmlInput: { "aria-label": "Message", enterKeyHint: "send", maxLength: 10000 } }}
            autoComplete={"off"}
            maxRows={6}
            multiline
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          {loading ? (
            <Tooltip title={"Stop"}>
              <IconButton aria-label={"Stop response"} onClick={() => void chat.stop()}>
                <StopIcon />
              </IconButton>
            </Tooltip>
          ) : (
            <Tooltip title={"Send"}>
              <IconButton aria-label={"Send message"} color={"primary"} type={"submit"}>
                <SendIcon />
              </IconButton>
            </Tooltip>
          )}
        </div>
      </form>
    </div>
  );
}
