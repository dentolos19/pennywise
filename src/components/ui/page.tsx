import AddIcon from "@mui/icons-material/Add";
import { Typography } from "@mui/material";
import type { LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { ButtonLink, FabLink } from "#/components/ui/links";
import { cn } from "#/lib/utils";

/** The column that holds a page's content. */
export function Page(props: { busy?: boolean; className?: string; children: ReactNode }) {
  return (
    <div aria-busy={props.busy} className={cn("mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-10", props.className)}>
      {props.children}
    </div>
  );
}

/** A page's title. Its action is a button beside the title, or on phones a button within reach of the thumb. */
export function PageHeader(props: {
  title: string;
  description?: ReactNode;
  action?: { label: string; to: LinkProps["to"] };
}) {
  return (
    <header className={"mb-6 flex items-start justify-between gap-4"}>
      <div className={"min-w-0"}>
        <Typography className={"text-3xl font-bold tracking-tight wrap-anywhere"} component={"h1"}>
          {props.title}
        </Typography>
        {props.description && (
          <Typography className={"mt-1 max-w-prose"} color={"textSecondary"} component={"div"}>
            {props.description}
          </Typography>
        )}
      </div>
      {props.action && (
        <>
          <ButtonLink
            className={"shrink-0 max-md:hidden"}
            startIcon={<AddIcon />}
            to={props.action.to}
            variant={"contained"}
          >
            {props.action.label}
          </ButtonLink>
          <FabLink
            className={
              "fixed right-4 bottom-[calc(var(--bottom-height)+1rem)] z-10 gap-1 font-semibold normal-case md:hidden"
            }
            color={"primary"}
            to={props.action.to}
            variant={"extended"}
          >
            <AddIcon />
            {props.action.label}
          </FabLink>
        </>
      )}
    </header>
  );
}
