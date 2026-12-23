import { Box, Button, Paper, Typography } from "@mui/material";
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

import { ButtonLink } from "#/components/ui/links";

export default function ErrorOccurred({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  const handleRetry = () => {
    void router.invalidate();
    reset();
  };

  return (
    <Box className={"grid size-full place-items-center p-4"}>
      <Paper className={"p-8 text-center"} variant={"outlined"}>
        <Typography className={"mb-2 text-2xl font-bold"} component={"h1"}>
          Something Went Wrong
        </Typography>
        <Typography color={"textSecondary"}>
          {import.meta.env.DEV && error instanceof Error
            ? error.message
            : "An unexpected error occurred. Please try again."}
        </Typography>
        <Box className={"mt-4 flex justify-center gap-2"}>
          <Button variant={"contained"} onClick={handleRetry}>
            Try Again
          </Button>
          <ButtonLink variant={"outlined"} to={"/"}>
            Home
          </ButtonLink>
        </Box>
      </Paper>
    </Box>
  );
}
