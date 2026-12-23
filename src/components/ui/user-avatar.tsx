import { Avatar } from "@mui/material";

import { cn } from "#/lib/utils";

/** The first letter of a name. The name itself is always beside it, so screen readers skip this. */
export default function UserAvatar(props: { className?: string; name?: string | null }) {
  return (
    <Avatar className={cn("bg-primary font-semibold text-ground", props.className)} aria-hidden>
      {[...(props.name?.trim() ?? "")][0]?.toUpperCase() ?? "?"}
    </Avatar>
  );
}
