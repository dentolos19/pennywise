import { Box, Button, Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";

export default function MessageView(props: {
  title: string;
  message?: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  return (
    <Box className={"grid size-full place-items-center p-4"}>
      <Paper className={"p-8 text-center"} variant={"outlined"}>
        <Typography className={"text-2xl font-bold"} component={"h1"}>
          {props.title}
        </Typography>
        {props.message && (
          <Typography className={"mt-2"} color={"textSecondary"}>
            {props.message}
          </Typography>
        )}
        {props.onRetry && (
          <Button className={"mt-4"} variant={"contained"} onClick={props.onRetry}>
            Try Again
          </Button>
        )}
        {props.children}
      </Paper>
    </Box>
  );
}
