import { Typography } from "@mui/material";
import type { ReactNode } from "react";

/** What a list shows when it has nothing to list, with what to do about it. */
export default function Empty(props: { title: string; message: string; children?: ReactNode }) {
  return (
    <div className={"flex flex-col items-center px-4 py-10 text-center"}>
      <img className={"mb-4 size-20"} src={"/android-chrome-192x192.png"} alt={""} />
      <Typography className={"text-xl font-semibold"} component={"h2"}>
        {props.title}
      </Typography>
      <Typography className={"mt-1 max-w-sm"} color={"textSecondary"}>
        {props.message}
      </Typography>
      {props.children && <div className={"mt-5"}>{props.children}</div>}
    </div>
  );
}
