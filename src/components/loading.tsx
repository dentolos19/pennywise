import { Box, CircularProgress } from "@mui/material";

export default function Loading() {
  return (
    <Box className={"grid size-full place-items-center"}>
      <CircularProgress aria-label={"Loading"} />
    </Box>
  );
}
