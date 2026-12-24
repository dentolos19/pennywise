import PaidIcon from "@mui/icons-material/Paid";

import { formatPoints } from "#/lib/money";
import { cn } from "#/lib/utils";

/** A number of points with the gold coin that marks points everywhere. */
export default function Points(props: { className?: string; value: number }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 align-bottom font-semibold whitespace-nowrap tabular-nums",
        props.className,
      )}
    >
      <PaidIcon className={"text-coin"} fontSize={"small"} aria-hidden />
      {formatPoints(props.value)}
    </span>
  );
}
