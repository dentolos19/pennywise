import { Button, Typography } from "@mui/material";
import type { ReactNode } from "react";

/** Fills a page that has nothing else to show, such as one that failed to load. */
export default function MessageView(props: {
  title: string;
  message?: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className={"flex min-h-[60dvh] flex-1 flex-col items-center justify-center p-6 text-center"}>
      <img className={"mb-5 size-24"} src={"/android-chrome-192x192.png"} alt={""} />
      <Typography className={"text-2xl font-bold"} component={"h1"}>
        {props.title}
      </Typography>
      {props.message && (
        <Typography className={"mt-2 max-w-md"} color={"textSecondary"}>
          {props.message}
        </Typography>
      )}
      <div className={"mt-6 flex flex-wrap justify-center gap-2 empty:hidden"}>
        {props.onRetry && (
          <Button variant={"contained"} onClick={props.onRetry}>
            Try Again
          </Button>
        )}
        {props.children}
      </div>
    </div>
  );
}
