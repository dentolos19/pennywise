import { CircularProgress } from "@mui/material";

export default function Loading() {
  return (
    <div className={"grid min-h-[60dvh] flex-1 place-items-center"}>
      <CircularProgress aria-label={"Loading"} />
    </div>
  );
}
