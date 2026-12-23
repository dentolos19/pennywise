import { Box, Button, Paper, Typography } from "@mui/material";

export default function MessageView(props: { title: string; message?: string; onRetry?: () => void }) {
  return (
    <Box className={"grid size-full place-items-center"}>
      <Paper className={"p-8 text-center"} variant={"outlined"}>
        <Typography className={"text-2xl font-bold"}>{props.title}</Typography>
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
      </Paper>
    </Box>
  );
}
